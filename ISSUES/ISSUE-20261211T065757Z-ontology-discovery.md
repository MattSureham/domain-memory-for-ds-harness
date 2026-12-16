# ISSUE-20261211T065757Z-ontology-discovery — Ontology Architecture Discovery & Design

## Metadata

- **ID** `ISSUE-20261211T065757Z-ontology-discovery`
- **Title** Assess a versioned Ontology Layer
- **Status** `BLOCKED` from `REVIEW` (owner decision after completed design review)
- **Severity** HIGH
- **Owner** `agent:codex-ontology-discovery`
- **Authority** HUMAN
- **Review** INDEPENDENT
- **Created UTC** 2026-12-11T06:57:57Z
- **Updated UTC** 2026-12-11T07:03:54Z
- **Requirements** [PROJECT_SPEC functional contracts](../PROJECT_SPEC.md#functional-requirements) and current human instruction for Ontology discovery and design only
- **ADRs** [Accepted foundation](../ADR/ADR-20261126T140800Z-approved-architecture.md) · [Proposed design and assessment](../ADR/ADR-20261211T065757Z-ontology-layer.md)
- **Evidence** [Current baseline and observations](../EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md)
- **Milestone** NONE

## Problem

The Core has basic graph semantics but no reusable, versioned domain types, enforceable structured properties, inference or independent schema authority. Adding mandatory constraints across multiple write routes and deployment modes crosses persistence, contract and trust boundaries.

## Evidence or reproduction

- Baseline Core accepts free-text claims regardless of units and permits some structurally valid edges to semantically incompatible endpoints. See exact in-memory probe and command results in [Evidence](../EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md).
- **HIGH, precedence/scope distinction.** The current owner instruction applies AEP to Ontology work. [AGENTS](../AGENTS.md), [SPEC's initial Prototype decision](../PROJECT_SPEC.md#首次-prototype-的人类技术负责人决定) and earlier [verification](../VERIFICATION.md) suspend mandatory gates for the delivered Prototype. Apply the newer explicit instruction to this task, keep the historical Prototype waiver intact, and record the boundary here. This does not approve implementing the Ontology or adjudicate retrospective acceptance of previous work.
- **HIGH, approval and enforcement.** The original [feedback/mutation requirements](../PROJECT_SPEC.md#req-fbk-001--durable-feedback-and-controlled-learning) require human authorization, while the scoped Prototype override and current [Agent edit tools](../src/multi-plugin.mjs#L17-L24) allow changing instance correction status. Preserve that scoped exception for existing instance behavior. A separate, verified protected authority is a prerequisite of enforceable Ontology binding; publication cannot inherit the exception. Owner to select the deployment boundary.
- **MEDIUM, product scope.** [SPEC out of scope](../PROJECT_SPEC.md#out-of-scope) excludes a general-purpose reasoner and automatic semantic hierarchy evolution. A limited deterministic domain validator with explicit review and release is compatible in intent, but proposed public behavior still needs exact owner ratification. Existing requirements and accepted ADR are unchanged.
- **MEDIUM, stale historical snapshot.** Earlier [initial evidence](../EVIDENCE/EVIDENCE-20261126T142325Z-initial-product.md) and HANDOFF described read-only Studio and broader Skill withholding. Current [HTTP routes](../src/server.ts#L39-L60), [Core read](../src/core.ts#L155-L190), and [current verification](../VERIFICATION.md#document-graph-and-node-pages--2026-12-10) show later capabilities. Preserve history, qualify the baseline, and leave credible unresolved identity and verification gaps open.
- **MEDIUM, regression baseline.** 35/36 tests on both default runs. The same node page test passed in isolation and 36/36 passed in serial. The timing cause remains unverified and any remediation needs separate authority. No result was overwritten.

## Expected behavior · proposed specification wording for owner decision

The following is a proposal, not an amendment to `PROJECT_SPEC.md`.

1. The product MUST allow a Pool to bind an explicitly authorized immutable released Ontology version by ID, version and digest. A Pool without an Ontology MUST retain legacy semantics. A failure to resolve a managed binding MUST NOT be treated as a legacy Pool.
2. All supported write routes into a managed Pool MUST require authorized capabilities and validate the proposed resulting graph and bound version in the same revision-aware commit. Structural violations, incomplete validation, stale graph or binding state, and unauthorized operations MUST leave the graph and active binding unchanged. Free-text knowledge and observations remain readable according to their existing policies, with clear coverage limits. Ontology conformance MUST NOT imply factual correctness or credible evidence.
3. Ontology-assisted retrieval MUST operate inside authorized Pool scope, distinguish asserted and derived facts, preserve versioned evidence and rule references, and explicitly report results that are incomplete or contradictory. Only the accepted bounded rule subset MAY be evaluated. Matched Semantic, Relation and Inference Corrections MAY propose definition changes but MUST NOT activate them.
4. Publishing, activating, weakening, unbinding and rolling back constraints MUST require authorization protected from Agent mutation capabilities. Candidate editing, evidence prose, promotion, ordinary Studio bearer credentials or Session Binding MUST NOT provide that authority. Release MUST use independently reviewed evidence and an explicit approval over the exact candidate. Per-pool migration and recovery MUST preserve audit history and fail closed on stale activation or protected-state mismatch.
5. Studio SHOULD support viewing types, relations, revisions, changes and authorized impact, and proposing changes via stable YAML/JSON input and generated Markdown. Studio read/write affordances MUST reflect authenticated capability and disclose coverage and conflict state. Shared definitions MUST NOT expose otherwise private instances or evidence.

## Assumptions and decision

- **CONFIRMED** SQLite, host-independent TS, narrow bounded retrieval and native adapter are accepted directions. Current app is trusted local single-user. The user instructed the agent to stop after report submission.
- **INFERRED** A staged additive design can use the existing graph transactions and bring the Registry and Studio forward without an external graph store.
- **UNKNOWN** Actual production-grade writer isolation and pool identity on the target host, canonical precision and data coverage, acceptance thresholds and severity of historical data mismatches.
- **Recommendation** See the [PROPOSED ADR](../ADR/ADR-20261211T065757Z-ontology-layer.md). It owns the architecture, alternatives, dependencies and test gates.

## Change

- **Files/components** Design assessment, evidence, issue, handoff and human checkpoint.
- **Behavior changed** None. Documentation-only.
- **Out of scope** Implementation, DB migration, changes to accepted requirements and ADRs, deployment, paid calls.
- **Rollback or recovery** No runtime work to roll back. Owner may reject or supersede the proposal by normal AEP disposition.

## Unverified complexity

| Cost | Justification | Coverage | Residual issue |
|---|---|---|---|
| Versioned policy state, data schema, permission gate, rule evaluation | Executable domain semantics and controlled evolution across isolated pools | [Stage gates and complexity](../ADR/ADR-20261211T065757Z-ontology-layer.md#9-分阶段计划与验收尚未获授权) | Target environment protection, real migration budgets, conflict/claim fixtures. Keep tied to this issue until an authorized implementation issue assumes them. |

## Verification

| UTC time | Participant | Procedure | Result | Evidence | Limitations |
|---|---|---|---|---|---|
| 2026-12-11 | agent:codex-ontology-discovery | Inspect baseline, run in-memory probe and existing tests with Node 24.22.3 | Probe exit 0, serial 36/36, default suite twice 35/36 | [Recorded commands and output](../EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md) | DOM simulation, no actual permission or implementation demonstration. |

## Pipeline state

NOT APPLICABLE.

## Self-review

NOT_APPLICABLE. Independent architecture review applies.

## Independent review rounds

- **Required** YES. Full rounds are append-only in the [owning ADR](../ADR/ADR-20261211T065757Z-ontology-layer.md#independent-review-rounds). Round 1 `CHANGES_REQUIRED`, Round 2 `APPROVED` with all material design findings resolved. They address design quality, not product acceptance.

## Blocker and residual uncertainty

- **Blocked from** `REVIEW`
- **Blocker** No implementation authorized. A design review cannot unblock implementation automatically.
- **Unblock owner** `human:technical-owner`
- **Unblock condition** Explicit scope/contract decisions and documented authority for the next phase.
- The baseline timing issue, trust boundary, live data migration, performance, and supported browser evidence remain open and are explicitly tracked in the reviewed proposal and baseline record.

## Activity history

| UTC time | Participant | From | To | Action and rationale |
|---|---|---|---|---|
| 2026-12-11T06:57:57Z | agent:codex-ontology-discovery | NONE | OPEN | Owner authorized architecture research and design. |
| 2026-12-11 | agent:codex-ontology-discovery | OPEN | INVESTIGATING | Reconciled historical AEP artifacts with current baseline. |
| 2026-12-11 | agent:codex-ontology-discovery | INVESTIGATING | REVIEW | Prepared proposal and reproducible evidence for independent review. |
| 2026-12-11T07:03:54Z | agent:codex-ontology-discovery | REVIEW | BLOCKED | Independent design review complete, owner decision and further authorization pending. |

## Closure checklist

- [x] Expected behavior and proposed terms are linked.
- [x] Reproducible baseline evidence is preserved, including failures.
- [x] Independent design dispositions recorded.
- [ ] Owner decision and next-phase authority recorded.
- [ ] Complexity and residual risks are verified or accepted by Owner.
- [ ] No closure asserted while awaiting authority.
