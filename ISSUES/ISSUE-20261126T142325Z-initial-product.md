# ISSUE-20261126T142325Z-initial-product — Initial implementation

- Status: IMPLEMENTING; severity HIGH; authority HUMAN (accepted spec and [ADR](../ADR/ADR-20261126T140800Z-approved-architecture.md)); review INDEPENDENT; owner agent:codex-product-implementation; milestone NONE; pipeline NOT APPLICABLE.
- Related [evidence](../EVIDENCE/EVIDENCE-20261126T142325Z-initial-product.md); no completion or product acceptance claimed.

## Scope and state
Implement first runnable product under owner directions. Current partial implementation: SQLite core nodes, revision-conflict check, edge cycle prevention, bounded paginated keyword search/expansion, skill reads that withhold bodies and report incomplete until bounded dependency resolution is safe, pending correction submission with atomic relation, synthetic domain seed, programmatic Harness plugin and read-only HTTP preview. Domain calculator is independently reviewed separately. A trusted human approval channel, editable UI, export/import, history restore, authenticated actor, verified workspace isolation, full correction applicability and full acceptance remain absent. No paid model calls.

## Review and findings
Independent agent:core-security-review reviewed earlier working-tree versions, found and reproduced four material defects: incomplete skill reads falsely complete, overwritten history, silent pagination and active/type bypass. Implementor added fail-closed handling, before/after history, pagination and type checks; tests pass. Subsequent review identified a UI result-shape issue, withdrawn after actual current file showed `data.items`; pending candidate read status and target relation were corrected. A follow-up reviewed those candidate details only with disposition APPROVED, not full product. Review of newer dependency traversal remains pending. Do not close issue without full independent implementation and security review.

## Known blockers / risks
- Human authentication and workspace binding are unresolved; correction activation disabled. Single-user is not evidence of authorization. Agent writes rely on opt-in plugin configuration; isolation from unrelated agents/workspaces is NOT established.
- UI is deliberately read-only; no mutation or human approval endpoints. Browser interaction and cross-origin security unverified. Offset pagination can drift under concurrent edits.
- No interchange import/export, complete revision restore, complete graph semantics, tracing, domain package acceptance, clean checkout verification or real model-driven session. Skill applicability and contradictions still need comprehensive verification. Only pending corrections survive restart; correction reuse after human activation not demonstrated.
- Dependency and network behavior must be reviewed before release; paid model run requires explicit budget. No production safety claim.

## Activity
2026-11-26T14:16Z onward — owner authorized first product implementation; resumed prior uncommitted evidence and calculator; implemented bounded partial core/plugin/preview; verified and requested independent review, no release asserted.

## Latest review finding and containment
Independent agent:core-security-review demonstrated that pending correction bodies could escape through a `depends_on` relation marked complete, and that recursive CTE result limits did not bound traversal. Disposition CHANGES_REQUIRED. Implementor removed unverified dependency resolution and now withholds skill bodies with `complete:false`; scoped search rejects graphs above an explicit 2,000-node/5,000-edge limit. Tests cover inactive correction non-disclosure and graph-size guard. This is containment, not completion; re-review pending.

## Further independent review and containment — 2026-11-26T14:23Z onward
Agent:core-security-review found that initial skill dependency traversal leaked pending correction bodies as complete guidance, checked only one direction of contradictions, and had no actual traversal budget; disposition CHANGES_REQUIRED. Implementor removed that path, withheld all skill bodies with `complete:false`, and applied a scoped-graph count guard. Review then found missing 32 KiB enforcement on non-skill reads; implementor restored complete serialized response checks and rejected all direct correction guidance. Latest independent disposition: APPROVED only for this fail-closed and response-budget increment; 15 tests passed. Skill context, corrections, workspace isolation, review of the final overall product and all other omissions remain open. Scoped graph count/edge concurrency and boundary conditions remain unverified. Reviewer identity is attribution, not authentication.
