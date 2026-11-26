# Domain Memory — experimental components

This repository currently contains an incomplete prototype, not the first accepted product release. Use only synthetic data. The editor is read-only; trusted human activation of corrections is unavailable, and skill reads return incomplete and withhold skill bodies until mandatory context resolution is implemented. The plugin uses an explicitly configured database but automatic per-workspace authorization is not verified. Do not enable it in a multi-workspace host or give it confidential data.

Requires Node.js 24.9+ and the published DeepSeek Harness `0.2.2-rc.5`. In a clean checkout install project dependencies with `npm ci` (the Harness itself must be installed separately). No model calls are required for the commands below.

```sh
npm ci
node --test tests/*.test.ts
node src/seed.ts "$PWD/example.sqlite"
node src/server.ts "$PWD/example.sqlite"
```

Open `http://127.0.0.1:4318` to search the seeded data; terminate the server with Ctrl-C. The server accepts GET only and is not an editable graph. Seed refuses an already initialized database. SQLite files are local state and should not be committed.

For a disposable single-workspace Harness configuration, create a patch with absolute paths (do not use a shared host until workspace isolation is verified):

```yaml
- insert:
    - id: domain-memory
      name: /absolute/path/to/domain-memory-for-ds-harness/src/plugin.mjs
      config:
        database: /absolute/path/to/example.sqlite
```

Launch a separately installed `dsh --profile sdk-minimal --patch /absolute/path/to/patch.yml`. It registers `memory_search`, `memory_expand`, `memory_read` and `memory_feedback`; feedback is stored as pending and cannot be activated. The SQLite file is reused after restart. `memory_read` withholds skill bodies and reports incomplete until bounded mandatory context and correction resolution are implemented. Search/expand use offsets and indicate truncation. No claim is made that the host safely binds an agent to a workspace or authenticates a human.

Known omissions: trusted human identity and approval, editable UI, applicability and conflict resolution, export/import, robust history restore and audit identities, complete domain package, runtime workspace isolation, browser acceptance, cross-session correction activation, full contract/security/recovery tests, independent approval of final implementation, and real model-driven integration. See [issue](ISSUES/ISSUE-20261126T142325Z-initial-product.md) and [project spec](PROJECT_SPEC.md).
