// The player project must never fall back to the standalone game or owner QA.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { publicBackendConfig } from '../src/backend/config.ts'

const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const json = path => JSON.parse(readFileSync(path, 'utf8'))

export async function checkPlayerConfig(env, inventory, request = fetch) {
  const required = [
    'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'VITE_CLOUD_REGISTRATION_ENABLED',
    'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY',
    'V15_PAID_ASSET_MANIFEST', 'V15_MANIFEST_SHA256', 'V151_RUNTIME_MANIFEST', 'V151_RUNTIME_SHA256',
  ]
  const missing = required.filter(name => !env[name]?.trim())
  if (missing.length) throw Error('Configure missing Vercel variables for this target: ' + missing.join(', '))
  const project = publicBackendConfig(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
  if (!project || !project.url.startsWith('https://') || env.VITE_CLOUD_REGISTRATION_ENABLED !== 'true')
    throw Error('Configure the public Supabase URL, publishable key and cloud registration before building TheArchive.')
  if (env.VITE_OWNER_PREVIEW === 'true' || env.V15_PRIVATE_PILOT === 'true' || env.VITE_PROTECTED_CHAPTER2_PILOT === 'true')
    throw Error('Owner and pilot features cannot be enabled on the player site.')
  if (env.SUPABASE_URL?.replace(/\/$/, '') !== project.url || !env.SUPABASE_PUBLISHABLE_KEY ||
      !env.SUPABASE_SECRET_KEY || env.SUPABASE_SECRET_KEY === project.publishableKey ||
      env.SUPABASE_SECRET_KEY === env.SUPABASE_PUBLISHABLE_KEY)
    throw Error('Configure the protected delivery endpoint for the same Supabase project.')
  for (const [manifest, pin, expected] of [
    [env.V15_PAID_ASSET_MANIFEST, env.V15_MANIFEST_SHA256, inventory.paidManifest],
    [env.V151_RUNTIME_MANIFEST, env.V151_RUNTIME_SHA256, inventory.runtimeManifest],
  ]) {
    if (!manifest || pin !== expected || sha(manifest) !== expected)
      throw Error('Server content manifest missing or different from the reviewed player release.')
  }
  const response = await request(project.url + '/auth/v1/settings', {
    headers: { apikey: project.publishableKey }, redirect: 'error', signal: AbortSignal.timeout(10000),
  })
  if (!response.ok || (await response.json()).external?.google !== true)
    throw Error('Google sign-in is unavailable on this Supabase project. Check the Google provider before publishing.')
}

// Git checks out text with LF on Linux. The release review pinned the original
// Windows bytes. Reconstruct those exact bytes only in a disposable CI checkout.
// No alternate digest, source edit or regenerated approval is accepted.
export function reviewedBytes(bytes, expected, endings) {
  if (sha(bytes) === expected) return bytes
  if (bytes.includes(0) || bytes.includes(13)) return
  const text = bytes.toString('utf8')
  if (!Buffer.from(text).equals(bytes)) return
  const exceptions = new Set(endings?.lf ?? endings?.cr)
  let line = 0
  const restored = Buffer.from(text.replace(/\n/g, () => {
    const listed = exceptions.has(line++)
    return (endings?.cr ? listed : !listed) ? '\r\n' : '\n'
  }))
  if (sha(restored) === expected) return restored
}

export function prepareCheckout(inventory) {
  const mixed = json('scripts/v151-reviewed-endings.json')
  const pending = []
  const changed = []
  for (const {source, sha256} of inventory.entries) {
    const bytes = readFileSync(source)
    const reviewed = reviewedBytes(bytes, sha256, mixed[source])
    if (!reviewed) changed.push(source)
    else if (reviewed !== bytes) pending.push([source, reviewed])
  }
  if (changed.length) throw Error('Unreviewed source changes (' + changed.length + '): ' + changed.join(', '))
  if (pending.length && !(process.env.VERCEL === '1' && ['1','true'].includes(process.env.CI)))
    throw Error('Only a disposable Vercel CI checkout may restore reviewed line endings.')
  for (const [source, reviewed] of pending) writeFileSync(source, reviewed)
}

export async function verifyDeployment(env, request = fetch) {
  if ([env.ARCHIVE_BACKEND,env.VITE_BACKEND].some(value=>value&&value!=='supabase'))
    throw Error('Legacy deployment preflight cannot authorize another backend. Firebase release review required.')
  if (env.VERCEL_ENV !== 'production') return
  const root='https://pekrbzxfcxtcrdpvvxaw.supabase.co'
  if(env.SUPABASE_URL?.replace(/\/$/,'')!==root || env.VITE_PLATFORM_V16!=='true' ||
    env.V16_CALLBACK_ORIGIN!=='https://www.thearchivegame.space')
    throw Error('Unexpected production target, callback origin or platform version')
  const result=await request(root+'/rest/v1/rpc/v16_ready',{method:'POST',redirect:'error',cache:'no-store',
    signal:AbortSignal.timeout(10000),body:'{}',headers:{apikey:env.SUPABASE_SECRET_KEY,'Content-Type':'application/json'}})
  if(!result.ok || await result.json()!==true) throw Error('Platform database, publication or storage is not ready')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const inventory = json('docs/V15_1_INVENTORY.json')
  await verifyDeployment(process.env)
  await checkPlayerConfig(process.env, inventory)
  prepareCheckout(inventory)
}
