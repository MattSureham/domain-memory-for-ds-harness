# Prototype verification

Recorded 2026-11-26 UTC using Node.js 24.22.3 and published `@deepseek-ai/dsh` 0.2.2-rc.5. The human technical owner selected a trusted local single-user Prototype and suspended mandatory AEP workflows and independent-review gates for this Prototype.

- `npm test`: 25 tests passed, 0 failed. Covers SQLite persistence, stale writes, bounded graph access, active/inactive corrections, separation of historical errors from guidance, node/relationship deletion, deterministic calculation, import/export, HTTP editing and DOM-based graph create/edit/delete.
- The tests launched two separate real published Harness processes with the native plugin. They programmatically invoked actual registered tools, used the local HTTP edit endpoint to activate a correction and change the Skill, and observed both changes in the second host process. A separate real-host test created, linked, edited, read and deleted a correction through plugin tools. No model request or paid model call was made.
- Clean-directory `npm ci` completed successfully with the lockfile and 650 packages. An isolated clean installation with scripts disabled also ran all 25 tests successfully after the latest source was copied; normal `npm ci` was separately tested without disabling scripts.
- The graphical interface was exercised using jsdom DOM simulation against a real local HTTP server, not an actual browser. A native browser automation attempt timed out. Real browser-specific behavior, production security and full performance acceptance remain unverified.
- `npm run init` successfully seeded the local project database and generated the Harness patch; it preserves an existing database. User data and local configuration under `.domain-memory/` are ignored by Git.
- No adversarial agent isolation or trustworthy human identity is claimed. In this trusted local mode the same OS user and Agent can change the database; see README for scope and security limitations. No production-ready safety or compliance claim is made.

## Multi-Pool Prototype — 2026-11-27

- `npm test`: 28 tests passed, including the original 25 regression tests, a real DeepSeek Harness multi-pool tool exercise, a Studio HTTP isolation test, and a SQLite registry/migration test. No paid model calls were made.
- Temporary SQLite fixtures verified migration of nodes, edges, correction candidates, history, revisions and retrieval traces, repeated completed migration, pool persistence across registry reopen, distinct sessions, a three-pool binding, duplicate node IDs, write isolation, and promotion provenance. The Studio test changes the requested pool and confirms the persisted agent binding is unchanged.
- The existing business demonstration database and Desktop configuration were not modified. Migration was exercised on test data, not on the live business database. Human acceptance should verify a separately authorized copy of the actual database and the desired deployment configuration.
- The multi-pool Harness was exercised in a real local host without model calls. Persistence was tested by reopening the registry; a multi-pool Harness restart and visual browser walkthrough were not independently verified. Session identifiers are caller supplied, not an authenticated boundary. Migration interruption leaves files for inspection and requires retry in a clean directory.

## Document graph and node pages — 2026-12-10

- Automated isolated-SQLite tests cover exact Markdown round-trip (including CRLF, fences and trailing newlines), repeated `contains` references, semantic relations, preview and explicit deletion confirmation, rejected malformed/missing references, cycles and stale revisions, and an injected SQLite failure after writes have begun to verify transaction rollback.
- Local HTTP and DOM tests cover separate pool IDs with identical node IDs, standalone node edits, Markdown tables/code highlighting, language changes, external edits and pool revision conflict checks, document references, source editing and graph API updates. A real local Harness process used its existing tools to read source-edited content; no paid model calls were made.
- Startup security tests verify that the token is absent from startup output, its URL file has mode 0600 and is removed on normal shutdown, and unauthenticated API requests are rejected. Existing tests use the URL file to start a session.
- These tests use temporary databases. They do not migrate or write the active business data. DOM simulation does not substitute for a manual visual review or test every browser's tab/sessionStorage behavior; the latter should be checked on the target browser before business use.
