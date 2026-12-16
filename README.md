# Domain Memory Studio

本地单用户知识图谱原型：SQLite 是浏览器编辑器和 DeepSeek Harness 插件共享的数据源。内置算力中心示例、`SKILL.md` 知识、纠错候选和确定性负载测算。示例数值为合成数据，不能用于施工设计或专业报价。

只想试用新功能时，直接按下文的[算力中心领域校验](#算力中心领域校验)启动隔离示例。

## 安装与启动

需要 macOS/Linux、Node.js **24.9 或更高版本**及 npm；Harness `0.2.2-rc.5` 随项目依赖安装。当前版本是发布候选版。首次安装会下载较多依赖。

```sh
npm ci
npm run init
npm run editor
```

初始化创建 `.domain-memory/graph.sqlite` 和 `.domain-memory/harness.yml`；再次运行会保留已有数据和配置。编辑器启动后会创建仅当前用户可读取的临时地址文件，并打印文件路径和 macOS 打开命令；在另一个终端执行打印出的 `open "$(cat …)"` 命令即可打开浏览器。Linux 可用 `xdg-open "$(cat …)"`。启动输出不包含 token；关闭终端进程或按 Ctrl-C 停止。可通过 `DOMAIN_MEMORY_HOME` 指定独立数据目录，通过 `DOMAIN_MEMORY_PORT` 指定端口。编辑器重启会生成新地址；旧地址失效。

页面上可点击关系图或键盘可访问的节点列表，编辑标题、内容、状态及适用范围；也可以创建和删除节点、添加和移除关系。删除节点会同时移除其关联关系。保存发生版本冲突时刷新后重试。技能内容是标准 `SKILL.md` 格式的 Markdown；节点类型、关系和修订均存入 SQLite。

## 工作台使用

右上角「中文 / EN」可即时切换界面语言；偏好保存在当前浏览器的 localStorage，首次默认为中文。切换不翻译池名称、节点内容或历史记录，也不会保存编辑。

左侧按 `contains` 展示可折叠的导航层级，可按类型过滤和搜索；中央图谱依据 `contains` 自动布局。已绑定且没有导航边时会借助语义边排列节点，虚线标识其他语义关系。拖动节点、滚轮缩放、拖动画布，并使用“适应画布”或“重新布局”调整视图。选择节点后在右侧编辑 Markdown、状态和适用范围；纠错节点分别编辑历史错误与当前指导。关系区显示直接入边和出边，并支持添加或删除关系。图谱最多显示 1,000 节点和 5,000 条关系，超出时页面标注截断。

底部数据源面板显示当前 SQLite 和 Harness patch 中的路径及其一致性；这只是配置路径比较，不代表 Harness 已连接或模型在线。默认读取数据库目录下的 `harness.yml`，多池时比较 Registry 目录中的配置和 Registry 路径；可用 `DOMAIN_MEMORY_CONFIG` 指定实际使用的 patch 绝对路径。Activity Log 读取 SQLite 的持久化修订记录。Retrieval Trace 记录插件成功执行 `memory_search`、`memory_expand`、`memory_read` 返回的节点 ID、修订和结果大小，最多保留 500 条；不记录查询正文，也不表示模型遵循了内容。多池记录包含调用方提供的 Session ID，记录失败不会中断检索。页面每五秒轮询，未保存编辑会保留并以原修订检查冲突。

## Harness 集成与演示

在项目根目录，以独立的 Harness 数据目录和初始化生成的插件配置启动。以下实际模型调用会使用你自己配置的提供商和额度，可能产生费用；只有你决定运行时才执行。请先按 Harness 提供商说明配置凭据和模型，勿将凭据提交到仓库。

```sh
export DSH_HOME="$PWD/.domain-memory/harness-home"
./node_modules/.bin/dsh --profile headless --patch "$PWD/.domain-memory/harness.yml" \
  '使用领域记忆查询算力中心负载测算方法，并说明需要哪些输入。'
```

也可将同一 `harness.yml` 配置到支持 patch 的 Harness profile。插件注册 `memory_ontology`、`memory_search`、`memory_expand`、`memory_read`、`memory_create`、`memory_edit`、`memory_link`、`memory_unlink`、`memory_delete`、`memory_trace`、`memory_feedback` 和 `memory_estimate`。写操作使用最近一次搜索/展开返回的 `revision` 进行乐观并发检查。`memory_feedback` 创建待用纠错并关联目标节点；可信本地模式下可通过 `memory_edit` 将纠错设为 `active`。纠错的历史错误记录与有效指导分开保存；Skill 读取只返回有效指导。

演示纠错复用：

1. 启动编辑器，选择已生效的示例“整机功率纠错示例”，查看或修改“内容”中的当前有效指导及“历史错误”中的旧错误，然后保存。适用范围 `all` 表示适用于全部相关读取；其他范围须在读取时提供匹配上下文，否则读取会标为未完成。
2. 重新启动 Harness 的新会话，用 `memory_search` 搜索“负载”，再用 `memory_read` 读取 `estimate-load`。返回中应包含该纠错的 ID、修订和内容。重新启动编辑器或 Harness 后，SQLite 内容仍在。
3. 通过 `memory_estimate` 输入 8 台、每台整机 7 kW、其他 IT 负载 4 kW、PUE 1.25、运行 1000 小时，结果为 IT 负载 60 kW、设施负载 75 kW、能耗 75000 kWh；设计容量系数没有提供时，容量明确为未知。

这不保证模型会遵守检索内容。`memory_read` 对未解析的适用范围或冲突返回 `complete: false`；空间不足时不静默截断必需上下文。

## 测试与数据交换

```sh
npm test
npm run export -- "$PWD/.domain-memory/graph.sqlite" "$PWD/domain-export"
npm run import -- "$PWD/restored.sqlite" "$PWD/domain-export"
```

这些 JSON v1 命令仅适用于未绑定池。导出目录必须不存在，导入目标必须为空。交换目录包含带版本的 `manifest.json` 和每个节点的 Markdown 内容，技能保存为 `SKILL.md`。导入检查节点 ID、关系、导航环和路径，失败时回滚。当前格式尚不支持技能附属二进制资源；请先自行备份 SQLite 文件。

## 算力中心领域校验

第一版只校验明确提交的领域字段与关系。普通记忆无需类型。通过校验只说明这些字段满足规则，不能证明正文、设备参数或证据属实。绑定必须显式执行。打开旧数据库、启动 Studio 或绑定 Harness Session 都不会启用本体。

### 在隔离目录中演示

在仓库根目录运行，先确认 `node --version` 为 24.9 或更高。首次安装依赖用 `npm ci`。示例只接受新建或空目录，生成两个独立的合成 Pool、一个 Registry 和一个本地 Harness patch。无需执行旧版 `npm run init`，也无需更改 Desktop 配置。

```sh
DEMO="$(mktemp -d)"
echo "$DEMO"
node scripts/ontology.ts demo "$DEMO"
DOMAIN_MEMORY_REGISTRY="$DEMO/registry.sqlite" DOMAIN_MEMORY_PORT=4327 \
  node src/server.ts "$DEMO/pools/dc-test.sqlite"
```

在另一个终端执行服务打印的 `open` 命令。服务重启会生成新的启动地址。希望保留合成数据时，可将 `DEMO` 改为一个新的持久目录的绝对路径，重启只需最后一条启动命令。

1. 选择 `dc-test` 中的 “测试服务器 01”。检查器显示 `computing-center` v1.0.0，展开“查看规则”可查看约束和 SHA-256。初始额定功率为未知。独立节点页也可编辑。
2. 填写 `7` 和 `kWh` 后保存。应保留输入并标出 `UNIT_DIMENSION_MISMATCH`，池 Revision 仍为 7。将单位改为 `kW` 后保存。Revision 变为 8，规范值显示 `7000 W`。也可以输入 `7000 W`。
3. 在第二个终端进入同一仓库，将下方参数替换为第一步打印的目录。真实 Harness 的 `sdk-minimal` 会启动一个临时配置的进程，读取 `server-1`、用明确输入执行示例计算、尝试写入错误单位并重新读取。它只在合成池记录 Session 和检索轨迹，不需要模型或凭据。

```sh
node tests/harness-ontology-demo.mjs "/替换为上面输出的目录"
```

4. 对比输出中的 `read.semantics`、`read.ratedPowerW`、`rejected` 和 `unchangedRevision`。停止 Studio 后使用相同目录重新启动，重复上面的命令。首次尚未填写功率时，示例计算的 `missing` 应包含 `wholeServerPowerKw`。
5. 查看“原始表格摘录”和“核对功率单位”中的原始错误。切换到 `plain-test`。同名 `server-1` 是独立的普通 Skill，未绑定规则，也没有额定功率输入框。

### 显式预检及启用已有 Pool

先用副本演练。选择**具体 Pool 的 SQLite 文件**，不要传 `registry.sqlite`。预检使用只读连接，列出当前 Revision、现有绑定、候选摘要、节点计数和违规列表。不会从已有正文提取属性。

```sh
POOL="/absolute/path/to/pools/example.sqlite"
node scripts/ontology.ts preflight "$POOL"
```

`active` 非空表示已经启用，无须重复操作。退出码 2 表示预检发现不合格数据，1 表示命令或存储错误。检查 `violations` 中的端点、字段和实际值，通过编辑器或一次完整 Source 修改修复后再预检。仅在决定启用、`active` 为 `null` 且 `violations` 为空时，停止旧版写入进程，用上一步的 **revision 和 candidate.digest** 执行下面的命令。

```sh
printf 'revision: '
read -r REVISION
printf 'candidate.digest: '
read -r DIGEST
node scripts/ontology.ts enable "$POOL" "$REVISION" "$DIGEST"
```

按提示粘贴预检的数值与摘要。工具会先在同目录的独立 `ontology-backup-*/before.sqlite` 中创建并检查一致性备份，再在目标库的写事务内核对 Revision、摘要和最终数据。绑定只推进一次 Revision，`generation` 是启用时的池 Revision。旧页面需重新加载。失败不会写入半套绑定或正常历史。请保存成功输出中的 `backup` 路径。

启用后只使用本轮及兼容版本的写入程序。旧客户端通过新版入口省略整个 `semantics` 可以保留原值。旧版可执行程序直接打开 SQLite 不受新版校验保护。本轮没有自动解绑或降级。需要回到启用前时，停止所有写入，单独保留当前库及其 WAL 文件，先在新路径验证备份，再由操作者决定是否切换到备份副本。备份不包含启用后的修改，切勿直接覆盖运行中的数据库。

### 工具和交换格式

- 多池模式先 `memory_pools` 查看摘要，用 `memory_bind` 选定 Session 范围，随后 `memory_ontology` 按需返回该池的 `revision`、`ontology`、`definition`。单库模式省略 `session_id` 和 `pool_id`。Studio 对应接口为 `GET /api/ontology?pool=dc-test`。
- `memory_create`、`memory_edit`、`memory_feedback` 支持可选的 `semantics` 对象。下例是新建节点的参数。请使用实际 Session 和最近一次返回的池 Revision，更新已有节点使用 `memory_edit` 并提供 `id`。

```json
{
  "session_id": "demo", "pool_id": "dc-test", "expected_revision": 8,
  "kind": "fact", "title": "合成服务器 02", "summary": "铭牌示例", "body": "仅用于验证",
  "semantics": {"type": "Server", "properties": {"ratedPower": {"value": 7, "unit": "kW"}}}
}
```

- `memory_read` 返回原始字段和只读 `node.ratedPowerW`。未知功率写作 `"properties": {}`，读取规范值为 `null`。计算器仅接受显式输入，未知时省略 `wholeServerPowerKw`。不允许用空对象、空类型或变更 kind 清除已有结构化数据。已知值首版只能替换为合法值。
- `Server` 继承 `Equipment` 的可选额定功率。必须为正有限数，按十进制移位换算到 W，结果须在有限 Number 范围内。`Rack` 没有此属性。`memory_link` 使用 `from`、`to` 和 `type: "installedIn"`，仅允许 Server 指向 Rack。`contains` 只用于导航。核心边 `corrected_by` 和 `supported_by` 的目标分别要求 Correction 和 Evidence。
- HTTP 校验错误返回 400。Harness 返回 `isError: true`，`error.message` 为可解析 JSON。检查 `code`、`path`、`actual`、`expected` 和 `ontology`。遇到 `STALE_REVISION` 应先读回最新版本，人工合并后再试。若规则文件丢失、摘要或格式错误，接口报告 `ONTOLOGY_UNAVAILABLE`，Studio 可检查原值，写入和受管导出均停止。修复原版本文件后重试。
- 未绑定池继续使用 Markdown v1 和 JSON v1。已绑定池的 Markdown/TXT v2 在头部增加完整的 `ontology` 引用，在节点 JSON 行保留 `semantics`，关系仍在 `domain-memory-edges` 中。仅编辑正文时保留元数据。预览和提交都验证最终图。更改绑定、遗漏已有类型、重复 JSON 键、未知字段和有损降级会被拒绝。
- 首版不支持受管池 JSON v1 导入导出、旧单库迁移工具导入受管池或跨版本映射。受管源只能晋升到相同摘要的目标池，目标保留原始结构化值、来源池、节点 Revision、规则身份和证据。未绑定源的普通文本仍可显式晋升。

## 安全与已知限制

- 这是本地单用户原型。编辑器仅监听回环地址，检查 Host、Origin 和随机令牌；启动地址保存在权限为 0600 的本地临时文件中，服务退出时删除。**同一操作系统用户下具有进程、终端或浏览器访问能力的程序可能获得令牌或直接改写 SQLite**，这些措施不是经过认证的人类身份或进程隔离。不要在共享机器、非可信工作区或包含敏感数据的环境中使用。
- 插件目前依据配置文件中的数据库路径启用；未实现同一 Harness 宿主内基于工作区的自动授权隔离。请只在单用户、单工作区的独立 Harness 配置中启用。
- 纠错适用性只支持 `all` 和简单文本匹配；不确定或冲突时需要人工判断。恢复历史版本、复杂批量事务和完整来源/审批身份尚未实现。
- 本地自动化测试覆盖 HTTP 编辑 API、SQLite 持久化及两个真实 Harness 进程之间的 Skill 编辑和纠错读取；没有进行付费模型调用，不能据此宣称模型实际调用工具或成功遵守纠错。DOM 回归之外，已用真实 Chrome 无头进程验证领域编辑、新标签页、冲突和重启后的读取。验证范围见 [VERIFICATION](VERIFICATION.md)。尚未完成完整性能、安全及全部产品需求验收。
- 首次 Prototype 的 AEP 强制流程和独立审查门禁已由项目负责人暂停；仓库内既有 BOOTSTRAP、ADR、ISSUES、EVIDENCE 和 HANDOFF 文件作为历史保留。产品需求以 `PROJECT_SPEC.md` 为参考。本项目不使用 memoryd。

### 多记忆池（隔离启用）

多池模式需要单独准备 Registry；现有单库配置和正在运行的服务不会自动改变。先停止任何会写入迁移源的进程以取得业务上稳定的快照，然后**对副本或经授权的源**执行：

```sh
node scripts/migrate-pools.ts /absolute/path/graph.sqlite /absolute/path/new-workspace/registry.sqlite
DOMAIN_MEMORY_REGISTRY=/absolute/path/new-workspace/registry.sqlite node src/server.ts /absolute/path/graph.sqlite
```

迁移使用 SQLite 在线备份生成 `legacy-backup.sqlite`，再从备份复制到 `pools/computing-center.sqlite` 并注册；源不会被覆盖。已完成的迁移可重复执行。登记前会检查备份快照的核心关系并拒绝受管源。校验失败清理暂存文件，异常中断留下的旧文件不会被覆盖。回滚可停止新服务并继续使用原始单库配置，备份亦可用于恢复。不要将这些命令指向演示运行时，除非另行授权。

多池 Harness 配置将原有 `database` 替换为绝对路径 `registry`；使用独立 patch 和 DSH_HOME，勿修改现有 Desktop 配置。`memory_pools` 返回浅层领域描述；模型根据任务选择池，通过 `memory_bind(session_id, pool_ids)` 显式绑定，`memory_scope` 查询范围。每次检索或修改必须提供 `session_id` 和一个已绑定的 `pool_id`；多池查询逐池执行，结果带 `pool_id`。无匹配领域时应保持空范围。池类型、领域和关联共享池是元数据，关联关系不会自动扩大读取范围。`memory_promote` 仅显式复制独立池节点到同领域共享池或全局池，创建关联证据节点，纠错候选保持 pending。Studio 的选择只影响浏览器请求，不改变绑定。

Session ID 由调用方提供并应对每个真实 Agent/Session 保持唯一；它不是经过认证的身份。绑定记录及其时间仅反映实际调用过绑定工具的记录，并不代表进程仍在运行。多池是可信本地单用户的逻辑隔离，不提供对恶意 Agent 的安全隔离。多池模式不自动调用模型，路由依靠模型读取元数据后显式选择。

## 节点页面和文本图谱

在 Inspector 选择节点后，可用“新标签页阅读 / 编辑”打开独立页面。页面地址包含 Pool ID 和 Node ID；新标签页继承原标签页的本地会话 token，token 不放入地址查询参数。节点页支持阅读、编辑、分栏实时预览、Markdown 表格和代码块高亮。编辑时显示未保存状态；关闭或重新加载前会提示。节点或池被其他人/Agent 修改后会提示刷新，保存使用池 Revision 检查冲突。Studio 通过现有轮询显示已保存的更改。

在工作区切换“图谱视图 / 文档视图 / 源码视图”。文档视图从 `contains` 关系生成层级，重复引用的节点只定义一次；可全文搜索并展开、折叠。源码视图可以编辑、预览差异并保存；导入 Markdown 也使用同样的校验和差异预览。删除节点或关系须单独确认。若 Revision 已变化，请先复制未保存的文本，再重新加载并手动合并。三个视图均以 SQLite 为准；文本文档只是交换格式，不会在后台作为第二套数据保存。

工具栏可导出单节点 Markdown、整个池 Markdown 和 TXT（TXT 内容与 Markdown 格式相同）。Markdown v1 格式使用 UTF-8：开头的 `domain-memory` 代码块是 JSON 元数据，包含 `version`、`pool_id`、池 `revision` 和 `scope`；每个 `## Node` 下的 `domain-memory-node` JSON 行保存节点 ID、类型、标题、摘要、状态、适用范围与节点 Revision，其后的 `~~~markdown` 块是节点原始正文。实际分隔符可能使用更多 `~`，以避免与正文冲突。正文含 CRLF 或 CR 时，元数据中的 `body_eol` 记录逐行换行格式，使浏览器编辑后仍可无损恢复；新增换行默认使用 LF。最后 `domain-memory-edges` JSON 数组保存每条关系的 `source`、`target`、`type`。编辑现有节点时保留 ID 和 Revision；新增节点需提供唯一 ID、全部元数据并将节点 Revision 设为 `0`。引用不存在的节点、重复 ID/关系、层级环、错误格式和过期 Revision 均会阻止提交。不要修改 Pool ID；单节点导出用于阅读，整池导出用于重新导入。

该格式保留当前节点、正文、身份、修订和关系；它不包含完整修改历史或检索日志，不替代 SQLite 备份和现有 JSON 数据交换流程。未修改的同池导出重新导入不会生成新 Revision。
