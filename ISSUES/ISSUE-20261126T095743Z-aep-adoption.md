# ISSUE-20261126T095743Z-aep-adoption — AEP adoption and independent review

## Metadata
- Status: BLOCKED
- Severity: MEDIUM
- Owner: agent:codex-adoption
- Authority: HUMAN (owner authorized this adoption and collision mapping, not product or architectural approval)
- Review: INDEPENDENT (durable repository state and protocol discovery)
- Created UTC: 2026-11-26T09:57:43Z
- Updated UTC: 2026-11-26T11:35:50Z
- Requirements: [PROJECT_SPEC.md](../PROJECT_SPEC.md), ACCEPTED; scope and decision boundaries there
- ADRs: NONE; Milestone: NONE
- Evidence: [adoption evidence](../EVIDENCE/EVIDENCE-20261126T095743Z-adoption.md)

## Problem and evidence
Initialize the reusable AEP package without overwriting the owner's draft or pre-existing records. The original directory was not a Git repository; nine non-spec files were byte-identical to the pinned source and each protocol directory held only its template. See evidence for commands, results and limitations.

## Expected behavior and authority
Pinned upstream `protocol/README.md` adoption and `BOOTSTRAP.md`; the human technical owner explicitly authorized reuse of identical files, the mapping of the existing PROJECT_SPEC, the three directories, and initialization on 2026-11-26. That authorization does not accept requirements, ADRs, architecture, or milestones. No individual acceptance time is asserted beyond the conversation date.

## Investigation and change
Reused identical source files; the local README is already the upstream adoption guide, not an application README, so no alias or navigation amendment was needed. Kept PROJECT_SPEC byte-for-byte. Initialized operational records and a Codex AGENTS.md discovery bridge; retained the supplied memoryd instructions in the bridge. No product functionality, product dependency, or Harness integration was added.

## Assumptions and unverified complexity
- CONFIRMED: specification is DRAFT and NOT ACCEPTED; no accepted ADR or authorized milestone exists.
- INFERRED: the identical README is a protocol guide, not a separate application README, based on byte comparison.
- UNKNOWN: actual fresh-session automatic bridge activation; it requires separately recorded conformance evidence.
- Added repository protocol records and bridge are persistent operational state required for resumability; failure modes include stale handoff and unverified host activation. Evidence and explicit staleness triggers cover inspection, not future activation. Independent review remains pending.

## Verification
See [evidence](../EVIDENCE/EVIDENCE-20261126T095743Z-adoption.md). Product tests and Harness integration are NOT RUN and outside scope. Pipeline state: NOT APPLICABLE.

## Self-review
Not a substitute for independent review. Author checked the manifest, pinned source comparisons, links and draft digest as recorded in evidence. Outcome: NOT_APPLICABLE for the independent gate.

## Independent review rounds
Historical initialization statement (superseded by the appended round): Required: YES. No independent review has been performed. A distinct fresh participant must inspect the actual specification, source, changed records, bridge and evidence and record an exact disposition in a new review round. Do not close this issue until required gates pass.


### 2026-11-26T10:30:34Z — agent:codex-independent-review-20261126
- Reviewed repository state / target: `8277657a4e77cfb8119942c5ae058febfb0f23b2`, main; initial tracked tree identical, unrelated untracked `.DS_Store` preserved.
- Independence: fresh reviewer instance; did not implement initialization. Identity attribution is not authentication.
- Scope and authority: current owner authorizes review, verification and records only; inspected BOOTSTRAP, complete DRAFT spec, ADR directory, absent executable contracts/tests, actual package, source archive, bridge and all adoption records. No product/architecture acceptance.
- Commands/procedures: Git tree/history/status/diff/remote checks, complete file reads, new fixed GitHub API archive fetch, byte comparisons and bridge-body comparison, SHA-256, non-example relative link scan, external memory skill read. Exact commands/results and limitations in [independent evidence](../EVIDENCE/EVIDENCE-20261126T103000Z-adoption-review.md).
- Specification compliance: draft remains byte-identical to target and recorded baseline; no accepted ADR/milestone, code, product dependency or unauthorized implementation. Historical pre-Git preservation and collision authorization cannot be independently authenticated; evidence does not contradict them.
- Correctness/regression: seven unchanged core files match pinned upstream; all ten roles mapped; 45 real relative links resolve; canonical bridge body matches. Manual project-state recovery succeeds. Automatic discovery remains unverified.
- Architecture/complexity: no product architecture exists to assess; external memory procedural dependency is underspecified (F1). The draft's exclusion of a product memoryd runtime dependency is not itself violated by this host instruction.
- Material findings / resolution conditions: F1 MEDIUM — AGENTS.md:14 external memory protocol has no repository-owned version/fallback/active-policy authority mapping; requires owner-approved boundary clarification and re-review. F2 MEDIUM — README:164/205 complete adoption requires recorded ordinary-task fresh host discovery; provide exact profile/input/trace and re-review. See evidence for full rationale and alternatives.
- Open material findings: 2.
- Limitations / residual risks: no pre-initialization independent original; no authenticated historical approval transcript; current request supplied protocol context and cannot prove auto activation; local memory tools do not establish portable availability. Fresh-host test and all product tests NOT RUN with reasons in evidence. No reviewed artifact repaired.
- Evidence: [independent evidence](../EVIDENCE/EVIDENCE-20261126T103000Z-adoption-review.md).
- Disposition: CHANGES_REQUIRED
- Prior-round resolution: FIRST ROUND; prior implementor narrative preserved as history, not adopted as this review's conclusion.

## Blocker and residual uncertainty (initialization snapshot; superseded below)
No product implementation is authorized. Fresh-session bridge conformance is unverified. Independent review remains pending; the issue stays in REVIEW, not CLOSED. Owner decisions on product requirements and architecture remain pending separately.

## Activity history
- 2026-11-26T09:57:43Z — agent:codex-adoption — NONE → REVIEW: owner-approved mapping and initialization; verification in linked evidence; independent review pending.

## Current blocker after independent review
- Blocked from: REVIEW; review returned CHANGES_REQUIRED; required resolution is outside this review-only authorization.
- Blocker: F1 and F2 remain open; this review cannot amend host instructions or certify an unrun host profile.
- Unblock owner: human:technical-owner for bounded remediation authority and any authority-boundary decision; then a separately authorized implementor/verifier.
- Unblock condition: owner records authorized bounded resolution scope; after correction/verification, append a new independent round resolving both findings before closure. No product work is implied.
- Pipeline state: NOT APPLICABLE.

## Review activity
- 2026-11-26T10:30:34Z — agent:codex-independent-review-20261126 — REVIEW → BLOCKED: independent CHANGES_REQUIRED, 2 material findings; review records only; no fix authority. Historical “review pending” paragraphs above describe the earlier state.

## Remediation update — 2026-11-26T11:35:50Z — agent:codex-resume
The human technical owner explicitly authorized bounded repair of the recorded adoption findings and accepted the specification's explicit requirements, scope, constraints and acceptance criteria; architecture, major dependencies and exact public contracts remain subject to approval. Acceptance is persisted in [PROJECT_SPEC.md](../PROJECT_SPEC.md). Earlier draft and no-fix-authority statements above are historical.

F1: appended host-provided adapter scope, policy provenance, repository authority boundary and unavailable-tool handling to AGENTS.md while preserving the original memory instruction. Candidate resolution, not yet independently approved. F2: a fresh read-only Codex CLI ordinary-request conformance run was attempted; see [remediation evidence](../EVIDENCE/EVIDENCE-20261126T113550Z-adoption-remediation.md). An incomplete or interrupted run is not activation evidence. This issue remains BLOCKED from REVIEW pending successful F2 evidence and independent re-review; do not start product implementation before adoption closure as instructed by the owner. No product ADR is accepted; milestone pipeline remains NOT APPLICABLE.

### 2026-11-26T11:35:50Z onward — agent:independent-readoption-review
- Reviewed target: working tree based on `ff6cb69`, uncommitted AGENTS.md and PROJECT_SPEC.md remediation, before final record synchronization.
- Scope/procedure: directly read BOOTSTRAP, specification (output partially truncated), prior review and actual diffs, status, README discovery requirements; `git diff --check`.
- Findings: F1 clarification addresses the originally identified scope/authority/fallback gap; no new product requirement apparent in acceptance diff. F2 remains open without fresh host success trace. At review time operational records were stale and required synchronization and post-write evidence.
- Limitations: partial specification output; this review did not inspect the subsequently updated record set or constitute a fresh-host test; identity label is not authenticated.
- Open material findings: F2 and record reconciliation at review time.
- Evidence: [remediation evidence](../EVIDENCE/EVIDENCE-20261126T113550Z-adoption-remediation.md).
- Disposition: BLOCKED
- Prior-round resolution: F1 content addressed provisionally; F2 remains unresolved. Re-review the final records and any successful F2 trace before closure.

### 2026-11-26T11:35:50Z onward — agent:independent-readoption-review — follow-up
- Target: `ff6cb69` plus then-current uncommitted worktree; reviewed issue, HANDOFF, HUMAN_CHECKPOINT, remediation evidence and `git diff --check` (exit 0).
- Findings: F1 content addressed; specification acceptance and current state synchronized with prior text retained as history. F2 remains unresolved; no host trace or bootstrap-read evidence. Review identified absence of recorded post-write content reads and stale issue metadata; both were addressed subsequently by the implementor and are not independently re-reviewed in this round.
- Limitations: no fresh-session test; reviewer label is not identity authentication. Target predated the subsequent evidence append and metadata update.
- Disposition: BLOCKED
- Prior-round resolution: record state synchronized; F2 still blocks closure.
