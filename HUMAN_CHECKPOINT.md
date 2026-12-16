# Human Checkpoint

This is a coordination summary, not a source of product or architectural authority. See [BOOTSTRAP.md](BOOTSTRAP.md).

## Checkpoint metadata
- Generated UTC: 2026-11-26T09:57:43Z; prepared by agent:codex-adoption.
- Period: initial adoption; prior checkpoint: NONE.
- Specification: [PROJECT_SPEC.md](PROJECT_SPEC.md), DRAFT, NOT ACCEPTED.
- Implementation/reference state: no product implementation; [adoption evidence](EVIDENCE/EVIDENCE-20261126T095743Z-adoption.md) records source commit and file digest.

## System mental model
CONFIRMED: this is a proposed domain-memory project, not an implemented system. The draft describes a shared editable graph and possible DeepSeek Harness demonstration; these are proposed requirements, not accepted capabilities. No product architecture or implementation milestone has been approved. AEP is adopted for project governance at the pinned source commit, with independent review pending.

## Material changes
The owner approved mapping the existing spec and identical protocol files, and mapping the three protocol directories for adoption only. The project now has operational records and an AGENTS.md discovery bridge. See [issue](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md) and [evidence](EVIDENCE/EVIDENCE-20261126T095743Z-adoption.md).

## Architecture decisions
No accepted or proposed project ADRs exist. Candidate architecture and product behavior in the draft are not approved decisions.

## Complexity and architecture drift
The protocol records and discovery bridge add durable operational state; stale records and unverified host activation remain risks. Independent drift review: NOT PERFORMED; classification: UNKNOWN; no product implementation exists to assess.

## Confidence and verification
Source comparisons, spec digest, links and known limitations are recorded in the evidence. Independent review and fresh-session automatic activation conformance: NOT PERFORMED. Product tests and Harness integration: NOT RUN; no claims of product behavior or compatibility are made.

## Human attention required
- Product requirements remain DRAFT and NOT ACCEPTED; only the human technical owner may decide whether and when to accept them in PROJECT_SPEC.md.
- Architecture, supported Harness revision, persistence and trust boundaries, domain sources, and any live-call budget remain undecided; do not treat proposed candidates as approvals.
- The adoption mapping was explicitly authorized by the owner on 2026-11-26; this is not product or architecture acceptance.

## No human attention required
Independent adoption review can be performed by a distinct participant without expanding scope.

## Next checkpoint trigger
Owner decision on the specification or a material review finding; no deadline asserted.

## Independent review update — 2026-11-26T10:30:34Z
Prepared by agent:codex-independent-review-20261126; supersedes earlier pending-review confidence statements as current coordination state, preserving their history.
- Formal disposition: CHANGES_REQUIRED; two open material findings in [review](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md), supported by [independent evidence](EVIDENCE/EVIDENCE-20261126T103000Z-adoption-review.md).
- Verified independently: complete core mapping, pinned-source consistency, canonical bridge body, target/worktree spec digest and manual recovery. Pre-Git preservation/approval cannot be independently authenticated; no contradictory evidence found.
- Human attention: record a bounded resolution mandate for F1 (external memory adapter scope, provenance, fallback and active-policy authority) and F2 (fresh ordinary-request host conformance evidence). This is a request for remediation scope; no proposed specification change or architectural decision is adopted by this review. Authority-altering choices require the normal proposal/approval process before adoption.
- Until then adoption issue is BLOCKED from REVIEW. No automatic-activation support claimed; manual PROMPTS fallback remains available. Product draft remains unaccepted, no ADR/milestone accepted and no product work authorized.
- No human attention required for the already completed static review checks. No background tasks remain. Next checkpoint: owner scope decision or new verification/review evidence.

## Owner approval and remediation update — 2026-11-26T11:35:50Z onward
- The owner accepted the explicit requirements, scope, constraints and acceptance criteria. [PROJECT_SPEC.md](PROJECT_SPEC.md) now records `ACCEPTED`; earlier DRAFT statements are historical. The owner did not approve unresolved architecture, major dependencies or exact public contracts. The authorized milestone list remains empty.
- Adoption repair was authorized. AGENTS.md now clarifies memoryd's host scope and repository authority. Independent review provisionally found F1 addressed, but returned `BLOCKED` because the fresh ordinary-session trace was absent and records were stale at its review point. [Issue](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md); [evidence](EVIDENCE/EVIDENCE-20261126T113550Z-adoption-remediation.md).
- Fresh Codex CLI attempts did not complete; do not claim automatic discovery or completed adoption. Product implementation is deferred by the owner's sequencing until adoption closure. Proposed architecture decisions and live model budget remain for a later evidence-backed owner decision.

## Adoption closure — 2026-11-26T12:02:00Z
Independent review approved adoption with zero material findings, including F1 and F2 for the recorded VS Code profile; see [issue](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md). Other host profiles remain unverified. Product architecture and precise contracts remain undecided.

## Technical discovery — 2026-11-26T12:05:00Z
Initial [evidence](EVIDENCE/EVIDENCE-20261126T120500Z-harness-discovery.md) identifies a candidate host revision, but source acquisition and offline registration probe remain incomplete and local Node/pnpm do not meet its declared requirements. [Proposed architecture ADR](ADR/ADR-20261126T120500Z-product-architecture.md) presents core, persistence and trust boundaries for comparison; it is not ready for acceptance without the missing probes and precise contracts. [Issue](ISSUES/ISSUE-20261126T120500Z-technical-discovery.md) contains proposed delivery increments. Owner decisions on architecture, exact public contracts and live budget will be required when proposals are evidence-backed; no reapproval of already accepted requirements is requested.

## Owner independence decision — 2026-11-26T13:33:25Z
The owner expressly excludes memoryd from product runtime, development tooling, validation and project-state recovery and prohibits reimplementing it. The accepted specification records this; the repository bridge now contains only the original AEP discovery text. Independent review approved the bridge and specification change after a correction; [evidence](EVIDENCE/EVIDENCE-20261126T133325Z-repository-independence.md). Historical records remain intact. The external `/Users/matthew/.codex/AGENTS.md` still contains an instruction that the host may inject; it was not modified. The owner has directed this project not to depend on it; future host behavior is unverified.

Pinned Harness documentation describes tool registration/disposal and scoped prompt mechanisms, but no execution was performed; obtaining the archive timed out and local runtime versions do not meet upstream requirements. The proposed [architecture ADR](ADR/ADR-20261126T120500Z-product-architecture.md) remains unapproved; source, compatibility and trust-boundary evidence are still needed before durable decisions and implementation.

## Consolidated architecture decision queue — 2026-11-26T13:49Z
[Published runtime evidence](EVIDENCE/EVIDENCE-20261126T134930Z-published-harness-probe.md) supports an initial `0.2.2-rc.5` candidate; no formal stable release was found. [Proposed ADR](ADR/ADR-20261126T120500Z-product-architecture.md) bundles decisions on host/package, SQLite and portable export, bounded retrieval, human/model trust boundary and browser transport. [Issue](ISSUES/ISSUE-20261126T120500Z-technical-discovery.md) contains proposed contract wording and delivery phases. Owner approval is needed for durable architecture and precise contracts, but the current proposal has unresolved exact schema, capability mechanism and same-host isolation; do not treat it as accepted. Real model calls still require approved provider and run budget.

- Trust finding: tested profile is `danger-full-access`; installed macOS sandbox documentation describes read-permissive/write-restricted behavior. A bearer token in a model-readable file is not sufficient to authenticate human approval. The proposed host-owned approval channel requires verification before adoption.

## Owner-approved architecture — 2026-11-26T14:13Z
Owner's explicit selections are persisted in [accepted ADR](ADR/ADR-20261126T140800Z-approved-architecture.md) and PROJECT_SPEC; older decision queue entries remain historical where superseded. Full security requirements remain binding. Independent architecture review is still required. The [discovery issue](ISSUES/ISSUE-20261126T120500Z-technical-discovery.md) groups outstanding workspace mapping, human approval and exact public-contract proposals; none is approved. No paid model run has been authorized. The isolated internal [domain calculator](ISSUES/ISSUE-20261126T141000Z-domain-estimation.md) passed five tests and awaits independent review.

## Initial product implementation — 2026-11-26T14:23Z onward
Owner reconfirmed accepted architecture, RC release, implementation authority and fail-closed human approval. [Architecture](ADR/ADR-20261126T140800Z-approved-architecture.md) and internal calculator received independent APPROVED reviews within their stated scopes. Product implementation remains incomplete: SQLite persistence, node/edge mutations, search pagination, pending feedback, limited domain seed, real Harness programmatic search and read-only HTTP preview exist; skills are deliberately withheld/incomplete after a reviewer reproduced inactive-correction leakage. Independent product review remains open. Trustworthy human approval, editable UI, actual correction activation/reuse, import/export and complete acceptance remain absent; no paid model call or production security claim. [Issue](ISSUES/ISSUE-20261126T142325Z-initial-product.md), [evidence](EVIDENCE/EVIDENCE-20261126T142325Z-initial-product.md).

## Ontology Architecture Discovery & Design · 2026-12-11T07:03:54Z

- **Current decision state** The assessment is `PROPOSED`. Independent design review returned `APPROVED` in Round 2. No implementation scope, product-contract change, dependency, or security boundary has been approved. The earlier Prototype waiver and authority boundaries are explained in the issue. [Assessment](ADR/ADR-20261211T065757Z-ontology-layer.md) · [Issue and proposed scope wording](ISSUES/ISSUE-20261211T065757Z-ontology-discovery.md).
- **Owner decision queue** Decide the smallest governed pilot, the protection required against Agent modification, which historical/ordinary content may stay untyped, how weakening constraints and cross-version promotion are approved, and which domain unit/precision/acceptance thresholds to measure. Recommendations and rationale are in §10 of the assessment.
- **Confidence** Existing Core observations are reproducible. Serial baseline passed 36/36 and two default runs each had a node page timeout. Runtime Ontology, host permissions, real migration and scale remain unverified. [Baseline evidence](EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md).
- **Next checkpoint trigger** Owner responds to the architecture and proposed product terms, with explicit scope for any later phase.

## Ontology 领域校验第一轮 · 2026-12-16

用户已明确授权本轮在可信本地单用户模式下实现、验证并推送独立 feature 分支。范围以 [PROJECT_SPEC](PROJECT_SPEC.md#ontology-领域校验第一轮--2026-12-16) 的本轮条款为准。接受的是产品支持入口的校验与原子性保证。原架构评估仍为 `PROPOSED`，关于强权限、签名发布和推理演化的其他决策继续保留。未授权合并 main、改写业务数据库、修改 Desktop 配置或调用付费模型。
