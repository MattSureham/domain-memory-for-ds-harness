# ISSUE-20261126T133325Z-repository-independence

- Status: CLOSED; severity MEDIUM; authority HUMAN; review INDEPENDENT; owner agent:codex-memory-boundary; created 2026-11-26T13:33:25Z.
- Requirement: owner decision captured in [PROJECT_SPEC.md](../PROJECT_SPEC.md). Related [evidence](../EVIDENCE/EVIDENCE-20261126T133325Z-repository-independence.md); ADR NONE; milestone NONE; pipeline NOT APPLICABLE.

## Problem and change
Host-specific adapter instructions imposed a memoryd procedural dependency, contrary to the owner's current explicit decision. Removed the entire local adapter block while preserving the AEP bridge; amended the accepted specification to exclude memoryd as a product, development, verification or recovery dependency, retaining the preexisting exclusion of reimplementation. Historical issue and evidence preserved. No work on memoryd itself.

## Verification and residual uncertainty
Post-write bridge and specification content, search, diff check and host instruction scan are documented in linked evidence. The external user-level `/Users/matthew/.codex/AGENTS.md` remains unchanged and may be injected by the host in future sessions; the current owner's direct project instruction disallows depending on it. Whether a future host loads it is UNKNOWN. AEP automatic discovery has not been retested after the bridge edit; prior evidence applies to its recorded host/profile and previous file state.

## Independent review
Participant agent:review-bridge-removal, separate instance, reviewed AGENTS and specification changes on working tree based on `6485cef`, original bridge, repository scan and `git diff --check`; no files modified by reviewer. First specification round: CHANGES_REQUIRED, prior reimplementation exclusion missing; implementor restored it. Follow-up: no open material findings; disposition `APPROVED`. Scope excludes subsequent administrative records and any new host activation test; reviewer label does not authenticate identity. [Evidence](../EVIDENCE/EVIDENCE-20261126T133325Z-repository-independence.md).

## Activity
2026-11-26T13:33:25Z onward — NONE → INVESTIGATING → IMPLEMENTING → VERIFYING → REVIEW → CLOSED; owner approved change, checks and independent review recorded. Unrelated uncommitted records were retained. No product implementation or architectural approval implied.
