# Architecture Assessment · 可版本化的 Ontology Layer

## Metadata

- **ID** `ADR-20261211T065757Z-ontology-layer`
- **Status** `PROPOSED`
- **Created UTC** 2026-12-11T06:57:57Z
- **Author** `agent:codex-ontology-discovery`
- **Human technical owner** `human:technical-owner`
- **Owner approval** `PENDING`
- **Related specification** [PROJECT_SPEC · 数据、检索、纠错、写入与领域示例](../PROJECT_SPEC.md#functional-requirements)
- **Related records** [Issue](../ISSUES/ISSUE-20261211T065757Z-ontology-discovery.md) · [Evidence](../EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md) · [Human Checkpoint](../HUMAN_CHECKPOINT.md)
- **Supersedes / superseded by** NONE · baseline `c6727a7a9067be88a3ac5710ecd5c826a4d7d0ab`

## 1. Context 与结论

**可行，建议从算力中心的单个试点 Pool 开始。** 复用 SQLite 实例图、Pool Registry、Core 的 Revision 事务和本地 Harness。新增独立的版本化定义、绑定和确定性验证，先验证额定功率量纲与关系端点，再扩展类型检索和有限推导。发布本体与某个 Pool 开始执行它是两步，每个 Pool 精确绑定一个已审核版本。原型的 localhost token、`session_id` 和同 OS 用户文件权限无法证明人类授权。作为强制策略使用前，必须验证受保护的激活和写入权限。没有这个证据时，可以离线验证或展示语义建议，强制绑定保持关闭。

**CONFIRMED** 当前 Core 存储节点类别、固定边、状态和文本，已有图结构校验和部分业务语义。**INFERRED** 可以在原有事务内增加共享验证并以普通 SQLite 查询扩展检索。**UNKNOWN** 真实旧 Pool 的结构化覆盖率、受保护的 Harness 部署方式、影子校验和聚合约束的性能。授权后的阶段性门禁见第 9 节。

## 2. 现状、重叠与缺口

以下为固定基线仓库观察。历史文档记录了决策和当时的局限，不能代替当前源码和可执行证据。

| 子系统 | 现有能力及与本体的重叠 | 从现状到目标的差距 |
|---|---|---|
| SQLite Core | 每个 Pool 独立 SQLite WAL，节点有 `kind`、状态、自由文本、适用性与 Revision，边有固定谓词、端点外键和唯一三元组。普通 `link` 与批量导入检查导航环，允许多父节点。事务提交时推进 Revision 并写历史。 | `kind` 描述内容形态，领域实例没有类型和属性。关系枚举没有 Domain/Range 或基数。`contains` 表示导航，物理组成和类型继承需要另行表达。 [Core](../src/core.ts#L4-L34) · [边和批量校验](../src/core.ts#L72-L94) · [批量变更](../src/core.ts#L136-L154) |
| Pool & Session | Registry 保存 Pool 文件与共享元数据，迁移旧库使用 SQLite backup。Session 绑定指定 Pool 后，检索和编辑逐池执行。共享关联和 Studio 下拉框本身不扩大 Agent 范围。 | 缺本体版本与绑定状态。调用方提供 Session ID 并绑定可用 Pool，这是产品逻辑范围，不能作为认证或访问授权。 [Registry](../src/pools.ts#L7-L42) · [多池插件](../src/multi-plugin.mjs#L5-L25) |
| 检索 | `search` 按标题和摘要匹配，可用 `contains` 递归限域。`expand` 列举直接子节点。`read` 解析 `depends_on`、有效纠错和显式矛盾，有限额和 incomplete。 | 无按领域类型的过滤、继承扩展、谓词语义遍历和可重放推导。现有矛盾处理不能当作事实比较器。Trace 证明返回内容，无法证明模型采纳。 [检索](../src/core.ts#L96-L117) · [读取](../src/core.ts#L155-L190) · [插件持久化 trace](../src/multi-plugin.mjs#L8-L16) |
| 写入与交换 | Harness 的 put/link/feedback 等、本地 API 的 edit/create/source save 共享 Core 的部分入口。Markdown 批量预览后在一笔事务中重校验，旧 JSON 恢复在空库直接用 SQL 插入。Studio 可更改 kind，普通 put 禁止改 kind。 | 单在编辑器或插件里验证会漏掉批量、晋升、恢复和其他入口。校验必须考虑删除、改类型、边约束及提交时状态。现有交换格式只认识原图结构。 [Core](../src/core.ts#L36-L94) · [人类编辑](../src/core.ts#L118-L129) · [API](../src/server.ts#L45-L60) · [JSON 交换](../src/transfer.ts#L17-L25) |
| 纠错 | feedback 原子创建 pending Correction 与 `corrected_by`，记录历史错误、指导和证据字符串。读取对有效纠错使用 `all` 或上下文文本匹配，Skill 在必需内容未解决时受限。可信本地原型允许 Agent 编辑或激活实例纠错。 | 证据字符串没有结构化语义引用及可信审批，适用性不等价于形式化条件。需要把实例纠错和本体提案的授权拆开，并阻止间接改类型或升级状态绕过受保护事实约束。 [提交与读取](../src/core.ts#L61-L70) · [读取](../src/core.ts#L155-L190) · [原型许可](../PROJECT_SPEC.md#首次-prototype-的人类技术负责人决定) |
| 晋升 | 独立 Pool 可复制到同领域共享 Pool 或全局 Pool。目标事务创建新 ID、Evidence 与 `supported_by`，记录来源 Pool／节点／Revision，纠错回到 pending。无自动复制关系。 | 需在目标版本下校验显式映射；证据须考虑目标读者。原始证据文件和来源可读性不由 `supported_by` 保证。 [Registry](../src/pools.ts#L27-L32) · [事务](../src/core.ts#L50-L59) |
| Studio | 图谱、Document、Source、独立节点页均取自同一 Pool。Markdown v1 保留正文、ID、Revision 与边，有双语界面、批量 Diff、导入和同步。 | Ontology 需要独立管理界面与草案格式。实例 Source 可以编辑结构化实例，不能改策略。现有启动 token、请求来源与同源机制用于本地 UI，无法证明授权角色。 [Studio API](../src/server.ts#L14-L60) · [视图](../web/document.js) · [节点页](../web/node.js) · [Markdown](../src/markdown.ts) |
| 算力中心知识 | `estimate` 检查已知单位字段、有限非负数、整数和 PUE 边界，分开计算 IT 负载、设施负载、能耗、设计容量。 | 可复用为经审核的领域函数，当前只在工具调用时校验输入。通用图写入仍可存入“额定功率 7 kWh”的正文，也可把 `corrected_by` 指向普通事实。域词汇与函数逻辑已存在，缺的是连接机制。 [计算器](../domain/computing-center/estimate.ts) · [种子](../src/seed.ts#L6-L16) · [基线证据](../EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md) |

## 3. Decision · 推荐的模型与存储

把内容形态、领域类型、关系和证据保留为四个概念。一个 `fact` 节点可承载声明为 `dc.Server` 的实例，也可以只是说明文本。一个 `skill` 节点的 Markdown 和 SKILL.md 独立保存。导航 `contains`、领域组成（如 `dc.installedIn`）、类型继承分别建模。相同 Pool 下语义实例仍使用原 Node ID。

| 对象 | 建议所有权与约束 |
|---|---|
| `ontology_release` | Registry SQLite 存放不可变发布包。主键 `ontology_id + version`，另存规范化 JSON 的 SHA-256、格式／执行 ABI、父版本、审核／授权引用、发布时间、签名和信任根标识。版本号供人阅读，Digest 是完整身份的一部分。同版本不同内容拒绝。发布候选和审批日志与版本表分开，支持审计。 |
| `ontology_proposal` 及其记录 | 独立于实例图的草案、提案、审查和授权状态。编辑产生新候选摘要，既有审批不可转用。Agent 可通过受限提案入口提交审查请求，无发布、绑定、回滚、密钥或配置能力。 |
| Pool 内 `ontology_binding` | 唯一活跃绑定记录 `pool_uuid, ontology_id, version, digest, generation, writer_abi`。同一文件记录绑定事件和迁移变更。Pool Registry 的绑定展示由 Pool 读出，允许可重建缓存。未绑定由明确状态表示，不用“版本解析失败”表示未绑定。 |
| Pool 内类型与属性 | 增量表 `node_semantics(node_id, type_id, properties_json)`，外键关联原节点。v1 每节点一种直接声明类型，继承闭包只读。结构化属性按稳定 property ID 保留原单位与规范值或可重建规范投影，按需加索引。限制字段、长度与深度。无数据复制到中央 Registry。 |
| 显式领域边 | 沿用 Pool 内 `edges`，用命名空间限定领域关系，保留原有核心边 ID。系统谓词的行为由 Core 决定：例如 `contains` 的端点可以是导航内容、必须无环，`corrected_by` 的目标必须是 Correction，`supported_by` 若用于结构化证据链则目标必须是 Evidence。旧图已有不合格的系统边先在影子预检中列出，受管上下文阻止将其作为指导或证据，迁移以人工修复为门禁。Ontology 无权放宽该契约。没有跨 Pool 外键或共享实例。 |
| 可比较的声明（阶段 3B） | Pool 内 `semantic_claim`，稳定 `claim_id`，引用同 Pool 的主体 `node_id` 和 `property_id`，保存经类型检查的值、原单位、声明的 Revision、状态、上下文键、可选有效期及可访问的 Evidence 节点引用。既有单值 `properties_json` 继续承载实体属性；多声明以引用主体的显式记录保存，不自行择优写回属性。 |
| 推导与证据 | 推导结果作为有来源的读取投影，首版不作为普通边写回。结果绑定唯一 Pool 与图快照和发布版本。显式事实关联本 Pool 证据，晋升允许使用授权的来源引用。 |

仅一个绑定可以避免多本体规则合并、依赖版本钻石和冲突优先级。稳定 ID 采用命名空间，标签和描述可双语且可变。v1 发布定义自包含，复用多个 Pool 不等于组合多个本体。将来确有领域组合需求再建立明确合成契约。

### 定义与执行模型

- **Entity Type / Type Hierarchy** 使用有向无环的类型父级；允许多继承定义，先拓扑排序和扁平化。属性 ID 全局于命名空间。继承合并采用约束交集（必填取并集、允许集和范围取交集、基数取交集），类型或物理量不一致、区间为空、不可满足的多继承在发布前报错。禁止以重新定义父属性放宽约束。保留 deprecated ID，重命名靠显示标签或显式迁移。
- **Property Definition** 支持布尔、枚举、有限字符串、整数、数量及 Pool 内实体引用等有限类型，声明必填、基数、范围、空值与未知处理。数量同时声明物理量、量纲和允许单位，先验证再确定性归一化，禁止默认为缺失字段赋值。范围采用明确的小数与舍入政策，拒绝非有限、溢出、歧义别名及越界。单位表可采用受限 UCUM 风格编码，适配既有展示标签。PUE 与容量系数即使都无量纲，字段角色仍不同。 [UCUM specification](https://ucum.org/ucum)
- **Relation Type** 稳定 ID 定义 Domain/Range、方向、基数、可遍历性和可选逆向视图。Domain/Range 按显式类型及其祖先校验。双端有多个候选类型时是明确允许的并集。需要区分“表述已连接”和“物理/因果必达”。v1 逆关系只读投影，域边默认不可传递，禁止把依赖、证据或纠错当作同一类通用边传播。
- **Semantic Constraint / Inference Rule** 声明从有限操作中选择，例如 `range`、`required`、`unitOf`、`edgeCardinality`、`compareQuantity`，或调用经审查且版本锁定的纯领域函数。规则明确输入类型、输出、前提、版本、预算和适用条件。无动态 JavaScript、SQL、网络、运行时扩展、自由表达式或任意递归。定义编译验证也有预算和可解释失败。
- **示例（设计约定，非正式接口）** `dc.Equipment` 声明 `dc.ratedPower`（有功功率，`W`/`kW`，大于 0）。`dc.Server` 继承并将该属性改为必填。`dc.Rack` 与 `dc.Room` 分开。`dc.installedIn(Server,Rack)` 及 `dc.locatedIn(Rack,Room)` 为不同关系。试点规则 `dc.serverRoom@1` 根据这两条显式边生成 `dc.inRoom(Server,Room)` 投影。`{value:7,unit:"kWh"}` 作为额定功率被拒绝；`{value:7,unit:"kW"}` 仅表示声明符合结构和约束。是否为真、资料是否可信，由证据与复核支持。**缺数据是未知；语义校验通过、事实验证和证据评级是三个不同状态。**

## 4. 校验接入与写入合同

1. **授权和定位在前。** 解析宿主/用户能力、Pool 和操作；只进目标 Pool。采用宿主或受控入口发的 Pool 句柄，关联受保护登记内的不可变 Pool UUID 和批准的存储位置/身份，禁止依据 Registry 中可改名或重指的路径以及客户端自报 ID 选择信任模式。客户端提供 expected graph revision 和可选的绑定代，服务端在事务内确定有效绑定。读取必要的不可变定义并验签和校验 Digest，缓存键包含定义 Digest 与执行 ABI。已绑定 Pool 找不到可信定义、写入器不兼容或正在迁移时拒绝语义写入，语义读取报告明确不可用；管理界面仍可显示诊断。
2. **统一验证最终差量。** 保留 Core 的 `BEGIN IMMEDIATE` 与版本历史。对普通写入、边增删、批量 Source、状态迁移、Correction、Promotion 调同一验证入口，输入是最终变更及受影响子图。检查改类型的入出边，删除后的必填与基数，受影响的聚合或唯一性约束。大批量先预检，其结果仅供展示；提交时锁后重验，问题即回滚。纯定义编译可在事务外做，最终绑定和 Revision 再对照。不得用异常后按旧模式重试。
3. **保护事实状态。** 历史文本等可以未分类，并可记录无效例子作为 Correction/Evidence；这些条目不会进入类型检索、发布合格的语义事实或推理前提。新结构化实例若不合规则拒绝写入，草案可留在提案区。禁止普通编辑通过清掉类型、改 kind、改变稳定身份、导入旧格式或转池使同一已有受约束实例变成可用的无约束事实。对具有关联数据的事实，改类、删除或退役必须形成完整且有效的差量。原有 Skill 读取仍处理其普通文本，并需明确标注哪些声明确实经过结构化校验。
4. **恢复和晋升属于写入面。** `transfer.ts` 的直接 SQL 恢复允许在未绑定空库保留 legacy 兼容；已绑定库拒绝 v1 restore，以及任何无法经过升级/迁移工具验证的导入。备份注册或离线恢复必须验绑定和图，旧客户端只能在受控的兼容模式访问。Promotion 先授权来源和目标，捕获同一来源快照的 Node revision、定义 Digest、类型/属性、证据摘要与可披露性，再在目标当前版本下验证新节点和 Evidence 边。v1 只支持同定义 Digest 的自动映射，跨版本/未绑定目标对类型实例明确拒绝，后续以审核映射提案扩展；原有未绑定→未绑定场景照常。源更新不会改变已捕获的来源版本。目标写入单事务，源库无需参加。
5. **结构化错误和审计。** 统一错误形态建议为 `{ code, phase, poolId, graphRevision, ontologyRef, violations:[{ code, ruleId, path, nodeId, edge?, expected, observed, severity }] }`。例如 `UNIT_DIMENSION_MISMATCH` 指向 `/properties/dc.ratedPower/unit`，期望 `active-power`，实际 `energy`。错误码稳定，Studio 翻译人读说明，Harness 保留机器可处理详情。版本冲突、授权拒绝、定义不可用、硬违规、非阻断警告及预算不足分别处理。失败不增图 Revision，必要时在隔离审计记录有限字段与关联 ID，避免把敏感正文或证据复制到错误与公共日志。

### 受管、未绑定和未知的判定

未参加受管部署的原型 Pool 沿遗留入口运行，仅对允许的旧工作区开放。受保护的入口先核对请求者能力、受保护登记、同一已打开的 SQLite 对象及其内部 UUID，再判断模式。登记显式标为未绑定的 Pool 才可按兼容行为运行。同一个 UUID 曾受管则必须核对已授权的当前绑定代，删除绑定行、恢复较旧备份、更改 Pool ID、替换文件／路径或伪造角色均不能转回未绑定。如果登记服务、保护日志、路径/文件身份或授权链不可核对，对该受管目标返回明确不可用，既不重走 legacy 路径也不自动接纳新文件。迁移注册、备份恢复和重新安置必须由受控入口完成。合法的文件替换与平台上可靠识别身份的机制需在阶段 0 验证和记录。

## 5. 检索、推导、冲突和证据

保留现有 `memory_search/expand/read/trace` 的基础语义。首版通过绑定池中的显式过滤或独立语义查询入口启用 `typeId + includeSubtypes`、声明的谓词和方向。先解析已授权 Pool，再在同一图与绑定快照下查询，不以语义联想扩大 Session。可选能力缺失返回明确状态。语义扩展不改变 ID、不绕过状态过滤、上下文和强制纠错；原有预算与未绑定行为需回归。命中去重按 `(poolId,nodeId)`，翻页令牌绑定图 Revision、定义 Digest 与查询参数。

推理先过滤有效且已校验的显式前提，再应用受限、无递归的规则和有限遍历。设置节点、边、深度、规则步骤、结果量、时间与字节预算；达限返回 `incomplete` 与原因，不能把没有导出结果当作没有事实。默认读取以显式事实为主，可选的推导放入独立结果字段。对依赖推导的强制上下文，无法验证时继续 withholding。输出包括结论、`asserted|derived`、规则 ID/版本、定义摘要、执行 ABI、图 Revision、前提 Node/Edge ID 与各自修订或历史快照引用。Trace 记录依据和预算，能复核当时返回的知识；复核依赖仍可获取的输入快照/历史，失效时报缺证。v1 只做请求内推导，变更和回退后无物化事实残留。规模证据确立后再评估可重建缓存。

阶段 3A 先明确显示现有 `contradicts` 及确定性约束失败。需要保留并比较同一主体的多个值时，阶段 3B 引入上表的显式声明记录，按 `(pool_uuid, subject_node_id, property_id)` 分组，再判断语境相容、有效期重叠和声明状态；单位先归一化比较。无法建立同一主体或适用条件无从确定时，返回待确认的潜在冲突。硬约束违规由写入校验处理，两个各自合法的独立声明也可能互相冲突，应保留双方证据。如额定功率与实测功率、不同型号、不同时间且口径不同的值，不自动判冲突。输出待核查证据和规则，保留并列事实，不自动裁决或将推导写为事实。缺边、缺证据或适用范围不明标为未知。作用于 Skill 的实质冲突仍遵守 `complete=false` 约束。

## 6. Correction 驱动的演化及授权边界

| 类型 | 建议流程 | 示例 |
|---|---|---|
| Instance Correction | 保留现行 Correction Node，作用在具体实例或指导。按当前产品策略处理状态，若涉及受约束事实写入，仍通过 Core 校验。 | 修正某台设备条目的功率数值，引用该设备规格。 |
| Semantic Correction | 从事件与反例形成 Proposal，目标是类型、属性、量纲或其他定义。 | 将额定功率的允许单位限制为功率单位。 |
| Relation Correction | 提案引用谓词和端点规则，列出存量违规或受影响查询。 | `dc.installedIn` 只允许 Server 指向 Rack。 |
| Inference Correction | 提案引用规则版本，提供正反样例与被误推导的案例。 | 机柜位置可用于推导所在房间，但不能替代功率与容量输入。 |

演化顺序为**记录 Observation → 选取可复用约束 → 提交候选 → 定义校验与影响预览 → 独立审查 → Owner 授权 → 发布不可变版本 → 每池另行激活**。Candidate 冻结 base digest、规范化差异、目标 ID、Correction 及证据版本/摘要/披露范围、复现样例、正反例、受影响绑定和验证结果。审查与授权分别记录同一候选 Digest、基础版本、测试证据、约束变弱说明和范围，重基或编辑后失效。偶发纠错不自动演进为通用规则，`active` Correction、普通 UI token、角色字段、用户自报 session_id 都不授权发布。提案被删改也不改变生效版本。

**强制模式的信任前提。** 首选离线 owner 命令/受保护密钥进行发布和绑定授权，发布签名覆盖规范包、执行 ABI 和隐含操作符语义，激活授权覆盖 Pool UUID、旧绑定代、候选 Digest、预检图 Revision、迁移方案摘要和新的单调绑定代。授权、校验器、运行配置、不受回滚影响的激活记录、SQLite 写入和备份恢复路径均须隔离在 Agent 能力之外。只有签名文件而 Agent 可改数据库、验证器或授权指针，仍不能满足约束。先验证实际 macOS/Harness 工具和 OS 边界，验证通过可复用受保护的本地进程；验证失败则由 owner 决策是否采用 OS 独立主体、受控写入代理，或者维持未绑定和影子模式。v1 默认无管理发布工具暴露给 Agent，同一 localhost 管理 UI 也需要独立授权通道。确定性校验不能突破托管平台权限。

## 7. 版本、兼容、迁移和回滚

- **版本与评级。** 定义版本、JSON/YAML 格式版本、执行 ABI、图 Revision 和绑定代各自独立。新增可选定义可兼容；重命名稳定 ID、变更量纲、收紧边界、删谓词、改规则语义或使旧结果失效须迁移审查。放宽约束同样显式标记和审批。SemVer 只作提示。兼容报告以结构比较、固定反例、真实 Pool 的只读快照验证及语义输出差异为准。所有存量数据由操作者选择映射，Markdown 内容不自动转换成事实。
- **迁移。** 先发布不可变候选版本，确保备份和内容可验证。对各 Pool 预检分类、迁移映射、违反约束、受影响事实和技能、推导差异与容量。预检绑定旧/新 Digest、池代、快照 Revision 和计划摘要。激活时 writer gate 阻止旧写入器，持锁重验，先迁移实例，再将实例、绑定代和审计一次提交到同一 Pool SQLite。候选定义在 Registry 提前发布并一直保留。SQLite WAL 在多个附加数据库间没有整体掉电原子性，禁止依赖同时更新 Registry 与 Pool 两份活跃指针。 [SQLite ATTACH](https://www.sqlite.org/lang_attach.html#details)
- **崩溃恢复与防回退。** 受保护的授权日志先记录待执行代，Pool 内提交后记录完成标记并核对绑定。若两步之间崩溃，该 Pool 保持不可写，由授权恢复流程按已知的旧/新状态重试同一计划，或按受审恢复记录撤销未完成激活。其他 Pool 可保持各自版本。不可把旧备份里的代当成最新授权。绑错目标、旧计划重放、资料丢失或 Digest 不符必须显式失败。保护日志与 Pool 若分属两个文件，用可检验的恢复协议实现一致性，不承诺跨文件原子。
- **回滚。** 常规回滚是一次新授权和更高绑定代的迁移，先检查本次升级后新增的数据，必要时做逆映射或人工修复后再激活前一版本；历史和新有效记录须保留。无法无损反迁移时阻止自动回滚，分清恢复备份会丢弃哪些变更，由 owner 决定。受引用版本及迁移前后证明不可提前清除。回滚策略永远不赋予 Agent 解除绑定的能力。
- **向后兼容。** 未绑定池与单库继续运行现有 v1 API、文本、JSON 与 Skill 格式。绑定池的版本化交换包携带精确绑定元数据、实例字段和版本引用；定义包可单独携带或由同摘要解析，导入不能发布或激活。旧格式只用于未绑定恢复或受控保留语义字段的明确操作；警告不能替代拒绝。失去绑定声明、碰到旧写入器或版本回放保持阻断。对既有数据/UI 保证按 Pool 选择、Instance Correction 工作流和 Promotion 规则的设计兼容，实际以迁移和负向测试确认。

## 8. Studio 与替代方案

Studio 增加独立 Ontology 导航，默认只读展示有效版本、类型继承 DAG、继承后的属性、Domain/Range、规则、绑定与健康状态。注册与来源文本保留原语言和稳定 ID，UI 与字段诊断复用双语。YAML / JSON 编辑只生成草案，经有界解析（拒绝重复键、歧义标量、别名膨胀、自定义标签和远程引用）后转换为唯一规范 JSON。生成 Markdown 供人阅读，沿用安全渲染，文档不产生第二权威源。

预览按类型、属性、关系、规则列出增删与语义变化，注明收紧/放宽，显示分 Pool 的有权影响计数、Revision、最低兼容写入器与待修复清单。当前池权限不允许读另一池时，由该池授权操作者查看细项，避免通过 Diff、计数、例子或证据间接泄露数据。原 Source 编辑只处理实例，独立节点 Inspector 显示结构化属性、校验状态和显式/推导标记，不能覆盖绑定或发布。管理操作交给独立授权流程，Studio 负责展示结果及待处理状态。

| 方案 | 收益 | 代价、风险及推荐条件 |
|---|---|---|
| **SQLite + 小型声明模型 + TypeScript 确定性校验** | 与已接受架构一致，绑定可随实例事务提交，仍可离线和逐池接入。本地小闭包和字段验证可测试。 | 自有模式与单位范围需要治理，查询、审计和历史版本复杂度增加。限制 v1 词汇、规则与引擎，首选。 |
| 领域代码/配置而无独立版本库 | 最小改动，直接复用算力计算器，适合先做夹具。 | 难共享、审查、锁版本、回滚，代码发版与本体升级耦合。可继续提供经审核的函数，但不作为完整方案。 |
| RDF + SHACL，必要时加 OWL RL | RDF、外部词表和 SHACL 适合标准化交换与验证，OWL RL 有规则化推理路径。 | 需映射现有状态、Pool、修订和证据，开放世界推理不能直接替代本产品必填/闭集写校验；易出现两份权威存储。只有确认对接需求后考虑导出适配或更正式的子集。 [SHACL](https://www.w3.org/TR/shacl/) · [OWL Primer](https://www.w3.org/TR/owl-primer/) · [OWL Profiles](https://www.w3.org/TR/owl2-profiles/) |
| 外部图数据库或独立本体服务 | 可在确定有大图、跨应用治理或部署边界要求时提供专用能力。 | 带来重复持久化、跨系统一致性、权限和运营成本。当前 SQLite 体量与离线目标没有足够理由采用。写入安全边界如需本地代理，问题是保护现有 SQLite 写入，而非改用图数据库。 |

## 9. 分阶段计划与验收（尚未获授权）

每一后续阶段都以 Owner 确认的产品约束及兼容 ACCEPTED ADR 为入口，AEP 独立审查及证据完成后才可使结果成为下一阶段依赖。预算数值须在试点测量后确认，首轮以现有检索上限为回归约束。

| 阶段与依赖 | 交付与可观察验收 | 关键回归 / Adversarial Test Cases |
|---|---|---|
| 0 · 决策与边界验证（依赖本报告审查） | 对一个授权的合成算力池和第二合成领域确认首批词汇、单位与数据合格边界。确定 macOS/Harness 实际权限矩阵与授权根。冻结最小契约与基线结果。 | 普通 Harness 工具能力无法修改发布定义、有效绑定及已受管库文件；未验证时继续影子。分两个 host profile 检验原型模式与受管模式。 |
| 1 · 只读版本与影子验证（依赖 0） | 同一发布格式的 YAML/JSON 得到同摘要；拥有者可预览 Pool 并区分未知、违规与不兼容。原本的 API、文本、体量基线仍可复核。 | 类型继承环、菱形属性冲突、重复键、违规单位、非有限/溢出、禁用指令、缺规则、未知 ABI、缓存错版本、影子超时，不修改原图。 |
| 2 · 受管写入与单池迁移（依赖 1 和已实证的权限边界） | Core 对 Harness、Studio、Source、复原、晋升路径一致执行。7 kW 可接受，7 kWh 与非法 Domain/Range 拒绝，无部分写入。两个 Pool 共享定义且实例隔离，未绑定 Pool 保持兼容。 | 所有写入路径、变更类型、删除下限、假装未绑定、旧写入器、过期预检/并发 Agent/Studio、不同池同 ID、注入事务中断、激活崩溃恢复、恢复前受管备份但缺绑定行、复制/重指 Registry 文件、重复 UUID、保护登记不可访问、迁移后新增事实回滚、同/异版本 Promotion 与证据作用域。 |
| 3 · 有界语义检索和推导（依赖 2） | 3A：通过父类型查询命中子类，指定谓词遍历，受控规则返回独立推导事实及版本与依据，报告已有显式冲突。3B（依赖 3A 的追溯契约）：保留两个各自合法的竞争声明，能按语境、有效期、单位及证据对比。算力公式用固定数值 oracle；基线 Skill/Correction 与预算回归。 | 循环、扇出、禁用/草案前提、缺依据、跨池重名、失效 cursor、缓存污染、维度相同角色不同、上下文不同表面冲突、预算耗尽与完整性断言。真实 Harness 以离线工具调用验证。 |
| 4 · Evolution 和 Studio（依赖 2 的授权能力及 3 的推导合同） | 双语 UI 中查看和预览影响，提案与审查、授权、发布和激活全链路可追踪。一个数据池绑定新版本，另一个维持旧版本，旧版本可沿新授权回退。 | Agent 越权修改/删除/解除绑定，伪造来源或人工身份，跨库证据泄露、授权后更改候选、过期签名或旧代重放，YAML 资源限制、安全预览和无权限 UI。实浏览器走查、重启、离线回归与失败注入。 |

## 10. Human Authority Boundary assessment 与决策请求

**Boundary crossed** YES。涉及长期抽象、持久状态和恢复、通用写入／检索契约及 Agent/人类权限。**Existing authorization** 本轮限 discovery/design。现有 [ACCEPTED ADR](ADR-20261126T140800Z-approved-architecture.md) 授权 SQLite、TypeScript、本地及有界检索等方向。**Approval evidence** PENDING。建议在 [Issue](../ISSUES/ISSUE-20261211T065757Z-ontology-discovery.md) 草案条款与本 ADR 一并审议：

1. 是否批准单可绑定本体、专用受限规则、先从一个算力 Pool 和少量词汇起步。建议以额定功率、物理位置、PUE 既有区分和两条测例开始，通用推理延后。
2. “Agent 不可绕过”适用于哪些部署和工具能力。建议把实际受保护的写入单位、owner 离线权威和隔离验证作为强制模式必要条件。若有同 UID 非受控写路径，决定是否授权引入最小 OS 边界。
3. 允许未标注历史内容保留、只对结构化声明施加强制的覆盖语义，还是要求特定节点类型必须转为结构化事实后才能参与领域工作流。建议按类型定义选择启用，逐池达到合格率后再激活。
4. 如何处置跨版本 Promotion、约束放宽和失效纠错。建议首版同 Digest 自动通过许可流程，跨版本显式映射，放宽须独立审查和 owner 授权；原型的实例纠错审批保留单独决策。
5. 首版接受哪些精度、单位目录、快照规模与延迟阈值，是否有实际 RDF/SHACL 交换对象。建议授权合成夹具测量后决定 SLA，已有资料的事实可信度由具备领域责任的审阅者评估。

## Consequences 与 Unverified Complexity

保留明晰的数据所有权和逐池复原能力。代价是新增强约束需要显式结构化数据，无法保证检查到任意正文中埋藏的事实。改绑定会使受影响检索和写入产生可见版本边界。早期继续允许现有读写接口，同时须明确受管能力和旧客户端兼容行为。

| Cost introduced | Why necessary / failure mode | Coverage / residual |
|---|---|---|
| 定义 Registry 与执行 ABI | 多池共享规则，旧语义可复现。错配或实现变化会改变处置结果。 | 阶段 1 的摘要、可满足性、ABI、缓存与重放测试；真实词汇覆盖度 UNKNOWN。 |
| 绑定状态与授权恢复日志 | 必须将单池图和绑定同事务推进，阻止旧备份授权重放。 | 阶段 0/2 的权限实证、故障注入和单调代。不具备 OS 隔离时禁用强制。 |
| 数据扩展和共享写入耦合 | 集中检查能避免漏掉批量等路径。校验可能拉长持锁时间。 | 阶段 2 全入口验证和尺寸/延迟测试；线上数据时延 UNKNOWN。 |
| 推导追溯 | 分开显示事实/推导，便于复核。历史前提或运行预算可能不足。 | 阶段 3 预算、记录及不完整响应测试；无常驻推理服务或可写推导存储。 |
| 角色、审查和上线操作 | Agent 不得提权及更改现行规则。签名不等同系统文件隔离。 | 阶段 0 权限证明、阶段 4 审批再现。发布通道最终选择及通过证明 UNKNOWN。 |

## Evidence and assumptions

- **CONFIRMED** 仓库基线与可复现的现状见第 2 节和 Evidence。原型暂停条款保留，最新用户明确要求 Ontology 调研及后续依 AEP，记录为该工作项的明确授权范围。
- **INFERRED** 有界 DSL、精确版本绑定和单池事务可以扩展当前架构。定义层的独立版本和受保护写入面是必要新增。
- **UNKNOWN** 尚未实现 Ontology，也没有看到实机权限、业务数据覆盖率、性能或实际模型行为的证据。冲突和后续实证列在 Issue 中。

## Independent review rounds

- **Required** YES，涉及显著架构、权限和验证契约。独立评审本文作为提案，Owner 审批独立于评审。

### 2026-12-11T07:03:54Z · Round 1 · agent:codex-ontology-independent-review

- **Reviewed state** Baseline `c6727a7` and draft SHA-256 `d6ada95044fc3e31bcc5788ea8c0c0a04b60a5200b65dea8cd80678778da6cee`.
- **Scope and procedures** Read BOOTSTRAP authority/review/evidence, accepted ADR, Prototype waiver, requirements DATA/RET/FBK/MUT, Core, Registry, adapters, HTTP, transfer, seed, executable tests and history. Used `git status`, `git rev-parse`, `shasum`, `sed`, `nl`, and `rg`.
- **Material findings** F1. The model lacked identity/context/evidence fields for independently recorded competing claims despite promising comparisons. F2. The design lacked a protected enrollment and identity check before treating a missing binding as legacy/unbound. An additional nonmaterial note requested explicit Core-owned system relationship endpoints.
- **Limitations and residual risks** Design review only. Runtime enforcement, target permissions, business data and scale were not independently verified. No implementation authority.
- **Evidence** [Baseline](../EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md) plus exact reviewed digest above.
- **Open material findings** 2.
- **Disposition** `CHANGES_REQUIRED`.
- **Prior-round resolution** FIRST ROUND.

### 2026-12-11T07:03:54Z · Round 2 · agent:codex-ontology-independent-review

- **Reviewed state** Baseline `c6727a7` and amended design SHA-256 `c1ddd869587f5abc3da3a89488b415b20daf96eaca93d16b1e7594097cd65268` before appending the review records.
- **Scope and procedures** Review of Architecture Discovery & Design against all requested deliverables. Ran `shasum -a 256 ADR/ADR-20261211T065757Z-ontology-layer.md`, `sed -n '37,103p;115,130p' ADR/ADR-20261211T065757Z-ontology-layer.md`, and `git diff --check` (exit 0), and carried forward direct baseline inspection from Round 1. Untracked draft content was read directly.
- **Prior-round resolution** F1 resolved by the staged claim representation (§3), scope and comparison (§5), and 3A/3B gates (§9). F2 resolved by protected handles and durable enrollment (§4) and explicit identity/location/restore and authority-loss tests (§9). Reserved relationship semantics now remain Core-owned (§3).
- **Limitations and residual risks** Ontology runtime, privilege enforcement on the target host, business data migration and scale remain unverified. Owner authority and separate future implementation review still required.
- **Evidence** [Baseline](../EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md) plus exact reviewed digest above.
- **Open material findings** 0.
- **Disposition** `APPROVED`.

## Status history

| UTC time | From | To | Actor | Reason |
|---|---|---|---|---|
| 2026-12-11T06:57:57Z | NONE | PROPOSED | agent:codex-ontology-discovery | Owner 指示进行 Architecture Discovery & Design，提交审查。 |
