# ISSUE-20261126T120500Z-technical-discovery — Harness compatibility and architecture decisions

## Metadata
- Status: INVESTIGATING; severity HIGH; owner agent:codex-session-discovery; authority HUMAN for architecture/contracts; review INDEPENDENT. Created 2026-11-26T12:05:00Z. Requirements: [PROJECT_SPEC](../PROJECT_SPEC.md); milestone NONE. Proposed [architecture ADR](../ADR/ADR-20261126T120500Z-product-architecture.md); [evidence](../EVIDENCE/EVIDENCE-20261126T120500Z-harness-discovery.md).

## Problem and evidence
Product requirements are accepted; there is no accepted architecture or implementation. Host extension support, persistence and permission boundary must be established. Candidate upstream HEAD and failed source acquisition plus local runtime mismatch are recorded in evidence. Live host loading, registration, scoped prompt, workspace isolation and lifecycle are NOT RUN. No accepted supported version exists.

## Proposed delivery increments — planning, not authorization
1. Discovery: retrieve pinned source, install compatible runtime in disposable environment, exercise plugin load, bounded prompt contribution, tool register/invoke/dispose and separate workspace without a model call; investigate host permissions and editor approval boundary. Record exact inputs, host version, output and failures.
2. Data and mutation: after architecture and exact contract decisions, build schema, portable import/export, atomic revision-aware persistence, permission checks and crash/stale/cycle tests.
3. Retrieval and adapter: bounded traversal/fallback/correction resolution and traces, then actual host adapter; prove response budgets and host lifecycle.
4. Browser: shared mutations, candidate review, error/conflict visibility, accessibility and cross-origin/role protections with browser tests.
5. Domain and demo: synthetic calculator/oracle, second domain, offline suite, owner-budgeted live Harness fresh-session correction demonstration and independent architecture review.

These are proposals, not a machine milestone contract or authority to bypass unresolved decisions. Exact public contract wording, acceptance evidence and dependency order must be specified and accepted by the owner before implementations that require them. Existing accepted requirements remain binding.

## Decision and blocker
ADR is an initial proposal, not an approved implementation design. Compare file-only journaling with SQLite and determine browser capability mechanism; document exact public schema/API and update the specification through owner approval when needed. The offline host probe is not blocked by an owner model-call budget, but a compatible local runtime and reliable source acquisition are needed. Actual live model calls additionally require provider credentials and an owner-approved budget. Human decision is required for durable architecture and public contracts; no such approval is inferred from the request to propose them.

## Verification and uncertainty
Source retrieval attempts, timeouts, exact runtime versions and scope of claims are in linked evidence. Product tests, disposable host execution, security tests and product independent review: NOT RUN. Pipeline state NOT APPLICABLE. Independent review required for architectural decisions and affected implementation; no review is implied by adoption approval.

## Activity
2026-11-26T12:05:00Z — NONE → INVESTIGATING, agent:codex-session-discovery. Preliminary source investigation, candidate ADR and sequencing; no product code added.

2026-11-26T12:06Z — agent:codex-session-discovery — additional filtered shallow clone interrupted without checkout (exit 130); see evidence. Offline probe remains NOT RUN.

2026-11-26T13:33Z — agent:codex-memory-boundary — pinned upstream tool and extension documentation retrieved successfully, revealing documented registration, disposal and prompt seams; these do not prove real host behavior. A codeload archive attempt timed out with a partial file; local runtime remains below declared version. See [evidence](../EVIDENCE/EVIDENCE-20261126T120500Z-harness-discovery.md). No live test, product implementation, dependency installation or owner architecture approval claimed.


## Published runtime probe and proposed decisions — 2026-11-26T13:49Z
[Evidence](../EVIDENCE/EVIDENCE-20261126T134930Z-published-harness-probe.md) records successful real runtime plugin loading, tool registration, prompt assembly, programmatic execution, shutdown and separate-configuration isolation on `0.2.2-rc.5`; no actual model or same-process workspace isolation was tested. [ADR](../ADR/ADR-20261126T120500Z-product-architecture.md) now consolidates proposed host, canonical storage, retrieval, trust and UI decisions. These are not accepted. Independent architecture review and owner decision remain required.

### Proposed product contract wording for owner review — NOT ACCEPTED
- Portable export v1: a versioned UTF-8 JSON manifest of graph nodes, typed edges, stable IDs, revisions, statuses, provenance and relative payload/evidence paths, plus authoritative UTF-8 Markdown skill payloads and binary resources as files. Import rejects unsupported versions, duplicate IDs, dangling references and paths escaping the export root; round-trip preserves graph semantics, IDs and content. The detailed field schema, maximum sizes, evidence portability and migration semantics remain to be specified before acceptance.
- Graph operations: model-facing search, expand, read and candidate-submission interfaces return structured status, selected IDs/revisions and size/incomplete information; human and model writes require authenticated capability, expected revision and transaction result. A model-facing interface never grants editor capability or activates corrections. Exact tool names, request and response fields are intentionally not yet decided and require a concrete specification proposal.

### Proposed implementation phases — NOT AUTHORIZED MILESTONES
- D0: verify same-host workspace isolation, live unload and host permission boundary on chosen runtime; deliver reproducible evidence and review.
- D1: canonical graph, portable export and transactions; acceptance: offline schema, graph invariants, crash/revision/conflict/permissions and round-trip tests.
- D2: bounded retrieval, corrections and adapter; acceptance: budget/fallback/cross-branch tests, actual host registration and lifecycle.
- D3: local browser shared editor; acceptance: browser/model round-trip, permissions, stale edit and restart tests.
- D4: domain fixture, oracle, second namespace and live demonstration; acceptance: all PROJECT_SPEC offline and owner-budgeted real-session gates plus architecture review.
These phases are planning aids, not an accepted machine contract. Each has product dependencies and authority gates in PROJECT_SPEC; no inferred authorization is created here. Precise contracts, human capability mechanism and same-host isolation remain open; product implementation must not proceed across them before their applicable approval.

2026-11-26T13:51Z — agent:codex-published-probe — additional runtime test disposed individual prompt/tool registrations while host remained alive; both disappeared from subsequent assembly. Full plugin-fiber hot unload and same-host workspace isolation remain NOT RUN. See evidence.

2026-11-26T13:53Z — agent:codex-published-probe — same-host two actual agents with distinct cwd: scoped tool/entry visible only to enabled agent; after its disposal both absent. Workspace-to-agent policy, storage isolation, security and live model remain unproven. Evidence updated.

2026-11-26T13:54Z — agent:codex-published-probe — installed macOS sandbox docs describe allow-default/write-restricted behavior; tested profile says danger-full-access. A model-readable file token cannot establish human identity. Host-owned approval and agent permission enforcement need direct proof; see evidence and ADR.


## 2026-11-26T14:12Z — owner decisions and remaining boundary
Owner-approved directions are persisted in [accepted ADR](../ADR/ADR-20261126T140800Z-approved-architecture.md) and PROJECT_SPEC; prior draft is not accepted wholesale. Independent architecture review is REQUIRED and pending. The owner specifically leaves workspace binding, trusted human approval and precise public contracts undecided; scope is blocked only where those affect implementation. [Evidence](../EVIDENCE/EVIDENCE-20261126T141200Z-owner-architecture-and-spike.md) records a limited SQLite rollback/reopen spike.

### Consolidated outstanding decision proposal — NOT ACCEPTED
- **Workspace binding:** canonicalize the configured root and associate a graph store with that exact root; attach model tools and entry only to agents whose trusted host session resolves to the enabled root. Reject missing or ambiguous bindings, paths outside the root and symlink escapes. A canonical path is an identity proposal, not proof of access isolation; validate against actual host lifecycle, workspace reopen, symlinks and disabled/unrelated workspaces before adoption.
- **Human approval:** route browser approval through the host's authenticated human answerer for the exact candidate and expected revision; treat missing, rejected, cancelled or machine-only answerers as denial. A loopback endpoint alone, request role, token accessible to model OS tools or agent-generated answer is insufficient evidence of human identity. Require explicit origin/CSRF validation and enforce graph transactions; establish how the host binds the browser request to the trusted human channel before accepting this design. If host lacks such binding, keep activation unavailable instead of loosening SPEC.
- **Public contracts:** versioned export manifest, SKILL.md resources, search/expand/read/candidate operations and shared mutation inputs/results remain proposed only as in the earlier section. Exact fields, pagination, versioning, error and identity semantics require a concrete versioned proposal and owner acceptance; do not freeze a public API or claim interoperability yet.
The above are options for a single consolidated owner decision after evidence and concrete contract text are ready, not implemented or approved commitments.
