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
