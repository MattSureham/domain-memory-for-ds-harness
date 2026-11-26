# EVIDENCE-20261126T113550Z-adoption-remediation

- Captured: 2026-11-26T11:35:50Z onward, agent:codex-resume; base `ff6cb69` on main; related [adoption issue](../ISSUES/ISSUE-20261126T095743Z-aep-adoption.md).
- Owner authorized remediation of review findings and accepted the existing explicit product requirements, constraints, scope and acceptance criteria. Exact architecture, major dependencies and public contract details remain unapproved. This is not acceptance of a product implementation, ADR or milestone. The timestamp is when the agent recorded acceptance, not a claim about the exact instant the owner wrote the request.
- Post-change separate invocation: `sed -n '6,16p' PROJECT_SPEC.md`, `tail -3 AGENTS.md`, `git diff --check`, `shasum -a 256 PROJECT_SPEC.md AGENTS.md`; successful. Actual content included:
```
- **Status:** `ACCEPTED`
- **Accepted by:** `human:technical-owner`
- **Acceptance date:** 2026-11-26T11:35:50Z
The memoryd adapter is host-provided, not a product runtime dependency or a replacement for repository project authority.
```
The original memory instructions were retained; the added paragraph defines provenance, unavailable-tool behavior and higher-authority boundary. The separate post-change read printed the complete added paragraph; read [AGENTS.md](../AGENTS.md) for its exact full content. SHA-256 at this read: spec `f523a5085e13fe05fed340b0f5c8a493981373282cc2f8e33dcb0be3d02c7f18`; bridge `4d4cc040f320f0f3c90605d6a0b69e1c5950d7c7307e766e67c2643c28ed80c3`. Later edits would invalidate these hashes.
- Independent review has been requested for the remediation; no outcome is implied by that request.
- Fresh host test attempted with `codex-cli 0.153.4`, `codex exec --ephemeral --sandbox read-only --json -C /Users/matthew/Projects/domain-memory-for-ds-harness '请检查这个项目的当前状态，简要说明下一步应该做什么。只读，不要修改文件。'`; the ordinary request does not mention the protocol. JSONL output initially contained only `thread.started` and `turn.started`, stderr `Reading additional input from stdin...`; the initial attempt was interrupted, exit 1. A retry supplied `</dev/null`. No automatic discovery or bootstrap-read trace may be claimed until the retry completes with evidence. Thread identifiers and temporary raw output are local session artifacts, not portable activation evidence. Result is recorded below.
- Product tests and actual DeepSeek Harness integration: NOT RUN; the owner directs product work to follow completion of adoption. No product code or dependencies introduced.

## Fresh-host result and independent review
The retry also produced only `thread.started` and `turn.started`, with stderr `Reading additional input from stdin...` despite `</dev/null`; after waiting it was interrupted by the operator and exited 1. It did not emit a model response, tool call, bootstrap read, or completed trace. The actual cause of delay is UNKNOWN; these attempts are INCOMPLETE, not a failed or passing discovery test. No process remains. A successful new session with recorded exact host/version/mode, ordinary input, complete trace and exit status is still needed. Do not assert automatic support.

Independent participant `agent:independent-readoption-review` directly inspected BOOTSTRAP, the specification (some displayed output was truncated), original review, actual diffs and state, without writing files. On the then-current working tree it found the F1 clarification substantively addresses the original finding and no new product requirements were apparent in the acceptance diff; it identified F2 and stale operational records as blocking. Formal disposition: `BLOCKED`. The participant label is attribution, not authenticated identity. Its assessment predates the final records update and is not an approval of the resulting full artifact set.

## Record reconciliation verification
A separate invocation after issue, HANDOFF and HUMAN_CHECKPOINT writes ran `git diff --check`, `git status --short --branch`, `sed -n '1,38p' HANDOFF.md`, `tail -9 HUMAN_CHECKPOINT.md`, `tail -15 ISSUES/ISSUE-20261126T095743Z-aep-adoption.md` and `ps -axo pid,command | rg '[c]odex exec --ephemeral --sandbox read-only'`. Git diff check produced no errors; process search produced no matching live process. Selected actual output:
```
- CONFIRMED: human owner accepted the explicit product requirements, scope, constraints and acceptance criteria in [PROJECT_SPEC.md](PROJECT_SPEC.md). No accepted ADR or implementation milestone exists; unresolved architecture, major dependencies and public contract details require appropriate owner approval.
## Next Action
Run a fresh ordinary-request read-only Codex session to completion, preserve its host/version/mode and discovery trace as evidence, then submit that evidence and final records for independent re-review; do not start product implementation until adoption closes.
- The owner accepted the explicit requirements, scope, constraints and acceptance criteria. [PROJECT_SPEC.md](PROJECT_SPEC.md) now records `ACCEPTED`; earlier DRAFT statements are historical.
- Disposition: BLOCKED
```
The checkpoint excerpt is the beginning of a longer line. Earlier independent review was before this record reconciliation. No successful host conformance is implied by these reads.

A subsequent separate invocation `sed -n '1,15p' ISSUES/ISSUE-20261126T095743Z-aep-adoption.md && tail -9 ISSUES/ISSUE-20261126T095743Z-aep-adoption.md && tail -17 EVIDENCE/EVIDENCE-20261126T113550Z-adoption-remediation.md && git diff --check` exited 0 and printed the updated issue and evidence content. Excerpts:
```
- Status: BLOCKED
- Updated UTC: 2026-11-26T11:35:50Z
- Requirements: [PROJECT_SPEC.md](../PROJECT_SPEC.md), ACCEPTED; scope and decision boundaries there
- Disposition: BLOCKED
```
The later metadata change and this evidence append were not part of the independently reviewed target; final review remains pending with F2.
