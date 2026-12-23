# Add a story to TheArchive V16

This procedure covers the isolated prototype. Greyhaven keeps its original runtime. No Apartment 308 content or deployable fixture is included. The working fixtures are in scripts/v16-acceptance.mjs and src/platform/v16.test.ts.

## Contract and registration

1. Choose a permanent ID, unique slug and adapter name. Use lowercase letters, digits and hyphens with a letter first, at most 64 characters. Reserve greyhaven. A released ID stays attached to the same save namespace.
2. Build data-only UTF-8 JSON packets containing story, version, episode and data. Hash the exact bytes before upload. Pin the per-episode lowercase SHA-256 in the compiled manifest and the database manifest. Keep a separately reviewed private inventory of MIME, byte length and object keys. The current client checks origin, path, digest, session and packet identity. It does not enforce a separately signed MIME and size manifest.
3. Validate the object with verifyManifest in src/platform/manifest.ts. The following template uses digest variables computed by the package builder.

~~~ts
const manifest = verifyManifest({
 manifestVersion: 1, id: 'fixture-north', slug: 'north', title: 'North',
 description: 'Synthetic fixture', genre: 'Test', order: 2,
 cover: '/fixture.jpg', available: true, status: 'published',
 adapter: 'fixture', contentVersion: '1', runtimeApi: {min:1,max:1}, saveSchema:1,
 episodes: [
  {number:1,scenes:2,free:true,sha256:episodeOneDigest},
  {number:2,scenes:2,free:false,sha256:episodeTwoDigest}
 ]
})
~~~

The implementation keeps the existing Story fields id, available and free instead of introducing second names for the same fields in the Phase B sketch. Database status remains authoritative. Use ascending contiguous episodes and a free prefix. Runtime API 1 must be supported. Reject incompatible schema reads. Deploy an explicitly tested conversion before changing schema. The client does not auto-convert.

4. In an isolated forward migration insert one story_catalog row using ID, slug, title, version, status draft, episodes, free_episodes, sort_order and manifest. Keep accepting_orders false. Do not update applied migrations. Match version, episode count and free count exactly. Place packages only in private chapter-01 under stories/{id}/{contentVersion}/episodes/{number}/{sha256}.json. Server-controlled v16_ticket and /api/protected-content authorize these objects. Grant no direct Storage access. Add only reviewed public covers to the public asset allowlist.
5. Add the compiled adapter and manifest to the additional integrations factory in src/platform/integrations.ts. Multiple entries may share an adapter. Each receives the shared display ID, its manifest, load(episode) and an owner-scoped saves service. Return mount(host) with a cleanup function. Render packet data with a validated local schema. Never evaluate packet text. Do not create a new Auth client or accept player IDs as credentials.
6. Read saves.pending() before a new write. Retry an uncertain transaction with saves.retry(). Read saves.read() on entry and after a confirmed save. Call saves.save(previous, episode, scene, state) using the last server checkpoint. Preserve a conflicted draft until reconciled. A new story starts with null previous. Never reset another story.
7. In the isolated console, review the catalogue, configure episode or bundle products and explicitly publish with an owner at aal2. Run an independent two-account entitlement and revoke test before enabling sales. Draft, coming-soon, testing and archived rows cannot open through the V16 player. An archived record keeps its save.
8. Run npm test -- src/platform/v16.test.ts, node scripts/test-v151-preflight.mjs --fresh --v16 and node --test scripts/v16.node.mjs. Verify registration, shared ID, paid and free cases, cross-account refusal, request replay, version rejection, rollback, audit and archive. Perform real Auth, upload, signed download, digest, mobile and cross-device checks in a disposable Supabase project before approval.

The tests exercise database and browser components separately. Signing is simulated and there is no second-story production registration. The draft catalogue and protected package path need independent release review. See [validation report](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md).
