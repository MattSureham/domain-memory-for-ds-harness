# ISSUE-20261126T141000Z-domain-estimation — Deterministic domain estimation

## Metadata
- Status: CLOSED; severity MEDIUM; owner agent:codex-implementation; authority AGENT for internal implementation within [REQ-DOM-001](../PROJECT_SPEC.md); review INDEPENDENT; created 2026-11-26T14:10:00Z. Architecture: [accepted ADR](../ADR/ADR-20261126T140800Z-approved-architecture.md). Milestone: NONE; pipeline NOT APPLICABLE.

## Problem and scope
No deterministic calculator exists for the accepted synthetic numerical oracle. Implement a small internal TypeScript calculation module, with explicit kW/kWh/hour units, validation, and incomplete outputs when required inputs are missing. Separate IT load, facility load, energy and design capacity. This is an internal module, not a frozen public API or completion of the domain package; no permission or graph interface is assumed.

## Verification and risks
Test the accepted synthetic oracle, missing inputs, invalid/non-finite values and design capacity separation. Independent review required for behavioral logic; no result may imply professional engineering design. Actual domain package, graph integration and live demonstration remain separate. No hidden assumptions or hardcoded actual PUE are permitted.

## Activity
2026-11-26T14:10:00Z — NONE → IMPLEMENTING; accepted specification and owner authorization permit isolated domain arithmetic.

## Verification — 2026-11-26T14:12Z
`/tmp/domain-memory-probe-20261126/node/bin/node --test tests/estimate.test.ts` (Node v24.22.3) exited 0: 5 tests passed, 0 failed. Checks cover synthetic oracle, explicit missing inputs, separate capacity factor, invalid numbers/overflow and unsupported unit fields. The internal result reports incomplete until the independently supplied capacity factor is known; no design capacity is inferred from PUE. No product integration, independent review, or clean-environment install is claimed.

## Independent review
REQUIRED; pending. A different participant must review scope, arithmetic, tests and residual assumptions before closure.

## Activity
2026-11-26T14:12Z — IMPLEMENTING → REVIEW; code and tests exist, acceptance of the broader domain package remains open.

2026-11-26T14:13Z — strict TypeScript check exited 0 using isolated TypeScript 5.9.3 / Node types 24; command and limitations in [evidence](../EVIDENCE/EVIDENCE-20261126T141200Z-owner-architecture-and-spike.md).

## Independent review — 2026-11-26T14:16:15Z
Reviewer agent:codex-domain-review, distinct instance, inspected SPEC, ADR, implementation and tests; reviewed target base `8976d26950b1b156fa56670f4ca157c67fb2bb87`, SHA-256 estimate.ts `d16afd2de322650f101de3ecc742e9c0efb055ed312b122d7c02208cd00116b8`, estimate.test.ts `81ebd5a600be1ebab091e4326d2f4fda6b381100ddc9cdc1822579ee5dbcb966`. Node 24 tests 5/5 and strict typecheck passed; no material findings. Does not cover clean install, full domain package or integration. Disposition: APPROVED. This narrow issue is CLOSED; product acceptance is not implied.
