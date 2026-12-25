import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { checkPlayerConfig, reviewedBytes } from './prepare-vercel-player.mjs'

const hash = x => createHash('sha256').update(x).digest('hex')
const inventory = { paidManifest: hash('content'), runtimeManifest: hash('episodes') }
const env = {
  VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_SUPABASE_ANON_KEY: 'sb_publishable_test',
  VITE_CLOUD_REGISTRATION_ENABLED: 'true', SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test', SUPABASE_SECRET_KEY: 'server-only-fixture',
  V15_PAID_ASSET_MANIFEST: 'content', V15_MANIFEST_SHA256: inventory.paidManifest,
  V151_RUNTIME_MANIFEST: 'episodes', V151_RUNTIME_SHA256: inventory.runtimeManifest,
}

test('Vercel serves only the audited player output', () => {
  const config = JSON.parse(readFileSync('vercel.json'))
  assert.equal(config.outputDirectory, 'dist-ssr/public-soft-launch-candidate')
  assert.equal(config.buildCommand, 'node scripts/vercel-build.mjs')
})

test('missing configuration, owner mode, mismatched content and disabled Google stop the build', async () => {
  const never = async () => { throw Error('unexpected request') }
  for (const change of [
    { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' }, { VITE_OWNER_PREVIEW: 'true' },
    { SUPABASE_URL: 'https://other.supabase.co' }, { V151_RUNTIME_MANIFEST: 'wrong' },
    { VITE_CLOUD_REGISTRATION_ENABLED: 'false' }, { V15_MANIFEST_SHA256: '' },
  ]) await assert.rejects(checkPlayerConfig({ ...env, ...change }, inventory, never), /Configure|Owner|manifest/)
  await assert.rejects(checkPlayerConfig(env, inventory, async () => Response.json({external:{google:false}})), /Google sign-in/)
})

test('missing settings are reported together without logging any values', async () => {
  await assert.rejects(checkPlayerConfig({...env,SUPABASE_SECRET_KEY:' ',V151_RUNTIME_MANIFEST:undefined},inventory),
    {message:'Configure missing Vercel variables for this target: SUPABASE_SECRET_KEY, V151_RUNTIME_MANIFEST'})
})

test('Google settings check uses only the frontend key', async () => {
  await checkPlayerConfig(env, inventory, async (url, options) => {
    assert.equal(url, env.VITE_SUPABASE_URL + '/auth/v1/settings')
    assert.deepEqual(options.headers, { apikey: env.VITE_SUPABASE_ANON_KEY })
    assert.equal(options.redirect, 'error')
    return Response.json({ external: { google: true } })
  })
})

test('Git text reconstruction never approves modified bytes', () => {
  const data = Buffer.from('one\ntwo\n')
  const mixed = Buffer.from('one\ntwo\r\n')
  assert.deepEqual(reviewedBytes(data, hash(mixed), {cr:[1]}), mixed)
  assert.deepEqual(reviewedBytes(data, hash(mixed), {lf:[0]}), mixed)
  assert.equal(reviewedBytes(data, hash(mixed), {cr:[0]}), undefined)
  assert.equal(reviewedBytes(Buffer.from('one\nother\n'), hash(mixed), {cr:[1]}), undefined)
  assert.equal(reviewedBytes(Buffer.from([0,10]), hash(Buffer.from([0,13,10]))), undefined)
})

test('a Firebase build stops before publishing when its settings are incomplete or unsafe', () => {
  const live = { VITE_BACKEND: 'firebase', ARCHIVE_BACKEND: 'firebase', VITE_FIREBASE_PROJECT_ID: 'thearchive-ad91f',
    VITE_FIREBASE_LIVE: 'approved', ARCHIVE_FIREBASE_LIVE: 'approved', VITE_PLATFORM_V16: 'true', VITE_CLOUD_REGISTRATION_ENABLED: 'true',
    VITE_FIREBASE_API_KEY: 'x', VITE_FIREBASE_AUTH_DOMAIN: 'x', VITE_FIREBASE_APP_ID: 'x', VITE_FIREBASE_STORAGE_BUCKET: 'x',
    VITE_FIREBASE_MESSAGING_SENDER_ID: 'x', FIREBASE_SERVICE_ACCOUNT_JSON: '{"project_id":"other"}' }
  for (const [change, message] of [[{}, /another project/], [{ FIREBASE_SERVICE_ACCOUNT_JSON: '' }, /FIREBASE_SERVICE_ACCOUNT_JSON/],
    [{ ARCHIVE_FIREBASE_LIVE: '' }, /ARCHIVE_FIREBASE_LIVE/], [{ FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' }, /must be removed/]]) {
    const result = spawnSync('node', ['scripts/vercel-build.mjs'], { encoding: 'utf8', env: { PATH: process.env.PATH, ...live, ...change } })
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, message)
  }
})
