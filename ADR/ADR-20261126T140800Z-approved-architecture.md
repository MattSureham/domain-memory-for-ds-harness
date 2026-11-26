# ADR-20261126T140800Z-approved-architecture — Owner-approved product architecture

## Metadata
- Status: ACCEPTED; created 2026-11-26T14:08:00Z by agent:codex-implementation; approved by human:technical-owner in current instruction 2026-11-26. Independent architecture review: REQUIRED / PENDING. Related [specification](../PROJECT_SPEC.md), [discovery issue](../ISSUES/ISSUE-20261126T120500Z-technical-discovery.md), [published probe](../EVIDENCE/EVIDENCE-20261126T134930Z-published-harness-probe.md). Proposed [prior ADR](ADR-20261126T120500Z-product-architecture.md) remains proposed for its unresolved details; only this record's explicit decisions are accepted.

## Decision
- Target published DeepSeek Harness `0.2.2-rc.5`; no compatibility or live demonstration is implied by selection.
- Implement a host-independent TypeScript Memory Core and native Harness Plugin Adapter.
- SQLite is the single authoritative persistent data source; versioned JSON and Markdown export/import including standard SKILL.md provides portability. Exact schema, binding, migration and public interfaces remain undecided.
- Use bounded hierarchical graph traversal, keyword search and fallback; no vector database.
- A local HTML graph editor and agent use a shared mutation contract; exact transport, authenticated caller binding and public contract remain undecided.
- Local single-user prototype; no production multitenancy, distributed deployment or enterprise permission system. Accepted SPEC's explicit security, human-approval, cross-origin and mutation requirements remain fully binding.
- Project development, validation, recovery and runtime are independent of memoryd. Standard issue lifecycle; no executable milestone pipeline is required.

## Scope and authority
Human approval is limited to the directions above. It does not decide human approval channel, workspace identity binding, schema, detailed public contracts, new libraries, model provider/budget or a waiver of acceptance tests. It authorizes implementation of independently specified and unaffected requirements under ordinary issue lifecycle. The unresolved requirements remain blockers only to the work they affect. Preserve historical proposal and evidence.

## Alternatives and consequences
Published runtime avoids upstream source build but RC upgrades and host compatibility need tests. SQLite provides transaction/revision foundations but adds migration, locking, backups and dependency costs; a file journal needs additional crash-consistency design. The export creates a second representation only as interchange, not independently editable authority; round-trip tests are required. Shared editor and adapter contract reduces divergence but creates coupling and demands authentication, conflict handling and transactional tests. Scoped keyword retrieval avoids vector dependencies but its precision and latency remain unverified. Human identity remains a trust boundary despite single-user deployment.

## Evidence and review
The published-runtime probe verifies load, model-facing assembly and programmatic execution, separate configurations and agent-scoped visibility; it does not prove actual model behavior, automatic workspace isolation or human approval. No product implementation or independent architecture review is claimed. Unverified risks are tracked in the linked discovery issue; independent review required.

## Status history
2026-11-26T14:08:00Z — NONE → ACCEPTED, human:technical-owner; explicit current approval; architecture review pending.

## Independent architecture review — 2026-11-26T14:16Z
Reviewer agent:architecture-review, separate instance, inspected BOOTSTRAP, SPEC, ADR, prior proposal and published host evidence on base `8976d26950b1b156fa56670f4ca157c67fb2bb87` plus then-uncommitted records. Disposition: APPROVED for explicitly accepted directions; zero material findings. This does not approve unselected exact public contracts, workspace identity or trusted human approval. Actual model session, implementation and security tests remain outside this review. Labels are attributable but not identity authentication. The implementor must keep human approval fail-closed.
