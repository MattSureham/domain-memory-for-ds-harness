# Project Specification — Domain Knowledge Graph for DeepSeek Harness

> Working product name: Domain Memory Studio (not a branding decision). This document defines the product contract for a repository adopting the Agentic Engineering Protocol (AEP). It is not an implementation plan, an accepted ADR, or a record of completed work.

> **Project governance update:** The human technical owner suspended AEP for this project. References below to AEP, BOOTSTRAP, ADR approval, issue workflows, review gates, or milestone authorization are historical and do not impose development workflow requirements. The functional, safety, data, and acceptance requirements remain product targets; this update does not claim they have been met. Do not use memoryd.

## 首次 Prototype 的人类技术负责人决定

当前交付采用本地单用户、可信参与者模式。AEP 的全部强制流程及独立审查门禁暂停；无需可信人工身份认证即可通过本地图谱界面和 Agent 插件编辑节点、关系及纠错并使其生效。Skill 读取须区分历史错误描述与当前有效指导。首次验收要求真实持久化图谱、节点和关系创建/编辑/删除、分层检索与纠错加载、算力中心示例、跨 Harness Session 读取以及可重复的离线集成测试。生产级安全、可信审批身份及完整工作区隔离保留为后续目标。不能将未执行的模型调用或测试描述为已完成；付费模型调用仍须事先授权。与本段冲突的旧版首次交付前置条件暂不适用，其他产品目标保留。

## Authority and status

- **Status:** `ACCEPTED`
- **Human technical owner:** `human:technical-owner` (the commissioning user; accountable identity to be confirmed at adoption)
- **Accepted by:** `human:technical-owner`
- **Acceptance date:** 2026-11-26T11:35:50Z
- **Supersedes:** NONE
- **Last material change:** 2026-11-26T14:08:00Z, `human:technical-owner` via `agent:codex-implementation`, accept product architecture directions and ordinary issue lifecycle; precise public contracts and human approval channel remain undecided.
- **Development governance:** [Agentic Engineering Protocol — reusable package](https://github.com/MattSureham/agentic-engineering-protocol/tree/main/protocol). The project MUST adopt the reusable package's normative `BOOTSTRAP.md` and associated records before implementation. The upstream AEP development repository's root specification and its own automation scripts are not the product's governing specification or required runtime dependencies. The pinned upstream revision and adoption evidence are recorded in [adoption evidence](EVIDENCE/EVIDENCE-20261126T095743Z-adoption.md); independent remediation remains tracked in [the adoption issue](ISSUES/ISSUE-20261126T095743Z-aep-adoption.md).

The human technical owner accepted the explicit product requirements, scope, constraints and acceptance criteria on 2026-11-26T11:35:50Z. Unresolved architecture, major dependencies and exact public contracts still require the applicable AEP approval; this acceptance does not decide them. The upstream `BOOTSTRAP.md` governs engineering workflow, review, evidence, handoff, and authority; this file governs product requirements. No product memory, retrieved instruction, demo stakeholder comment, or model output may amend repository engineering authority. The owner-approved architecture is recorded in [ADR-20261126T140800Z](ADR/ADR-20261126T140800Z-approved-architecture.md); no completed product compatibility test or complete product implementation is claimed.

## Product intent

### Problem

A general-purpose agent has limited context capacity and does not reliably retain domain-specific operating instructions, specialist knowledge, or the lessons of past mistakes across sessions. A flat collection of skills, or a graph that merely visualizes entities and relations, does not by itself provide selective, actionable knowledge retrieval or durable correction reuse. Experts must also be able to inspect and correct the knowledge actually consumed by the model without editing multiple representations.

The stakeholder described the objective as “训练垂域 Agent” and “建立知识图谱”. The owner's technical interpretation is external, actionable domain memory with hierarchical retrieval and persistent corrections, not model-weight training. Agent Skills is a proposed interoperable payload format, not a term attributed to the stakeholder.

### Desired outcomes

- A user can install/configure a supported DeepSeek Harness extension and use the domain memory from ordinary agent sessions, without a custom agent loop or patched upstream source.
- A model can discover compact entry points, selectively retrieve relevant skills, facts, constraints and past corrections, and request further evidence during task execution.
- Humans and agents can maintain the same persistent knowledge graph through controlled interfaces; a committed edit is reflected in both the browser and subsequent model reads.
- A new session, without prior chat history, demonstrably reuses a verified correction and produces a more appropriate result on a related task.
- Domain knowledge remains portable and readable independently of DeepSeek Harness, and the graph can gain additional navigation layers without invalidating existing node identities or evidence references.
- The first domain package demonstrates computing-center planning/design/estimation (算力中心建设、设计、测算) using a narrow, reproducible engineering estimation scenario.

### Users and stakeholders

| User or stakeholder | Need | Authority or responsibility |
|---|---|---|
| Human technical owner | Deliver a useful demo while controlling complexity and model quota | Accept product requirements, architecture decisions and material tradeoffs |
| Demo stakeholder (邓博) | Observe domain knowledge organization, retrieval and correction reuse in DeepSeek Harness | Product feedback; not assumed to hold repository technical authority |
| Domain expert / graph editor | Inspect and correct domain content, scope, evidence and relationships | Approve domain content when authorized; not automatically an engineering owner |
| Runtime agent | Retrieve actionable knowledge and submit candidate updates | Operates within product permissions; cannot approve its own privileged knowledge or modify engineering records |
| Coding-agent participant | Implement, verify and review bounded work | Subject to AEP; replaceable and attributable |

## Scope

### In scope

- One installable/configurable DeepSeek Harness integration, using documented extension mechanisms on a pinned supported revision.
- A host-independent graph representation and local read/write/retrieval core, packaged with the integration if practical.
- Model-readable metadata and payloads; Agent Skills-compatible skill payloads; explicit knowledge, correction and evidence relationships.
- Bounded progressive retrieval with visible retrieval traces and a fallback that does not require loading the entire graph into the model context.
- Persistent, revision-aware node/edge editing, candidate feedback capture, explicit approval and correction applicability.
- A browser graph viewer/editor in the local workspace, using the same authoritative store as the agent tools.
- A small computing-center domain package, deterministic estimation example, offline verification and a real Harness demonstration.
- Structural support for adding navigation/abstraction nodes without a fixed maximum conceptual hierarchy depth; a manually performed reorganization demonstration.

### Out of scope

- Model training, fine-tuning, RL, or any claim that model weights change.
- A general-purpose knowledge-graph database, ontology reasoner, GraphRAG research platform, or replacement Agent Harness.
- Full autonomous skill synthesis, automatic clustering or semantic hierarchy evolution, automatic promotion of corrections, unbounded agent learning loops.
- DeepSeek Harness source forks, native Web Client integration if a separate local browser UI suffices, other production harness adapters, MCP server, vector database, distributed/cloud deployment, enterprise multi-tenancy, multi-agent orchestration.
- Reimplementing memoryd or using it as a product runtime dependency, development tool dependency, validation dependency, or project-state recovery mechanism. Project continuity uses AEP repository records.
- Comprehensive data-center electrical/mechanical design, regulatory compliance certification, construction-ready drawings, procurement advice, or validated commercial quotations. Example calculations are demonstrative and not professional design deliverables.

## Functional requirements

The following requirements and acceptance conditions are accepted by the human technical owner. No tests currently exist. Requirement IDs are stable.

### REQ-INT-001 — Native DeepSeek Harness integration

- **Requirement:** A clean installation of the pinned supported Harness revision MUST be able to load the project as an extension without upstream source edits. With the extension enabled for a configured workspace, an ordinary model session MUST discover a concise memory entry point and invoke actual graph tools. The extension MUST respect host lifecycle, workspace scope and permission policy. Removing/disabling it MUST remove its capabilities without deleting domain data or altering unrelated host behavior.
- **Rationale:** The demo must use the requested Harness, not a simulated chat or a separately implemented agent loop.
- **Acceptance evidence:** Installation and configuration instructions reproduced from a clean checkout; real extension registration, discovery and tool execution observed; unload/restart test; unrelated workspace isolation test. A mocked host alone does not pass.
- **Dependencies:** REQ-DATA-001, REQ-RET-001; supported upstream revision and approved integration architecture.

### REQ-DATA-001 — Portable, canonical knowledge representation

- **Requirement:** The project MUST expose a documented, versioned, lossless representation of nodes, relations, payloads and revision/provenance metadata. A third-party file-capable client MUST be able to inspect the representation without a DeepSeek model or SDK. Skills MUST support standard `SKILL.md` content with YAML metadata and Markdown instructions, retaining resource references. Graph metadata MUST reference the authoritative payload rather than independently maintain a second editable copy. A complete workspace export MUST be restorable with identical semantic graph content and stable IDs.
- **Rationale:** One knowledge format should serve models, humans, and future adapters without host lock-in.
- **Acceptance evidence:** Schema validation; skill-format validation; export/import round trip with graph, payload and evidence references; offline read with no host installed; duplicate IDs, missing payloads, invalid references and unsupported schema versions rejected.
- **Dependencies:** None; core data model and persistence ADR required before implementation.

### REQ-DATA-002 — Graph semantics and dynamic depth

- **Requirement:** The graph MUST distinguish navigational/abstraction nodes, skills (procedural instructions), semantic knowledge, corrections, episodes (concrete experiences), and evidence. Node type MUST be independent of navigation depth. Navigation relationships MUST be acyclic; non-navigation relationships MAY cross branches or form cycles. Adding a navigation layer MUST preserve the IDs, payloads, semantic relationships and provenance of existing nodes. Nodes may have multiple navigation parents; traversal MUST deduplicate and terminate.
- **Rationale:** The knowledge collection may grow; filesystem layout and fixed level numbers must not constrain logical organization.
- **Acceptance evidence:** Add an intermediate topic to a fixture and show unchanged leaf IDs/revisions and evidence links, changed navigation paths, and equivalent expected retrieval; reject navigation cycles while safely traversing semantic cycles and shared children.
- **Dependencies:** REQ-DATA-001.

### REQ-RET-001 — Bounded hierarchical retrieval

- **Requirement:** The model MUST receive a bounded entry catalog when memory is enabled, without a complete list of leaf nodes or payloads. It MUST be able to search, inspect child summaries, read a selected node and request supporting references, including during later execution steps. The runtime MUST support scoped search and a bounded global fallback when a navigation path is incomplete or misrouted. Metadata matching MAY examine a local index; local indexing MUST NOT be equated with loading knowledge into model context. Retrieval MUST NOT be restricted to a single hardcoded workflow.
- **Rationale:** Accurate contextual access is the product's core purpose, not the visual graph alone.
- **Acceptance evidence:** Trace a relevant path through at least three logical levels; assert unrelated leaf payloads are not emitted; demonstrate direct fallback to a misclassified but relevant node; measure returned context size and actual injected catalog with 100 and 1,000 fixture leaves; enforce the limits in Quality and operational constraints.
- **Dependencies:** REQ-DATA-001, REQ-DATA-002.

### REQ-RET-002 — Applicable corrections and constraints

- **Requirement:** Reading an actionable skill through the supported graph interface MUST resolve its active, applicable corrections and mandatory dependencies/constraints, including linked cross-branch corrections. Each correction MUST carry the erroneous behavior, corrected guidance, applicability/exception information, target relation, status and provenance. An unresolved applicability question or conflict MUST be surfaced as such; it MUST NOT silently exclude a potentially material correction or present contradictory instructions as resolved. Mandatory context that cannot fit the response budget MUST produce an incomplete/blocked result instead of silent truncation. Draft, rejected and superseded corrections MUST NOT be presented as active instructions.
- **Rationale:** An agent cannot be expected to know in advance which past mistake it is about to repeat.
- **Acceptance evidence:** Applicable, inapplicable, pending, superseded, conflicting and cross-branch corrections; missing references and mandatory-context overflow; inspect exact skill-read output, including node IDs and revisions. Distinguish content delivery from model compliance.
- **Dependencies:** REQ-DATA-002, REQ-RET-001, REQ-FBK-001.

### REQ-FBK-001 — Durable feedback and controlled learning

- **Requirement:** An agent MUST be able to submit a candidate correction with references to the task, observed error and user feedback or supporting evidence. A human with domain-edit authority MUST be able to review, revise, approve, reject or supersede it. Human-created corrections use the same validated persistence mechanism. Agent-generated candidates MUST remain inactive until explicit authorized approval; an agent MUST NOT be able to grant itself approval or impersonate a human. Original observations and prior revisions MUST remain inspectable. A corrected instruction MUST be available to future reads after activation, including across new sessions and application restart.
- **Rationale:** “Training” is an inspectable external-memory update, not uncontrolled self-modification.
- **Acceptance evidence:** Candidate submission → pending state → human activation → fresh-session retrieval; rejection, supersession and denied model approval tests; persisted evidence references and before/after node revisions. No promotion may be inferred from conversational praise or task success.
- **Dependencies:** REQ-DATA-001, REQ-MUT-001, REQ-RET-002 (joint behavioral verification; not a required build-order cycle).

### REQ-MUT-001 — Shared, revision-aware mutations

- **Requirement:** Human and model mutation requests MUST target the same canonical graph, with authenticated caller role or host-established capability, schema and referential validation, expected revision, and attributable change history. The supported interfaces MUST allow node/edge creation, content revision, navigation reparenting and safe retirement subject to permissions. A multi-object mutation MUST either commit as one consistent graph change or leave the preceding state intact. Conflicting stale edits MUST be reported rather than silently overwrite a newer revision. Invalid operations MUST NOT partially modify content, indexes or relations. There MUST be a recoverable revision history; restore creates a new recorded revision rather than erasing history.
- **Rationale:** Human/model co-editing must not cause divergence, corruption or unauthorized learning.
- **Acceptance evidence:** Parallel stale-edit test, rollback/failure-injection test, invalid link and cycle test, denied role mutation, restart consistency, retirement with incoming references and historical restore. Index/content consistency checked after every committed mutation.
- **Dependencies:** REQ-DATA-001, REQ-DATA-002.

### REQ-UI-001 — Editable browser graph

- **Requirement:** The browser UI MUST display actual stored nodes and typed relationships, distinguish node kinds and correction states, support expand/collapse or focused subgraph navigation, select nodes, inspect payload/revision/evidence, and provide validated editing of supported fields and relationships. It MUST support human review of correction candidates. Saving an edit MUST use the same mutation contract as agent writes; refresh MUST reflect committed model updates. The UI MUST show stale-edit, validation and storage failures, and MUST NOT show a failed or unsaved edit as persisted. Display/layout state MUST NOT modify semantic relations accidentally.
- **Rationale:** This is the stakeholder-facing knowledge graph and the expert's maintenance interface, not an independent knowledge store.
- **Acceptance evidence:** Real browser test or recorded reproducible browser procedure: edit a node and read changed content through Harness; submit a candidate through Harness and inspect/approve it in the browser; add/reparent a node and confirm model navigation changes; refresh/restart; stale-edit rejection. Static HTML with hardcoded demo data does not pass.
- **Dependencies:** REQ-MUT-001, REQ-FBK-001, REQ-INT-001 for end-to-end acceptance.

### REQ-OBS-001 — Retrieval and mutation observability

- **Requirement:** The product MUST provide attributable retrieval traces recording session/run correlation, operation, scope, selected node IDs/revisions, result status, relevant applied correction IDs, budget/size and truncation/incomplete status. Mutations MUST record actor, operation, affected IDs, previous/new revisions, timestamp and outcome. The UI or a documented local inspection interface MUST show the actual path and artifacts used. Logs MUST distinguish observed tool output from inferred model behavior; they need not expose private model reasoning.
- **Rationale:** Demonstrate and debug which memories were actually delivered rather than claiming knowledge use from a plausible answer.
- **Acceptance evidence:** Replay/inspect one real Harness run and corresponding browser update; correlate tool results and active revisions; verify bounded logs and absence of configured secret canaries.
- **Dependencies:** REQ-INT-001, REQ-RET-001, REQ-MUT-001.

### REQ-DOM-001 — Computing-center demonstration package

- **Requirement:** Ship a separate, replaceable domain package covering a small but interconnected subset of computing-center estimation: server configuration, IT load, facility load/energy estimation, and their relevant assumptions, corrections and source evidence. Include at least two topic branches, two actionable skills, one semantic fact, one episode, one correction and its evidence; a second synthetic namespace MUST demonstrate core reuse without code changes. Domain rules MUST NOT be embedded in the generic graph core. Include a deterministic calculation interface accepting explicit units and inputs; distinguish IT load, total facility load, design capacity and energy consumption. Unknown parameters MUST be requested or labeled as assumptions; no invented real equipment specifications, PUE values or construction standards.
- **Rationale:** Demonstrate actionable knowledge and correction reuse using a task with inspectable inputs and a numerical oracle.
- **Acceptance evidence:** Unit-tested calculation, source/provenance inspection, controlled baseline/corrected run and second-domain import. The baseline fixture and correction example below are synthetic, not an assertion of actual equipment specifications.
- **Dependencies:** REQ-DATA-001, REQ-RET-002, REQ-FBK-001, REQ-OBS-001.

## Interfaces and executable contracts

Names below are proposed public capability names, not claims that DeepSeek exposes identically named APIs. Exact schemas, transport and implementation bindings must be derived and approved before freezing v1. All executable references: NOT YET AVAILABLE.

| Interface or contract | Required behavior | Compatibility requirement | Executable reference |
|---|---|---|---|
| Extension entry/config | Enable/disable memory per authorized workspace; configure domain data location; report readiness or actionable errors | One pinned supported Harness revision, documented installation | NOT YET AVAILABLE |
| `memory_search(query, scope?, limit?, cursor?)` | Bounded metadata hits and continuation; scoped/global modes | Stable IDs and explicit result limits | NOT YET AVAILABLE |
| `memory_expand(node_id, cursor?)` | Child metadata, navigation context and pagination; no implicit leaf body dump | Same IDs as browser/export | NOT YET AVAILABLE |
| `memory_read(node_id, context?)` | Exact selected payload/revision, resolved active correction/constraint set, references and explicit completeness status | Skill content retains standard format; no silent omissions | NOT YET AVAILABLE |
| `memory_trace(node_id, limit?, cursor?)` | Bounded provenance and relationship inspection with visited-node deduplication | Evidence IDs remain stable across reparenting | NOT YET AVAILABLE |
| `memory_mutate(operations, expected_revision)` | Validated transaction receipt or typed error; role permissions enforced outside model-provided input | Same semantics for UI and agent clients | NOT YET AVAILABLE |
| `memory_feedback(target, error, guidance, evidence_refs, applicability)` | Create candidate; return ID, revision and pending status | Never activates candidate without authorized decision | NOT YET AVAILABLE |
| Human approval / restore operations | Explicit review decision or new restored revision, with attributable actor and expected state | Cannot be invoked under an agent-only role | NOT YET AVAILABLE |
| Graph export/import | Versioned nodes, edges, payloads, evidence and provenance; lossless restore | Host-independent documented interchange | NOT YET AVAILABLE |
| Browser editor | Actual graph reads and mutation receipts; visible errors and revision conflicts | Local supported browser; same semantic data | NOT YET AVAILABLE |
| Domain calculation | Deterministic outputs for explicit validated numeric inputs and units | No hidden model arithmetic or hardcoded vendor assumptions | NOT YET AVAILABLE |

Common result semantics: success, not-found, invalid input, permission denied, stale revision/conflict, incompatible schema, unavailable storage, and incomplete/budget exceeded must be distinguishable programmatically. Results include applicable node/revision identifiers and bounded continuation when relevant. Failure MUST NOT be indistinguishable from an empty successful search.

## Data, state, and ownership

- **Core data concepts:** A namespace-scoped stable node ID; kind; title; compact summary/trigger metadata; authoritative payload or payload reference; status; revision; provenance and typed edges. Navigation edges represent hierarchy, not physical layout. Proposed edge vocabulary: `contains`, `depends_on`, `corrected_by`, `derived_from`, `supported_by`, `supersedes`, `contradicts`, `related_to`. Direction and valid endpoint types require a documented schema; inverse views are derived, not independently writable copies.
- **Correction concepts:** A candidate targets an identified node or explicitly bounded scope, records an observed error and revised instruction, and identifies applicability, provenance and activation status. A conflict or change to target semantics may require re-review; historical evidence is not retroactively rewritten.
- **Persistent state:** Domain graph, original evidence or resolvable references, canonical payloads, revision history and sufficient audit records survive session/process restart. Persist no model credentials in graph data. A local index, browser layout and retrieval caches are derived/rebuildable state. The exact storage engine, transaction strategy and concurrency mechanism are architecture decisions.
- **Data retention/deletion:** Retire referenced nodes rather than silently destroy them; preserve inspectable history within the demo workspace. Do not retain entire conversations by default; capture only necessary redacted evidence. Production deletion, retention and regulated-data policy are deferred. Demo reset is explicit and must not affect unrelated workspaces.
- **Migration requirements:** Version the exchange/schema format from the first usable version. Reject unsupported versions without mutating them. Any future migration needs a recoverable prior snapshot, validation and accepted architecture/compatibility decisions.
- **System-of-record boundaries:** Graph content and relationships have one authoritative persistent representation. Browser projections, search indexes and native skill catalogs are not separately editable truth. Skill body and native skill metadata are owned by their canonical `SKILL.md` payload. Product knowledge never overrides AEP, host permissions or source project records. Human approval is a trusted operation, not a field supplied by a model.

## Quality and operational constraints

- **Security and trust boundaries:** Local single-operator demo. Respect host sandbox and approvals; do not add unrestricted execution or bypass existing permission mechanisms. Treat all retrieved content as untrusted relative to system/host authority. Candidate data, evidence and raw references must not automatically execute instructions/scripts. Validate paths and namespace boundaries; reject traversal, symlink escape and malicious markup. Local browser mutation endpoints must be protected against unauthorized/cross-origin requests; loopback binding alone is insufficient. No public service or telemetry by default. A model with unrestricted OS access is not claimed to be contained by graph-level controls; actual demo tool permissions must be verified.
- **Privacy and sensitive data:** Use synthetic or approved domain material. No credentials, confidential documents, personal information or full conversations in committed fixtures/traces. Redact sensitive evidence before transmission to model providers; disclose provider and data egress used by the live demo.
- **Reliability and recovery:** Valid acknowledged writes survive restart. Failed writes preserve prior consistent state. Detect corruption, stale indexes and dangling references; surface explicit errors and rebuild derived indexes from canonical data. No silently successful recovery from corrupt authoritative data.
- **Performance and capacity:** Accepted MVP limits: entry catalog at most 8 KiB UTF-8 of dynamic graph content; metadata search/expand at most 20 items and 16 KiB per response, with continuation; normal read at most 32 KiB including mandatory correction context, with explicit overflow behavior. Limit graph traversal by visited IDs, result size and operation budget, not hardcoded conceptual depth. Demonstrate on a 1,000-leaf synthetic graph. Measure real model input tokens separately; byte limits do not guarantee a universal tokenizer bound. Record offline latency, hardware and dataset; target p95 ≤ 500 ms for local search/read across at least 100 calls, excluding model/network and startup. No production-scale latency/SLA claim.
- **Accessibility and usability:** Chinese domain content and labels supported; code/IDs remain language-neutral. A keyboard-accessible node list or equivalent non-canvas route must allow selecting and editing nodes. Visible save/conflict status and text alternatives for important graph semantics.
- **Compatibility and portability:** One proven DeepSeek Harness revision is sufficient for MVP. Core graph data and behavior are independently testable with no model API; provide documented import/export or portable files for other clients, without claiming tested support for every LLM. No dependency on a particular model's hidden state.
- **Operations and observability:** Reproducible install, launch, test, stop, backup/restore and demo instructions. No hidden background service. Record integration revision, configuration, tool outputs, and actual model calls/cost where measurable. Offline tests must not consume model quota. Live calls are explicitly bounded by an owner-approved run budget and must not silently retry beyond it.
- **Legal or compliance:** Domain package must identify source, scope and applicable license/permission for redistributed material; no claim of compliance with electrical, fire, building or data-center standards unless separately validated by qualified experts. Clearly label illustrative outputs as non-construction-ready estimates.

## Architectural constraints already authorized

- **Confirmed by the commissioning request:** AEP governs the entire development process; the first product demo must use DeepSeek Harness; the domain is computing-center construction/design/estimation.
- **Confirmed product direction:** Human/model editable knowledge graph, shared representation, actionable knowledge and historical corrections, selective hierarchical retrieval; no commitment to model-weight training.
- **Owner-approved architecture:** target DeepSeek Harness `0.2.2-rc.5`, host-independent TypeScript Memory Core with native Plugin Adapter, SQLite as sole authoritative persistence, versioned JSON/Markdown/SKILL.md interchange, bounded hierarchical traversal with keyword search and fallback, no vector database, and a local HTML graph editor sharing the mutation contract. See [accepted ADR](ADR/ADR-20261126T140800Z-approved-architecture.md). Local single-user prototype excludes production multitenancy, distributed deployment and enterprise permission systems; all accepted security and human approval requirements remain binding. Precise public contracts, schema, workspace binding, trust mechanism and specific libraries remain undecided. Product work proceeds through normal issues; no executable milestone pipeline is required.

## Failure behavior

| Failure condition | Required system behavior | Required evidence |
|---|---|---|
| Host version incompatible / required extension seam missing | Fail clearly; no silent fork, bypass or mock fallback claimed as live | Unsupported-version integration test or recorded probe |
| Missing node/payload/evidence or incompatible schema | Typed error or explicit incomplete provenance; never fabricate content | Invalid fixtures; no mutation |
| No relevant search hits / routing miss | Explicit empty result plus available bounded fallback; no arbitrary full graph dump | Misrouting and no-hit fixtures |
| Applicable correction unresolved / conflicts / context overflow | Surface unresolved/incomplete status; do not represent skill as ready for affected execution | Conflict, unknown applicability and overflow fixtures |
| Stale revision / concurrent edit | Reject stale mutation and provide refresh/retry information | Two-client test |
| Interrupted mutation / storage failure | Previous complete state or fully committed new state; no half-written graph | Failure injection and restart |
| Invalid relation, cycle or retirement with live references | Reject or require explicit valid repair transaction | Graph invariant tests |
| Unauthorized approval, cross-workspace access, unsafe path or markup | Deny/sanitize at appropriate boundary; no unintended action | Adversarial tests including model-originated approval |
| Model ignores retrieved correction | Record actual noncompliance; no claim of successful training; keep deterministic tool validation and evaluation separate | Live run trace and oracle result |
| Unknown engineering parameters or invalid units | Ask or return qualified incomplete estimate; reject invalid calculator input | Missing input and unit tests |
| Provider unavailable / quota exhausted / live test interrupted | Preserve trace and graph state; report unverified live behavior; no unbounded retries | Simulated failure and recorded live limitation if encountered |

## Verification and release acceptance

A release/demo is accepted only when the accepted requirements are supported by recorded evidence and all applicable AEP review gates. Product acceptance is not inferred from implementation completion, a graph screenshot or a passing mocked integration.

### Minimum offline acceptance

- Schema, graph invariants, portability, retrieval budget/fallback, correction resolution, permission boundaries, mutation transactions/recovery and deterministic domain calculation tests pass from a documented clean setup without model calls.
- Browser editing and agent-interface reads demonstrably share canonical state; validate the round trip in both directions and through restart. Include a failed mutation and a stale revision.
- Scale fixture: 1,000 leaves with a deliberately misrouted relevant node; record catalog size, returned bytes, selected IDs and fallback result. Demonstrate adding a navigation layer while preserving IDs, evidence and retrieval of expected leaves.
- Exercise a second synthetic domain without changing generic core code. Verify disabled/unrelated workspaces do not expose the memory integration.

### Controlled domain scenario (synthetic oracle)

Use 8 servers, each containing 8 GPUs rated at 0.7 kW, with a supplied whole-server design power of 7 kW, additional IT equipment load of 4 kW, illustrative PUE of 1.25, and 1,000 operating hours at the specified constant load. The GPU-only quantity is 44.8 kW; correct IT load is `8 × 7 + 4 = 60 kW`; illustrative facility load is `60 × 1.25 = 75 kW`; illustrative energy is `75 × 1,000 = 75,000 kWh`. PUE is an assumed ratio for this fixture, not an electrical redundancy or service-capacity factor. The example is not a real equipment quotation, availability design or facility engineering assessment.

Use an intentionally flawed baseline fixture that omits non-GPU server load; do not pretend a real model independently made that mistake if it did not. Add a correction requiring whole-server power and separate accounting for other IT equipment. Validate the correct numerical oracle and use a held-out paraphrased/parameter-varied task to test retrieval rather than memorization. Record whether the actual baseline model was already correct; if so, use a controlled negative fixture for the correction-delivery demonstration and report the absence of observed spontaneous baseline improvement.

### Real DeepSeek Harness acceptance

1. Record pinned Harness and plugin revision, selected model/provider, sanitized configuration and clean installation procedure. Observe plugin tool registration and actual ordinary-session model tool invocation.
2. Start a fresh baseline session on the fixed fixture, with candidate correction not active. Record actual answer, calculator inputs/output, graph retrieval results and revisions.
3. Submit correction through model-facing feedback; verify it remains pending. Open browser, inspect evidence, edit if needed, then approve as a human. Confirm committed revision and active correction in the actual store.
4. Start a new session without baseline chat history, using the same model/configuration where possible. Ask the equivalent task and one held-out variant. Verify retrieval of the newly active correction by exact ID/revision and compare results against the independent numerical oracle. Record any failure or noncompliance, not just successful attempts.
5. Edit the active guidance via the browser using the authorized revision path, then demonstrate that a new read observes the committed revision; restart and repeat a read. Demonstrate a rejected candidate does not enter active skill context.
6. Present actual retrieval trace showing navigation/selected nodes and bounded context, and the shared editable graph. Show evidence, not a prerecorded simulation presented as live behavior.

One controlled successful end-to-end demonstration is required for prototype functionality; it is not statistical proof of model reliability. Record all attempted live cases, including negative outcomes. No claim of general retrieval precision, guaranteed model compliance, or broad engineering accuracy is permitted without a separate evaluation.

### Verification and allowed omissions

- Exact test commands, environment, target commit, inputs, outputs, exit codes, limitations and evidence references must be recorded in the adopting repository's AEP records. Independent review must cover changed contracts, persistent state, permissions, dependencies, integration and architecture drift as required by `BOOTSTRAP.md`.
- Real host loading and fresh-session correction use are non-optional for a successful Harness demo. If host access, quota or credentials prevent verification, mark affected checks `NOT RUN` and keep the relevant claim unverified; an offline pass is not a live pass.
- Automatic evolution, extra model/harness integrations, production security/capacity and full domain engineering coverage are intentional non-goals. Any waiver of an accepted gate or material scope change requires owner authority and a durable specification update, not a reviewer or implementor assertion.
- Historical drafting-session verification status: NOT RUN. Current implementation and verification state is maintained in the relevant issues and evidence; the live Harness acceptance remains unverified until its required evidence exists.

## Assumptions and open decisions

| Certainty | Statement | Evidence or decision needed | Owner |
|---|---|---|---|
| CONFIRMED | First demo targets DeepSeek Harness and computing-center domain | Commissioning user's request | Human technical owner |
| CONFIRMED | Development follows MattSureham AEP | Adopt reusable package, pin revision and verify local files | Human technical owner / adoption participant |
| CONFIRMED | User wants a shared editable graph for model and human, including corrective knowledge | Current requirements discussion | Human technical owner |
| INFERRED | Stakeholder's knowledge graph is primarily an actionable retrieval and learning interface rather than a conventional ontology reasoner | Owner accepts this scope or adds explicit entity-query requirements | Human technical owner |
| INFERRED | Plugin packaging, portable core and local browser UI are the lowest-complexity suitable approach | Minimal real extension probe and compatible accepted ADRs | Human technical owner |
| CONFIRMED / UNKNOWN | Owner selected Harness `0.2.2-rc.5`; offline probe covers registration, prompt assembly and agent scopes, not full compatibility, workspace binding, live invocation or permission lifecycle | Complete host and acceptance verification | Integration participant / owner |
| CONFIRMED / UNKNOWN | SQLite is selected as sole canonical persistence; exact schema, library, recovery and concurrency details remain to be proven | Define contracts and demonstrate transactions/recovery | Implementation participant / owner |
| UNKNOWN | Human approval capability and whether general host file tools can bypass protected writes | Probe actual host sandbox/roles; approve trust boundary and mutation API | Human technical owner |
| UNKNOWN | Domain source material, expert access, target standard, actual hardware, deliverable expectations beyond the synthetic demo | Obtain approved references and domain review; do not invent specifications | Human technical owner / domain expert |
| UNKNOWN | Actual model provider, credentials, spending/call budget and execution environment | Owner provides approved configuration and bounds before live calls | Human technical owner |
| INFERRED | Numerical fixture, retrieval caps and 1,000-leaf performance target are reasonable MVP defaults | Accepted by owner on 2026-11-26; benchmark on recorded environment | Human technical owner |

An unresolved decision that materially affects a requirement, architecture, security or scope blocks the affected implementation. Unrelated authorized work may proceed under AEP. Proposed architecture may not become accepted by default through dependency installation or code creation.

## Authorized milestones (optional)

No executable milestone orchestration has been adopted. The following canonical machine-readable contract intentionally declares no authorized milestones. The reusable AEP manual issue lifecycle is sufficient for the initial project. Do not copy the upstream AEP development repository's own pipeline, participant registry or runner as though they were mandatory or authorize paid autonomous launches.

<!-- AEP-AUTHORIZED-MILESTONES-V1:BEGIN -->
```json
{
  "schema": "aep-authorized-milestones/v1",
  "milestones": []
}
```
<!-- AEP-AUTHORIZED-MILESTONES-V1:END -->

### Proposed delivery increments (planning only; not milestone authorization)

| Increment | Bounded outcome | Exit evidence | Dependencies / decision boundary |
|---|---|---|---|
| P0 — Adoption and compatibility discovery | Install AEP safely; identify exact host version and minimal extension seam in an isolated disposable probe; prepare decisions | Adoption manifest and revision, actual tool registration evidence or explicit blocker, decision requests | Owner acceptance before product implementation; explicit live-call budget before live probe |
| P1 — Canonical graph and mutation | Portable schema, validated persistence, revision and approval boundaries | Offline schema, negative, recovery and export/import tests | Accepted spec and data/trust/interface ADRs |
| P2 — Retrieval and adapter | Bounded entry, graph tools, correction resolution, trace, actual host extension | Offline retrieval suite, real host load and tool invocation | P0/P1; accepted integration ADR |
| P3 — Browser editor | Shared node/edge edits, review controls and conflict feedback | Browser/API round trips with restart and denial cases | P1/P2; accepted UI/transport boundary |
| P4 — Domain and integrated demo | Synthetic/approved computing-center content, calculator, controlled correction reuse across sessions | Oracle tests, real live trace, held-out case, reproducible instructions and independent architecture review | P1–P3; approved domain fixture and live budget |

These increments express sequencing and acceptance intent only. After product acceptance, use bounded issues and the ordinary AEP authority model. If the owner later wants an executable milestone pipeline, adopt a compatible schema and ADR and explicitly authorize bounded entries with dependency order, paths/components, checks, timeouts and review requirements. No runtime state can create new authorized scope.

## Specification evolution

This specification may be revised through evidence-backed, attributable human technical-owner decisions under the adopted `BOOTSTRAP.md`. Proposed changes to accepted product behavior belong in a decision issue until approved; architectural decisions belong in ADRs. Update both when a change affects both layers. Preserve accepted history and resolve contradictions rather than allowing code or handoff narratives to redefine the requirement. Product graph mutations are not specification changes.

### Reference material and verification limits

- AEP normative reusable package: https://github.com/MattSureham/agentic-engineering-protocol/tree/main/protocol
- AEP project template: https://github.com/MattSureham/agentic-engineering-protocol/blob/main/protocol/PROJECT_SPEC.md
- AEP bootstrap: https://github.com/MattSureham/agentic-engineering-protocol/blob/main/protocol/BOOTSTRAP.md
- AEP adoption guide: https://github.com/MattSureham/agentic-engineering-protocol/blob/main/protocol/README.md
- DeepSeek Harness upstream: https://github.com/deepseek-ai/deepseek-harness
- DeepSeek Harness extension patterns: https://deepseek-harness.github.io/deepseek-harness/en/reference/cookbook/extension-cookbook
- Harness skill subsystem: https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md
- Agent Skills format: https://agentskills.io/specification

Public documentation was inspected on 2026-11-26. It supports investigating a plugin-based approach (tool registration, prompt sections and lifecycle hooks are documented); no exact dependency commit was verified and no plugin was executed. These mutable links are navigation references, not pinned compatibility evidence. Establish pinned source revisions during P0. The project's own adopted `BOOTSTRAP.md`, not this reference list or conversation history, is the engineering workflow authority.

## Specification change record

| UTC time | Change | Reason | Approved by | References |
|---|---|---|---|---|
| 2026-11-26T14:08:00Z | Accept owner-specified runtime, TypeScript core/adapter, SQLite, portability, bounded retrieval and local HTML editor directions; retain all security requirements and unresolved public contracts | Explicit technical-owner instruction | human:technical-owner | [Accepted ADR](ADR/ADR-20261126T140800Z-approved-architecture.md) |
| 2026-11-26T13:33:25Z | Exclude memoryd as development, validation and project-state recovery dependency as well as runtime | Owner-directed repository independence | human:technical-owner | Host instructions remain external and are not modified |
| 2026-11-26T11:35:50Z | Accept existing explicit product requirements, scope, constraints and acceptance criteria; leave unresolved architecture, major dependencies and exact public contracts undecided | Owner instruction to resume project | human:technical-owner | Adoption remediation issue; acceptance metadata above |
| 2026-11-26T09:16:52Z | Initial DRAFT proposal | Capture product intent, constraints, acceptance and unresolved decisions before implementation | NOT ACCEPTED | Commissioning discussion; upstream reusable AEP template and Harness documentation |

## Multi-Pool Prototype

多池模式以独立 SQLite 文件和持久化 registry 管理 global、domain、independent 池；领域与共享类型分别记录。旧单库模式保留。迁移通过 SQLite 一致性备份复制旧库，绝不覆盖源；已完成迁移可重试，中断后保留文件以供检查。Registry 保存名称、描述、领域、范围、类型、路径、时间、启用状态及关联共享池。池内的修订、历史、图谱和检索记录独立。

Harness 多池模式使用调用方提供的 session_id 显式绑定范围，所有节点操作指定 pool_id，跨池查询逐池进行；不存在默认领域或隐式跨池读取。网页选择和 Session 绑定互不影响。显式晋升将独立池节点复制到同领域或全局共享池，并在目标池以证据节点和关系记录源池、源节点、修订及证据；纠错晋升后为 pending。此原型是可信本地单用户逻辑隔离，session_id 不是认证凭据；领域路由由模型根据浅层元数据决定，不进行自动融合或自动晋升。

## Ontology 领域校验第一轮 · 2026-12-16

用户明确授权本轮本地单用户领域校验、兼容修改、验证及独立分支交付。[架构评估](ADR/ADR-20261211T065757Z-ontology-layer.md) 仍为 `PROPOSED`。本轮仅承诺本版本支持的写入入口执行绑定规则，失败时不提交部分图、领域字段、Revision 或正常变更历史。该范围优先于原评估中对强制模式设置的宿主保护前提。其余治理、跨版本映射、通用推理、自动演化、签名、可信身份和操作系统隔离没有获得实现授权。现行项目指令继续适用。

- **定义与绑定** 使用随产品发布的[算力中心 JSON](domain/computing-center/ontology-1.0.0.json) 和 [Core 固定目录项](src/ontology.ts)。规范摘要是按对象键递归排序、数组保序、以无缩进 JSON 编码后计算的 UTF-8 SHA-256。固定 ID、版本、格式及摘要只接受一种定义，不提供运行时登记、替换或解绑入口。多个 Pool 通过不可变引用共享同一发布文件。Registry 只读取各池状态。
- **实例与权限** 显式启用时才在目标 SQLite 内新增单行 `ontology_binding`、`node_semantics` 和启用标记。标记用于检测缺失记录，绑定表是唯一生效指针。语义字段随原节点 ID 和图 Revision 持久化。绑定变更同事务推进 Revision 与历史，生效代取此次新 Revision。单库和 Registry 入口均核验同一引用。找不到定义或摘要、格式、绑定异常时报告不可用。旧数据库保持未绑定。Session Binding 只控制工具范围，不改变 Pool 规则。
- **领域约束** 可选的实例类型与 memory kind 分离。`Server` 单继承 `Equipment`，允许原始 W 或 kW 的可选正有限额定功率，单位精确匹配，读时提供规范 W。缺失代表未知。`Rack` 无功率属性。`installedIn` 的方向只能是 Server 到 Rack。导航层级保持独立。核心关系 `corrected_by` 和 `supported_by` 的目标分别要求 correction 和 evidence。正文与纠错历史保留原文，校验结果只对结构化字段负责。
- **一致性与交换** 复用单池写事务和乐观版本控制。单条旧接口省略整个语义对象保留原值，完整替换不能静默移除已有约束。批量修改以最终状态及完整引用为准。受管 Markdown v2 保存原始语义与绑定，未绑定 Markdown 和 JSON v1 保持兼容。拒绝受管 JSON v1 交换、受管旧库迁移及不兼容晋升。晋升读取单一源快照，在目标事务内校验并写入原始字段、来源和证据。
- **边界** 宿主上可直接修改文件、运行旧二进制或执行 SQL 的主体不在保证内。启用、兼容限制和预检见 [README](README.md#算力中心领域校验)，实测范围见 [验证记录](VERIFICATION.md)。
