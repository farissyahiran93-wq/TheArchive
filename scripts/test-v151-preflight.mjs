// Offline rehearsal with no project URL or credentials. Do not run tester data migrations.
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

const db = new PGlite()
const files = await readdir('supabase/migrations')
const preflight = await readFile('supabase/v151_preflight.sql', 'utf8')

async function apply(versions) {
  for (const version of versions) {
    const matches = files.filter(file => file.startsWith(version + '_') && file.endsWith('.sql'))
    assert.equal(matches.length, 1, 'Review migration version ' + version)
    await db.exec(await readFile('supabase/migrations/' + matches[0], 'utf8'))
    await db.query('insert into supabase_migrations.schema_migrations values ($1)', [version])
  }
}

async function inspect(expectedBuckets) {
  const checks = await db.exec(preflight)
  assert.equal(checks.at(-2).rows[0].must_be_null_on_player_project, null)
  const { rows } = await db.query('select id, public from storage.buckets order by id')
  assert.deepEqual(rows, Array.from({ length: expectedBuckets }, (_, i) => ({
    id: 'chapter-0' + (i + 1), public: false,
  })))
  console.log('Preflight passed with', rows.length, 'private buckets and', checks.length, 'statements')
}

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;
    create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean);
    create table storage.objects(bucket_id text);
    alter table storage.objects enable row level security;
    create schema supabase_migrations;
    create table supabase_migrations.schema_migrations(version text primary key);
  `)
  await apply([
    '202612080001', '202612080002', '202612080003', '202612080004',
    '202612080005', '202612080006', '202612080007', '202612080008',
    '202612080026', '202612090004', '202612120001', '202612120002',
  ])
  await inspect(0)
  await apply(['202612160001', '202612160002', '202612170001', '202612170002'])
  await inspect(5)
} finally {
  await db.close()
}
