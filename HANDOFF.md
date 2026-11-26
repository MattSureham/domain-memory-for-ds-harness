# Operational Handoff

Read [BOOTSTRAP.md](BOOTSTRAP.md) completely before using this snapshot.

## Current State

- Updated UTC: 2026-11-26T12:02:00Z; base `6485cef` on main tracking origin/main locally; modified adoption issue, HANDOFF and HUMAN_CHECKPOINT and untracked session evidence; unrelated `.DS_Store` preserved. Inspect current status before relying on this snapshot. Evidence cutoff: [session evidence](EVIDENCE/EVIDENCE-20261126T120100Z-session-discovery.md) and independent review in the [adoption issue](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md). External upstream refs have not been refreshed. Stale on revision, dirty paths, evidence, external references or live-task change.
- 2026-11-26T12:05Z update: new technical discovery issue, evidence and proposed ADR; HUMAN_CHECKPOINT also modified. Snapshot file inventory above predates these additions; check git status. Upstream HEAD `4b399c39a6d1479cd84ca591b4d7c88e24d38a96` checked at 12:02Z; refresh before use. Archive and shallow-clone attempts did not complete; no live background task.
- Adoption CLOSED after independent APPROVED; F2 applies only to recorded VS Code `0.163.0-alpha.10.2` profile. Other profiles require conformance or manual onboarding.
- Accepted product specification; no product implementation, tests, accepted ADR or authorized machine milestone. Architecture, host compatibility, interfaces and live-run budget remain unresolved. No non-terminal background tasks.

- 2026-11-26T13:33Z update: owner directs complete project independence from memoryd, recorded in PROJECT_SPEC; local adapter removed without changing native bridge. Independent review APPROVED the bridge/spec change. User-level `/Users/matthew/.codex/AGENTS.md` still contains an external adapter instruction and may be injected by a host; this session follows the owner's newer project direction. No global configuration was changed. See [evidence](EVIDENCE/EVIDENCE-20261126T133325Z-repository-independence.md). Earlier memory-adapter activity remains historical.
- Pinned Harness extension documentation read; no actual registration or invocation verified. Archive retry timed out; candidate needs compatible Node/pnpm and source before an offline probe. [Evidence](EVIDENCE/EVIDENCE-20261126T120500Z-harness-discovery.md). Pre-existing uncommitted adoption and technical-discovery records were preserved. No background task remains after the 60-second curl timeout.

## Active Issues
- [Technical discovery](ISSUES/ISSUE-20261126T120500Z-technical-discovery.md) — INVESTIGATING; preliminary candidate host revision, architecture proposal and delivery increments; offline probe and decisions pending.

## Next Action
Acquire the candidate pinned Harness source and run a disposable offline extension registration, prompt, isolation and disposal probe using its declared compatible runtime; record actual results before any architecture approval or product implementation.

## Recent Activity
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
