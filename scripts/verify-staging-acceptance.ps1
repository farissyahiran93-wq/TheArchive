# Read-only on the isolated V15.1 staging project. Run with PowerShell 7.
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/..").Path
$wd=(Resolve-Path "$root/dist-ssr/staging-readonly").Path
$ref='qtzltlqzayvcvnsgsdjw'
$cli="$wd/cli2/node_modules/.bin/supabase.cmd"
if ((Get-Content "$root/supabase/.temp/project-ref") -cne 'pekrbzxfcxtcrdpvvxaw' -or
    (Get-Content "$wd/supabase/.temp/project-ref") -cne $ref -or
    !(Select-String -Quiet -SimpleMatch $ref "$wd/supabase/.temp/pooler-url")) {
  throw 'Wrong link. Refusing to query.'
}
$originalNode=$env:NODE_EXTRA_CA_CERTS
$originalSSL=$env:SSL_CERT_FILE
$pem=Join-Path $wd 'roots-review.pem'
try {
  # Public certificates only. Retain TLS verification for the CLI transport.
  $roots=Get-ChildItem Cert:\LocalMachine\Root,Cert:\CurrentUser\Root |
    Sort-Object Thumbprint -Unique | ForEach-Object { $_.ExportCertificatePem() }
  [IO.File]::WriteAllText($pem,($roots -join "`n"))
  $env:NODE_EXTRA_CA_CERTS=$pem
  $env:SSL_CERT_FILE=$pem
  $list=& $cli projects list -o json 2>$null
  if ($LASTEXITCODE) {throw 'Project discovery failed'}
  try {$projects=$list|ConvertFrom-Json} catch {throw 'Unknown discovery response'}
  if (@($projects|Where-Object { $_.id -ceq $ref -and $_.name -ceq 'thearchive-staging' }).Count -ne 1) {
    throw 'Staging membership not confirmed'
  }
  $issues=0
  foreach ($script in 'after.sql','staging-acceptance.sql') {
    $raw=& $cli db query --linked --workdir $wd --project-ref $ref --file "$root/supabase/rehearsal/$script" -o json 2>$null
    if ($LASTEXITCODE) {throw "SQL failed for $script"}
    try {$data=$raw|ConvertFrom-Json} catch {throw 'Unknown query response'}
    if ($data.rows -isnot [array]) {throw 'Missing rows'}
    if ($script -eq 'after.sql') {
      $issues=$data.rows.Count
      "Pre-onboarding postflight findings: $issues"
      $data.rows | Select-Object problem
    } else {
      if ($data.rows.Count -ne 1) {throw 'Unexpected aggregate count'}
      $row=$data.rows[0]
      $row | Format-List
      if ($row.invalid_new_ids -ne 0 -or $row.exposed_reads -ne 0 -or $row.overview_reads -ne 6 -or
          $row.private_buckets -ne 5 -or $row.objects -ne 61 -or $row.versions -ne 23 -or
          $row.remaining_simulated_grants -ne 0) {throw 'Review live staging findings'}
    }
  }
  if ($issues) {throw 'Original pre-onboarding postflight returned findings. Reconcile with the independent aggregate checks.'}
} finally {
  $env:NODE_EXTRA_CA_CERTS=$originalNode
  $env:SSL_CERT_FILE=$originalSSL
}
