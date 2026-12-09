import { readdir, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Detection is a release gate, not proof that an incomplete inventory is safe.
const markers = [
  "But I can't stop thinking about that card.",
  'There may be another version.',
  'There might be something I should have told you earlier.',
  'That someone could change his work and he',
  'She had authority over the decision that led to the incident.',
]
const media = /(?:^|\/)(?:ch0[2-5]_s\d+|chapter[2-5](?:\/|[_-]))/i
export async function audit(directory) {
  const root = resolve(directory)
  const failures = []
  // Even when copied or renamed, known later-chapter assets remain forbidden.
  // Filename hints are only candidates; unresolved inventory still fails below.
  const inventory = JSON.parse(await readFile(new URL('../docs/V12_MEDIA_INVENTORY.json', import.meta.url), 'utf8'))
  if (!Array.isArray(inventory.entries)) throw new Error('Media inventory is invalid')
  const restrictedHashes = new Set(inventory.entries.filter(entry => /^chapter-[2-5]$/.test(entry.nameHint ?? '')).map(entry => entry.sha256))
  async function visit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      const name = relative(root, path).replaceAll('\\', '/')
      if (entry.isSymbolicLink()) { failures.push(`${name}: symbolic link requires review`); continue }
      if (entry.isDirectory()) { await visit(path); continue }
      if (/\.map$/i.test(name)) failures.push(`${name}: source map`)
      if (/\.(?:zip|gz|br|tgz|tar|7z|rar)$/i.test(name)) failures.push(`${name}: compressed artifact requires inspection`)
      if (media.test(name)) failures.push(`${name}: later-chapter media`)
      const bytes = await readFile(path)
      if (restrictedHashes.has(createHash('sha256').update(bytes).digest('hex'))) failures.push(`${name}: matches later-chapter media fingerprint`)
      if (/\.(?:js|mjs|cjs|html|json|css|txt|svg)$/i.test(name)) {
        const data = bytes.toString('utf8')
        for (const marker of markers) if (data.includes(marker)) failures.push(`${name}: protected narrative marker`)
        if (/chapter2-narrative-candidate/i.test(data)) failures.push(`${name}: protected package reference`)
        if (/sb_secret_[A-Za-z0-9_-]{16,}/.test(data)) failures.push(`${name}: privileged key pattern`)
        // Inspect payloads only; never print token values in audit output.
        for (const token of data.match(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g) ?? []) {
          try {
            const payload=JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))
            if (payload.role === 'service_role') failures.push(`${name}: privileged JWT`)
          } catch { /* Not a parseable JWT. */ }
        }
      }
    }
  }
  await visit(root)
  // The existing inventory is explicitly incomplete; an explicit, reviewed complete
  // inventory and dependency graph are prerequisites to declaring this build safe.
  failures.push('No complete, reviewed chapters 2–5 content and media inventory is available')
  return failures
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const directory = process.argv[2]
  if (!directory) { console.error('Usage: node scripts/audit-public-soft-launch.mjs <artifact-directory>'); process.exitCode = 2 }
  else {
    try {
      const failures = await audit(directory)
      if (failures.length) { console.error('PUBLIC RELEASE AUDIT FAILED:\n' + failures.join('\n')); process.exitCode = 1 }
      else console.log('Public release audit passed')
    } catch (error) { console.error('Public release audit could not inspect artifacts:', error.message); process.exitCode = 1 }
  }
}
