# Operational Handoff

Read [BOOTSTRAP.md](BOOTSTRAP.md) completely before using this snapshot.

## Current State

- Snapshot: 2026-11-26T14:23:25Z onward; base `8976d26950b1b156fa56670f4ca157c67fb2bb87`, main, substantial uncommitted files from prior and current participants; inspect `git status --short --branch`, do not discard work. Evidence cutoff [initial product evidence](EVIDENCE/EVIDENCE-20261126T142325Z-initial-product.md). Stale on revision, branch, dirty-path, evidence, external-reference or background-task changes. External release probe [here](EVIDENCE/EVIDENCE-20261126T134930Z-published-harness-probe.md).
- Owner approved SPEC and architecture, including published Harness `0.2.2-rc.5`, TypeScript, SQLite and fail-closed approval. Independent reviewers APPROVED architecture direction and arithmetic module only; no full product approval. No paid model calls authorized.
- Current partial code: SQLite nodes/edges, pagination, pending corrections and persistence, limited domain seed, plugin, read-only HTML preview. True Harness programmatic search ran against `sdk-minimal`; actual model interaction, per-workspace isolation and security remain UNKNOWN. Skills are withheld/incomplete following a reproduced inactive-correction leak; full bounded context resolution is not implemented.
- High-severity remaining work: trusted human approval and editable interface, correction activation and reuse, import/export, revision restore, cross-workspace isolation, complete graph and domain package, clean setup and all acceptance gates. No product release claimed. [PRODUCT.md](PRODUCT.md) is a limited prototype guide.
- Runtime used for checks is `/tmp/domain-memory-probe-20261126/node/bin/node` (Node 24.22.3); Harness test runtime at `/tmp/domain-memory-probe-20261126/runtime` is temporary. Project npm dependencies installed locally and lockfile created. No known non-terminal background task; recheck if new evidence appears.

## Active Issues
- [Initial product](ISSUES/ISSUE-20261126T142325Z-initial-product.md) — IMPLEMENTING, HIGH, authority HUMAN, review INDEPENDENT; substantial product functionality and final review outstanding.
- [Technical discovery](ISSUES/ISSUE-20261126T120500Z-technical-discovery.md) — INVESTIGATING; workspace binding, trusted approval and external contracts remain unresolved.

## Next Action
Implement and independently verify bounded mandatory skill-context resolution that excludes inactive corrections and surfaces conflicts, then continue the remaining authorized product work.

## Recent Activity
### 2026-11-26T14:23Z onward — agent:codex-product-implementation
- Preserved prior uncommitted ADR/probes and calculator; independent reviewers approved architecture direction and arithmetic scope. Built partial core, native plugin, seed and read-only HTTP preview; 15 offline tests pass and a real Harness registry dispatched a search. [Evidence](EVIDENCE/EVIDENCE-20261126T142325Z-initial-product.md).
- Reviewer found inactive correction leak and unbounded traversal; withheld skill bodies and added explicit graph guard. Containment received a limited independent APPROVED; full product review remains required.

### 2026-11-26T14:13Z — agent:codex-implementation
- Persisted owner-approved architecture and spec directions, completed isolated SQLite rollback/reopen spike, implemented domain calculator with five passing tests and strict typecheck. Independent reviews remain pending. [Evidence](EVIDENCE/EVIDENCE-20261126T141200Z-owner-architecture-and-spike.md).

### 2026-11-26T13:53Z — agent:codex-published-probe
- Confirmed same-host agent-scoped prompt/tool visibility and disposal with different cwd values; automatic workspace binding and trust remain open. [Evidence](EVIDENCE/EVIDENCE-20261126T134930Z-published-harness-probe.md).

### 2026-11-26T13:51Z — agent:codex-published-probe
- Prepared isolated Node 24 and published Harness RC; recorded real probe and limitations. Consolidated candidate architecture and proposed implementation phases; no product code or live model call. [Evidence](EVIDENCE/EVIDENCE-20261126T134930Z-published-harness-probe.md).

### 2026-11-26T13:33:25Z onward — agent:codex-memory-boundary
- Recorded owner-approved project independence, removed local adapter, preserved AEP bridge and historical records. Independent reviewer APPROVED bridge/spec changes after a correction. [Evidence](EVIDENCE/EVIDENCE-20261126T133325Z-repository-independence.md).
- Retrieved pinned Harness documentation; bounded source archive transfer timed out. Product compatibility and execution remain unverified; local tool versions incompatible with upstream declaration. No product implementation or dependencies installed.

### 2026-11-26T12:05:00Z — agent:codex-session-discovery
- Started [technical discovery](ISSUES/ISSUE-20261126T120500Z-technical-discovery.md); captured candidate revision, source/timeouts and local runtime mismatch. Drafted a proposed architecture ADR and delivery increments; no product code or live call.

### 2026-11-26T12:02:00Z — agent:codex-session-discovery
- Closed adoption after independent APPROVED; discovery evidence covers only the recorded host profile.

### 2026-11-26T12:01:00Z — agent:codex-session-discovery
- Inspected existing fresh-session JSONL; recorded the tagged bridge, ordinary request, complete bootstrap tool output and first-task completion. Submitted candidate evidence for independent review.

### 2026-11-26T11:35:50Z onward — agent:codex-resume — remediation implementor
- Persisted owner approval of existing explicit requirements in PROJECT_SPEC and clarified host memory adapter boundaries in AGENTS.md; retained original memory instruction.
- Attempted ordinary-request read-only fresh Codex sessions; interrupted without completed evidence. Independent participant found F1 substantially addressed but disposition BLOCKED because F2 and then-stale records required resolution. [Evidence](EVIDENCE/EVIDENCE-20261126T113550Z-adoption-remediation.md).
- No product code, dependencies, accepted ADRs or product integration added; prior activity retained below.

### 2026-11-26T10:30:34Z — agent:codex-independent-review-20261126 — independent reviewer
- Independently inspected target, protocol authority, complete draft, source archive, bridge and persistence; recorded formal CHANGES_REQUIRED with 2 material findings and explicit limitations.
- Changed only review records; preserved original evidence and implementation activity. [Evidence](EVIDENCE/EVIDENCE-20261126T103000Z-adoption-review.md), [review round](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md).
- Verified pinned bytes, draft digest and static navigation; no fresh-host activation or product check claimed.

### 2026-11-26T09:57:43Z — agent:codex-adoption — implementor
- Task: owner-authorized AEP adoption and initialization only.
- Context: source `protocol/README.md` and `BOOTSTRAP.md`, draft spec, local manifest and Git state, and owner collision decision.
- Actions: mapped identical templates, preserved spec, created AGENTS.md, initialized records; public remote created and connected.
- Verification and findings: [evidence](EVIDENCE/EVIDENCE-20261126T095743Z-adoption.md); independent review and fresh-session activation remain unverified.
- Issue: [adoption](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md).
- Recommended next action: independent adoption review as above.

## Archived Summary
No prior activity compacted. Initial operational snapshot remains recoverable at target commit; prior implementor activity retained above.
