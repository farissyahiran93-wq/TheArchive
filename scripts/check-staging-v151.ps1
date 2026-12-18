param([Parameter(Mandatory)][string]$ProjectRef)
$ErrorActionPreference = 'Stop'
if ($ProjectRef -cnotmatch '^[a-z]{20}$' -or $ProjectRef -eq 'pekrbzxfcxtcrdpvvxaw') {
  throw 'Invalid target or known production project. No query sent.'
}
if ($env:ARCHIVE_APPROVED_STAGING_REF -cne $ProjectRef) {
  throw 'A separately confirmed staging reference is required. No query sent.'
}
# CLI 3.5 or later. Never use the linked default. No Auth records or object keys.
$sql = @'
with expected as (
  select 'chapter-0'||n as bucket from generate_series(1,5) n
)
select e.bucket,
  case when b.id is null then 'missing'
       when b.id=b.name and b.public is false then 'private'
       else 'stop and review' end as visibility,
  (select relrowsecurity from pg_class where oid='storage.objects'::regclass) as object_rls,
  to_regprocedure('public.v15_profile()') is not null as profile_installed,
  to_regprocedure('public.v151_runtime(text,smallint)') is not null as runtime_installed
from expected e left join storage.buckets b on b.id=e.bucket order by e.bucket
'@
$result = & supabase db query "--remote=$ProjectRef" --read-only -o json $sql 2>$null
if ($LASTEXITCODE -ne 0) {throw 'Read-only metadata check failed. No fallback to the linked project.'}
try {$data = ($result -join "`n") | ConvertFrom-Json -ErrorAction Stop}
catch {throw 'Unexpected CLI output. No results printed.'}
$rows = if ($data.PSObject.Properties.Name -contains 'rows') {$data.rows} else {$data}
if (@($rows).Count -ne 5) {throw 'Unexpected bucket result count.'}
$ready = $true
foreach ($n in 1..5) {
  $row = $rows[$n-1]
  if ($row.bucket -cne "chapter-0$n" -or $row.visibility -cnotin @('missing','private','stop and review')) {
    throw 'Unexpected bucket result.'
  }
  $ok = $row.visibility -eq 'private'
  foreach ($key in @('object_rls','profile_installed','runtime_installed')) {
    if ($row.$key -isnot [bool]) {throw 'Invalid metadata type.'}
    if (!$row.$key) {$ok = $false}
  }
  if (!$ok) {$ready = $false}
  $row | Select-Object bucket,visibility,object_rls,profile_installed,runtime_installed
}
if (!$ready) {throw 'Prerequisites incomplete. Review the staging plan before testing login.'}
