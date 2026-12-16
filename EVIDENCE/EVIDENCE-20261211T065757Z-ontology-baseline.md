# EVIDENCE-20261211T065757Z-ontology-baseline — Ontology baseline and discovery

## Metadata

- **ID** `EVIDENCE-20261211T065757Z-ontology-baseline`
- **Title** Current Core boundaries, original regression results and design evidence
- **Captured UTC** 2026-12-11T06:56Z onward
- **Recorded by** `agent:codex-ontology-discovery`. Read-only discovery contributions from `agent:runtime_evidence` and `agent:evolution_evidence`.
- **Claim supported or challenged** Structural graph and selective retrieval mechanisms exist. Executable domain typing and a protected policy authority are absent from the examined baseline.
- **Related requirements** [DATA, RET, FBK, MUT, UI, OBS, DOM](../PROJECT_SPEC.md#functional-requirements)
- **Related records** [Proposed ADR](../ADR/ADR-20261211T065757Z-ontology-layer.md) · [Issue](../ISSUES/ISSUE-20261211T065757Z-ontology-discovery.md)
- **Repository revision/state** `c6727a7a9067be88a3ac5710ecd5c826a4d7d0ab` on `main`, aligned at start with `origin/main`, clean before documentation. Implementation and existing tests stay at that revision.
- **Environment** macOS, Node v24.22.3 using `/opt/homebrew/opt/node@24/bin`, existing local dependencies and locked Harness `0.2.2-rc.5`.

## Method and observations

1. `git status --short --branch`, `git log -6 --format='%h %s'`, `git rev-parse HEAD`, `git ls-files '*AGENTS.md'` (exit 0). Output included `## main...origin/main`, then `c6727a7 Add node pages and structured Markdown views`, `59a0696 Preserve Studio access token across refreshes`, and `84df721 Add bilingual Studio interface`. Read [BOOTSTRAP](../BOOTSTRAP.md), [SPEC](../PROJECT_SPEC.md), [first proposal](../ADR/ADR-20261126T120500Z-product-architecture.md), [accepted directions](../ADR/ADR-20261126T140800Z-approved-architecture.md), executable contracts and tests, [published Harness probe](EVIDENCE-20261126T134930Z-published-harness-probe.md), [initial implementation evidence](EVIDENCE-20261126T142325Z-initial-product.md), [VERIFICATION](../VERIFICATION.md), [HANDOFF](../HANDOFF.md) and [HUMAN_CHECKPOINT](../HUMAN_CHECKPOINT.md). Compared `src/core.ts`, `src/pools.ts`, `src/plugin.mjs`, `src/multi-plugin.mjs`, `src/server.ts`, `src/transfer.ts`, `src/markdown.ts`, `src/seed.ts`, `domain/computing-center/estimate.ts` and Studio files under `web/`. Specific evidence is linked in the ADR.
2. Baseline offline runs, with `PATH=/opt/homebrew/opt/node@24/bin:$PATH`. Real Harness subprocess evidence means tool dispatch with `sdk-minimal`, using test fixtures and separate temp SQLite, without a model request.

| Command | Exit | Observed result |
|---|---|---|
| `npm test`, first run | 1 | 36 tests, 35 passed, 1 failed. `node tab edits one pool, detects agent changes, and preserves content across languages` reported `Error: UI timeout`. |
| `node --test tests/node-page.test.ts` | 0 | 1 passed, 0 failed. |
| `npm test`, repeat | 1 | 36 tests, 35 passed, same timeout. The stack points to the test waiting for the notice to contain `revision` following a stale save. |
| `node --test --test-concurrency=1 tests/*.test.ts` | 0 | 36 passed, 0 failed. Node page test passed in about 5.26 s. |

3. Deterministic in-memory Core probe. Exact procedure (exit 0), from the repository root:

```sh
/opt/homebrew/opt/node@24/bin/node --input-type=module - <<'NODE'
import { MemoryCore } from './src/core.ts';
const db = new MemoryCore(':memory:');
try {
  db.put({id:'server',kind:'fact',title:'Server',summary:'Spec',body:'Rated power: 7 kWh',status:'active'},0);
  db.put({id:'example',kind:'fact',title:'Example',summary:'Spec',body:'Plain text note',status:'active'},1);
  db.link({from:'server',to:'example',type:'corrected_by'},2);
  console.log(JSON.stringify({revision:db.revision(),body:db.get('server').body,complete:db.read('server').complete,corrections:db.read('server').corrections.length}));
  db.editHuman({...db.get('example'),kind:'correction',applicability:'all'},3);
  console.log(JSON.stringify({revision:db.revision(),corrections:db.read('server').corrections.map(c=>c.id)}));
} finally { db.close(); }
NODE
```

```jsonl
{"revision":3,"body":"Rated power: 7 kWh","complete":true,"corrections":0}
{"revision":4,"corrections":["example"]}
```

4. On 2026-12-11 consulted primary references to check candidate semantics and failure models. SQLite documents that multiple attached WAL files do not form one crash-atomic group. SHACL describes graph validation over RDF shapes and data graphs. The OWL references cover open-world reasoning and the OWL RL profile. UCUM defines machine-readable unit syntax and semantics. These are research references, not adopted dependencies or tool benchmarks. [SQLite ATTACH](https://www.sqlite.org/lang_attach.html#details) · [SHACL](https://www.w3.org/TR/shacl/) · [OWL Primer](https://www.w3.org/TR/owl-primer/) · [OWL Profiles](https://www.w3.org/TR/owl2-profiles/) · [UCUM](https://ucum.org/ucum)

## Interpretation and limitations

- **CONFIRMED** One statement could be stored as unstructured prose without a dimension check. The current edge contract accepts a non-Correction target and changing its kind can turn the edge into effective guidance. This supports validating both the write and dependent graph state in a proposed protected context. The probe does not claim the current legacy write is a bug under its original contract.
- **INFERRED** The existing transaction and isolated file model offer a suitable extension point. The node-page result is sensitive to how tests were run in this environment. The underlying timeout cause is **UNKNOWN**; keep the parallel result visible rather than treating the serial check as an unconditional pass.
- **UNKNOWN / NOT RUN** Candidate Ontology implementation, real business data migrations, target browser review, true user approval identity, OS-enforced limits for unrestricted agents, graph-scale budgets, paid model behavior. No new tests or source edits are authorized. No active data, Desktop configuration, tokens, or source data from business pools were used.

## Integrity and provenance

- **Artifact location** This record and the proposed ADR in the repository.
- **Artifact digest** Baseline Git commit above. Independent report digests are recorded in the ADR review rounds.
- **External retention risk** External documentation may evolve. Git baseline and commands are preserved locally.
- **Supersedes / superseded by** NONE. Older verification results remain evidence of their own time and conditions.

## Post-write artifact read

Separate read after writing the records, using `sed -n '1,23p' ADR/ADR-20261211T065757Z-ontology-layer.md`, `sed -n '/^## Independent review rounds/,/^## Status history/p' ADR/ADR-20261211T065757Z-ontology-layer.md`, and `sed -n '/^## Next Action/,+3p' HANDOFF.md`. Recorded output includes:

```text
- **Status** `PROPOSED`
- **Owner approval** `PENDING`
- **Disposition** `CHANGES_REQUIRED`.
- **Disposition** `APPROVED`.
Await `human:technical-owner` disposition of the Ontology proposal and exact scope authorization for any later phase.
```

`git diff --check` and the accompanying file-list, new-document whitespace, and Ontology cross-link checks exited 0. The changed paths are the ADR, issue, evidence, HANDOFF, and HUMAN_CHECKPOINT. The stored review digests identify the design before the review records were appended.

## Corrections

None recorded.
