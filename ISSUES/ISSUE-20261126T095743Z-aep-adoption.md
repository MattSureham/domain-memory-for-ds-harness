# ISSUE-20261126T095743Z-aep-adoption — AEP adoption and independent review

## Metadata
- Status: REVIEW
- Severity: MEDIUM
- Owner: agent:codex-adoption
- Authority: HUMAN (owner authorized this adoption and collision mapping, not product or architectural approval)
- Review: INDEPENDENT (durable repository state and protocol discovery)
- Created UTC: 2026-11-26T09:57:43Z
- Updated UTC: 2026-11-26T09:57:43Z
- Requirements: [PROJECT_SPEC.md](../PROJECT_SPEC.md), DRAFT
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
Required: YES. No independent review has been performed. A distinct fresh participant must inspect the actual specification, source, changed records, bridge and evidence and record an exact disposition in a new review round. Do not close this issue until required gates pass.

## Blocker and residual uncertainty
No product implementation is authorized. Fresh-session bridge conformance is unverified. Independent review remains pending; the issue stays in REVIEW, not CLOSED. Owner decisions on product requirements and architecture remain pending separately.

## Activity history
- 2026-11-26T09:57:43Z — agent:codex-adoption — NONE → REVIEW: owner-approved mapping and initialization; verification in linked evidence; independent review pending.
