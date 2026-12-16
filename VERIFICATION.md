# Prototype verification

Recorded 2026-11-26 UTC using Node.js 24.22.3 and published `@deepseek-ai/dsh` 0.2.2-rc.5. The human technical owner selected a trusted local single-user Prototype and suspended mandatory AEP workflows and independent-review gates for this Prototype.

- `npm test`: 25 tests passed, 0 failed. Covers SQLite persistence, stale writes, bounded graph access, active/inactive corrections, separation of historical errors from guidance, node/relationship deletion, deterministic calculation, import/export, HTTP editing and DOM-based graph create/edit/delete.
- The tests launched two separate real published Harness processes with the native plugin. They programmatically invoked actual registered tools, used the local HTTP edit endpoint to activate a correction and change the Skill, and observed both changes in the second host process. A separate real-host test created, linked, edited, read and deleted a correction through plugin tools. No model request or paid model call was made.
- Clean-directory `npm ci` completed successfully with the lockfile and 650 packages. An isolated clean installation with scripts disabled also ran all 25 tests successfully after the latest source was copied; normal `npm ci` was separately tested without disabling scripts.
- The graphical interface was exercised using jsdom DOM simulation against a real local HTTP server, not an actual browser. A native browser automation attempt timed out. Real browser-specific behavior, production security and full performance acceptance remain unverified.
- `npm run init` successfully seeded the local project database and generated the Harness patch; it preserves an existing database. User data and local configuration under `.domain-memory/` are ignored by Git.
- No adversarial agent isolation or trustworthy human identity is claimed. In this trusted local mode the same OS user and Agent can change the database; see README for scope and security limitations. No production-ready safety or compliance claim is made.

## Multi-Pool Prototype — 2026-11-27

- `npm test`: 28 tests passed, including the original 25 regression tests, a real DeepSeek Harness multi-pool tool exercise, a Studio HTTP isolation test, and a SQLite registry/migration test. No paid model calls were made.
- Temporary SQLite fixtures verified migration of nodes, edges, correction candidates, history, revisions and retrieval traces, repeated completed migration, pool persistence across registry reopen, distinct sessions, a three-pool binding, duplicate node IDs, write isolation, and promotion provenance. The Studio test changes the requested pool and confirms the persisted agent binding is unchanged.
- The existing business demonstration database and Desktop configuration were not modified. Migration was exercised on test data, not on the live business database. Human acceptance should verify a separately authorized copy of the actual database and the desired deployment configuration.
- The multi-pool Harness was exercised in a real local host without model calls. Persistence was tested by reopening the registry; a multi-pool Harness restart and visual browser walkthrough were not independently verified. Session identifiers are caller supplied, not an authenticated boundary. Migration interruption leaves files for inspection and requires retry in a clean directory.

## Document graph and node pages — 2026-12-10

- Automated isolated-SQLite tests cover exact Markdown round-trip (including CRLF, fences and trailing newlines), repeated `contains` references, semantic relations, preview and explicit deletion confirmation, rejected malformed/missing references, cycles and stale revisions, and an injected SQLite failure after writes have begun to verify transaction rollback.
- Local HTTP and DOM tests cover separate pool IDs with identical node IDs, standalone node edits, Markdown tables/code highlighting, language changes, external edits and pool revision conflict checks, document references, source editing and graph API updates. A real local Harness process used its existing tools to read source-edited content; no paid model calls were made.
- Startup security tests verify that the token is absent from startup output, its URL file has mode 0600 and is removed on normal shutdown, and unauthenticated API requests are rejected. Existing tests use the URL file to start a session.
- These tests use temporary databases. They do not migrate or write the active business data. DOM simulation does not substitute for a manual visual review or test every browser's tab/sessionStorage behavior; the latter should be checked on the target browser before business use.

## Ontology 领域校验第一轮 · 2026-12-16

环境为 macOS、Node.js 24.22.3 和锁文件中的 DeepSeek Harness `0.2.2-rc.5`。开发分支 `feature/ontology-validation` 从评估提交 `987e1643555ac4e96cee8c55ba387622ca022785` 创建。开始时工作区干净，远端 main 为 `c6727a7a9067be88a3ac5710ecd5c826a4d7d0ab`。两者只相差五个评估文件。使用本地已安装的依赖，没有变更依赖清单或锁文件。

| 检查 | 结果和证据 |
|---|---|
| 基线 | 未改代码前运行 `npm test`，36/36 通过，节点页约 5.50 秒。[12 月 11 日评估](EVIDENCE/EVIDENCE-20261211T065757Z-ontology-baseline.md) 的两次默认运行均为 35/36，保留该记录。 |
| 最终默认并行回归 | 连续两次 `npm test` 均为 **48/48**，失败、跳过及取消均为 0。总时间约 7.20 秒和 7.22 秒，节点页分别为 5.42 和 5.36 秒。没有延长原节点页超时或改为串行。 |
| 规则与事务 | [Core 测试](tests/ontology.test.ts) 覆盖 7 kW 与 7000 W 等价、1.001 kW、非法单位、非正值、非数、溢出、未知值、继承、已知值丢失、kind 变更、关联端点、原文、纠错和晋升。注入 SQLite 历史写入失败和证据边写入失败，比对前后图、类型、Revision 和历史。两个绑定池使用同名节点，检查作用域、原始单位与来源。 |
| 启用、恢复与交换 | [Core 测试](tests/ontology.test.ts) 和 [交换测试](tests/ontology-exchange.test.ts) 覆盖只读预检、备份比对、绑定推进 Revision、旧编辑、摘要/格式不符、定义文件或绑定行丢失、同 ID/版本内容被替换、旧格式拒绝、Markdown v2 原样往返、批量最终状态、双 WAL 连接导出和 JSON 直接 SQL 恢复失败回滚。 |
| Studio 与 Harness 一致性 | [Studio 测试](tests/ontology-ui.test.ts) 同时使用临时 HTTP 服务、jsdom、Cytoscape 无头图模型及真实 Harness。逐字段比较 HTTP 编辑、Source 预览、Source 提交和工具错误，除工具外层 Pool ID 外响应一致。Source 合法改成 7 kW 后真实工具读到 7000 W。涵盖编辑冲突、换池、停用及重新启用、规则损坏后的只读状态。 |
| 离线原生工具 | [Harness 测试](tests/harness-ontology.test.ts) 用临时 `DSH_HOME` 和 `sdk-minimal` 分别运行多池、单库和新多池 Session。实际注册并调用发现、绑定、定义、创建、修改、关联、反馈、读取和计算工具，检查越界调用、丢字段、未知功率缺输入、重启及拒绝后 Revision。 |
| 真实浏览器 | 使用临时目录中的 Playwright Core 1.61.1 启动独立无头 Google Chrome 159.0.8154.59，操作真实 Studio HTTP 页面。按 [README 演示](README.md#在隔离目录中演示) 验证检查器和新标签页拒绝 7 kWh 并保留输入、语言切换、弹出页认证、改为 7 kW 后保存及刷新、旧检查器冲突、同 ID 未绑定池。重启服务后比对文档，再运行 `node tests/harness-ontology-demo.mjs "$DEMO"`。工具读取 7000 W，拒绝 7 kWh，Revision 保持 8。浏览器走查单独执行，未计入 48 项，项目依赖不需要 Playwright。 |

### 缺陷复现与复核

- 原节点页在保存冲突后强制执行一次轮询，可复现含 revision 的具体错误被“数据已变化”提示覆盖。轮询现在保留保存错误，直到用户修改输入或重新加载。[原测试](tests/node-page.test.ts) 增加了主动触发轮询的断言。该复现解释了观察到的竞态，无法证明旧运行的每次超时都只有这一原因。
- 独立 Agent 对事务、写入和兼容性做了定向只读审查。它用临时数据库复现旧库迁移可直接登记无效快照，并指出停用当前池后旧草稿可能落到同 ID 的其他池。修复后独立复核 8 项定向测试通过。迁移现在先校验实际备份，再发布不同的备份与工作副本，拒绝受管源。停用或切池会清理旧编辑状态和失效的异步请求。
- 复核还发现停用最后一个池会阻止重新启用。Registry 管理操作已与当前池的可用性分开，增加了从零个启用池恢复的 HTTP/DOM 回归。针对错误路径和小数换算的复核也已通过。
- 初次 Chrome 走查发现布局样式覆盖了未绑定池的隐藏状态。修复选择器后在真实浏览器中重测通过，DOM 测试也加载项目 CSS 并检查计算样式。

本次仅操作临时和合成数据。没有在业务库执行预检或迁移，没有修改全局 Harness 或 Desktop 配置，没有请求付费模型。未验证第三方旧版程序直接访问 SQLite 的行为、恶意本地用户隔离、真实业务库覆盖率、超大图性能或其他浏览器。完整架构评估保持 `PROPOSED`。
