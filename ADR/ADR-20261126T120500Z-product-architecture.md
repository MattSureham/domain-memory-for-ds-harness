# ADR-20261126T120500Z-product-architecture — Proposed core, integration and trust boundaries

## Metadata
- Status: PROPOSED; owner approval: PENDING; created 2026-11-26T12:05:00Z by agent:codex-session-discovery; owner human:technical-owner.
- Requirements: [PROJECT_SPEC](../PROJECT_SPEC.md), especially REQ-DATA-001/002, REQ-RET-001/002, REQ-MUT-001, REQ-FBK-001, REQ-UI-001 and REQ-INT-001. Issue: [technical discovery](../ISSUES/ISSUE-20261126T120500Z-technical-discovery.md). Supersedes: NONE.

## Context and proposed decision
A single local package contains a host-independent graph core and an adapter using the supported Harness extension points. The core owns validated graph reads, bounded traversal and correction resolution, transactions and revision history. The adapter exposes narrow model-facing operations and bounded entry context; a local browser uses the same core mutation boundary. Domain packages and skill payloads remain separate from generic logic. This is a candidate design only: exact package format, external API, selected host revision and runtime/library dependencies remain undecided until the offline probe.

Propose a transactional embedded SQLite canonical store for graph records, revisions, payload contents and evidence references, with an explicitly versioned portable export containing readable metadata and SKILL.md/resource files; derived search indexes are rebuildable. Mutations validate expected revisions and all referential/navigation invariants inside one transaction; rollback preserves prior state. Export/import preserves semantic content and stable IDs; restore adds a recorded revision. This proposal requires an explicit specification update before adoption if the exact export or other public contract becomes required: this ADR alone cannot establish such a contract. Compare against atomic-file journaling during discovery before acceptance.

Propose that model calls can create candidates but cannot activate corrections. A local browser server grants editor operations only through a host-established or separate human capability unavailable to model tools, with explicit origin/CSRF checks and no unauthenticated write endpoint. The exact capability mechanism is unresolved: do not implement a security claim until its trust boundary, credential lifetime and unrestricted host-file access limitations are demonstrated. No network listener or background process is authorized merely by this proposal.

## Alternatives and consequences
- File-only canonical store is easy to inspect, but durable atomic multi-object updates, revision history and crash recovery require a journal; measure its complexity before rejecting it. SQLite adds a persistence dependency, schema migrations, locking and backup duties. An export is necessary for portable independent inspection and costs an additional verified representation; the database remains the sole editable authority.
- Separate UI state or direct file edits are simpler initially but risk bypassing validation and divergence. Shared core couples interfaces to a single mutation contract and requires adversarial tests. A separate process adds lifecycle, authentication and local-web attack surface; a host UI or other transport may prove simpler after probing.
- Native extension avoids a custom loop but binds the adapter to a tested host revision and its lifecycle. A standalone simulated adapter would not satisfy live Harness acceptance. Scoped registration and deletion on unload must be tested.

## Authority, complexity and verification
Human authority: YES, persistence, public/cross-module interfaces, dependency and trust boundary. Owner approval PENDING. Independent review REQUIRED before acceptance and implementation closure. No new product requirements are accepted here. The embedded store, adapter and browser boundary must be justified against simpler alternatives through crash injection, stale edit, import/export, role denial, cross-origin and workspace isolation tests; all are NOT RUN. The [discovery evidence](../EVIDENCE/EVIDENCE-20261126T120500Z-harness-discovery.md) establishes preliminary source observations only. Actual integration, SQLite choice, browser capability and bypass controls are UNKNOWN. Changes to this proposal are expected after the probe.

## Status history
2026-11-26T12:05:00Z — NONE → PROPOSED, agent:codex-session-discovery; no approval inferred.
