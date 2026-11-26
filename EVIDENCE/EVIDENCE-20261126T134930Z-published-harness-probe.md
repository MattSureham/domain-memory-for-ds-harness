# EVIDENCE-20261126T134930Z-published-harness-probe — Published runtime probe

## Metadata
- Captured 2026-11-26T13:40Z–13:49Z, agent:codex-published-probe; base HEAD `8976d26950b1b156fa56670f4ca157c67fb2bb87`, main, unrelated untracked `.DS_Store`. Issue [technical discovery](../ISSUES/ISSUE-20261126T120500Z-technical-discovery.md). Mac Darwin arm64; disposable `/tmp/domain-memory-probe-20261126`; no product dependencies or global configuration changed.
- npm registry `npm view @deepseek-ai/dsh versions --json` listed only rc/alpha versions through `0.2.3-alpha.2`. `npm view @deepseek-ai/dsh version dist-tags --json`: latest/next `0.2.2-rc.5`, alpha `0.2.3-alpha.2`. This selects an exact published release candidate for investigation, not a stable release or final supported-version decision. Registry data is time-sensitive.
- `npm view @deepseek-ai/dsh@0.2.2-rc.5 engines dependencies bin dist.tarball --json`: Node `>=24.9.0`, CLI `dsh`, matching official packages. Existing local Node was `v22.22.0`, pnpm `11.15.1`.

## Environment setup
- Initial `npm install --prefix /tmp/domain-memory-probe-20261126 --no-audit --no-fund node@24.22.3 pnpm@11.28.5` stalled while downloading the Node binary and was terminated; no success claimed. Downloaded `https://registry.npmmirror.com/node-bin-darwin-arm64/-/node-bin-darwin-arm64-24.22.3.tgz`, exit 0. SHA-512 base64 matched npm registry integrity `tjsyoDGM6Y6egt+h/tWxm53rQpAjCqiIDce/3YxdEgAQXlZDiO3uqVAT7G8f4k6lMVrso5+bh5PQ1phZFzuPZA==`; extracted locally; `node --version` returned `v24.22.3`.
- `PATH=/tmp/domain-memory-probe-20261126/node/bin:$PATH npm install --prefix /tmp/domain-memory-probe-20261126/runtime --registry=https://registry.npmmirror.com --no-audit --no-fund @deepseek-ai/dsh@0.2.2-rc.5 pnpm@11.28.5` exited 0, `added 677 packages in 1m`. Local install also wrote npm cache outside the project; no global package or system config modified. With local Node/bin on PATH and isolated DSH_HOME, `dsh --version` returned `0.2.2-rc.5`. This is not a source build. The install lockfile resides only in temporary runtime; npm dependencies are not a product lockfile.

## Procedure and output
- Published runtime docs under its package provided the local absolute-path patch shape and `defineTool` registration. The [probe fixtures](fixtures/harness-probe/) are disposable evidence, not product code. Reproduce after installing the same runtime and Node in isolated directories: `python3 EVIDENCE/fixtures/harness-probe/run.py /tmp/domain-memory-probe-20261126/runtime /tmp/domain-memory-probe-20261126/node`. The script copies the plugin beside installed packages for module resolution; creates separate temporary homes, workspaces and patch files; boots actual `dsh --profile sdk-minimal`; runs no model request; closes stdin and observes shutdown. Scripts create disposable files; inspect before running.
- Executed above command, exit 0. Exact concise output:
```text
workspace-a exit 0
PROBE_PLUGIN_APPLY
AUDIT {"tool":true,"entry":true}
PROBE_SCHEMA true
PROBE_ASSEMBLY true true
PROBE_EXECUTION {"results":[{"callId":"probe-call-1","result":{"isError":false,"content":[{"type":"text","text":"PROBE_RESULT"}],"value":"PROBE_RESULT"}}],"additionalContexts":[],"concluded":false}
PROBE_PLUGIN_DISPOSE
workspace-b exit 0
AUDIT {"tool":false,"entry":false}
PROBE PASS: configuration-level isolation; no model or same-host workspace gate tested
```
- Fixture SHA-256: plugin `e334984bb3d38d8f36e813f41b633a5feea1c5f39917c212d12b002306a2d8bd`; audit `ffcad6c2aa6dcc222b9da2c435fc349a2a789f359bc52d13e04fb6cafc284122`; runner `3f6ea3892ee224e5d6995fb1f8d96bcf19451cda113581f85d54075a8388fbbf`.

## Interpretation / limitations
- CONFIRMED: published runtime actually loaded the patch plugin, registered its tool, included tool schema and marker in assembled model-facing prompt, programmatically executed the registry's normal batch pipeline and returned a value, and ran plugin cleanup on process shutdown. A separately configured second process/home/workspace without the plugin had neither schema nor marker. The default `sdk-minimal` profile is not a sandbox guarantee; check actual permissions before any real model run.
- UNKNOWN / NOT RUN: actual model request/tool call, same-process multi-workspace isolation, real user approval authentication, unloading while host remains running, restart persistence, plugin package distribution, token/cost behavior and clean machine installation. Two-process configuration separation is not proof of per-workspace isolation in one host. No quota consumed or model behavior claimed. Actual DeepSeek demonstration requires owner-approved provider/budget per specification. Prior failed source fetches remain historical and no complete source checkout is claimed. Temporary downloads and homes may be deleted; fixtures plus public npm packages are the durable reproduction path.

## 2026-11-26T13:51Z — Additional disposal check and fixture revision
The initial fixture hashes above identify the first run and are retained as historical evidence; plugin and runner were then revised to call the tool and prompt registration disposers while the host remained alive. The same reproduction command exited 0 and added `PROBE_REMOVED false false` after execution, showing neither schema nor entry remained in the subsequent assembly; `PROBE_PLUGIN_DISPOSE` still appeared on shutdown. This tests individual registration disposers, not unloading the plugin fiber itself while the host continues. Current fixture SHA-256: plugin `732376cf806f5c3f7c6a6574cf9453dea9b4e18300b1ed2c6186088abbdb6599`, runner `2a7524f48656bc397eb329e96434628a985052f6f1a50ea3a749dfd0c06d55bc`; audit unchanged.
- The installed `@deepseek-ai/dsh-scope` README says scoped registries provide visibility isolation but scopes are not a sandbox and arbitrary services remain global. This motivates a same-host test with real workspace/agent identities; two separate homes are not equivalent.

## 2026-11-26T13:53Z — Same-host agent scope probe
Extended fixture and reran the same `python3 EVIDENCE/fixtures/harness-probe/run.py /tmp/domain-memory-probe-20261126/runtime /tmp/domain-memory-probe-20261126/node`, exit 0. It created two actual Harness agents in one `sdk-minimal` host, with distinct session IDs and `meta.cwd` paths; registration of a tool and prompt section happened only in A's setup scope. Raw additional output:
```text
scoped exit 0
SCOPE A true true
SCOPE B false false
SCOPE_A_DISPOSED false false
SCOPES_DISPOSED
SCOPED PASS: agent visibility, not automatic workspace binding or security containment
```
After disposing A's actual agent handle, its scoped schema and entry were absent from its subsequent scope view while the host and B were still running. This demonstrates per-agent registration visibility and lifecycle with two distinct cwd values, not automatic enabling based on workspace identity, distinct workspace storage isolation, adversarial security, plugin-fiber hot unload, or real model usage. Current runner SHA-256 `d3f0230b66f5c7bfa71dfa16abe80c2889d428d320c6651ded27be1de1aa4900`; scoped fixture `3431231c75d27d5128105d9fdf570fc975f24e0b4b59d280ffd76d706c78f38d`; other current hashes unchanged from prior update. Earlier runner hashes refer to earlier runs.

## 2026-11-26T13:54Z — Permission design limitation
Inspection of the installed `@deepseek-ai/dsh-sandbox-local/README.md`, lines 75–83, found the macOS Seatbelt profile described as allow-default with file-write denial and writable-root allowances. The installed sdk-minimal config dump had `sandbox-policy` mode `danger-full-access`. Neither observation proves an isolated browser credential; a readable bearer token in a file is not protected merely by write confinement. Human approval must use a host-owned authenticated channel or another demonstrably isolated capability, and must fail closed when unavailable. This is documentation/config inspection, not an adversarial runtime security test.

## Post-write inspection
A separate invocation read `tail -15 EVIDENCE/EVIDENCE-20261126T134930Z-published-harness-probe.md`, `tail -10 ADR/ADR-20261126T120500Z-product-architecture.md`, `tail -8 ISSUES/ISSUE-20261126T120500Z-technical-discovery.md`, `sed -n '1,22p' HANDOFF.md`, `git diff --check`, and `git status --short --branch`. The actual displayed content included `SCOPE A true true`, `SCOPE B false false`, `SCOPE_A_DISPOSED false false`, and the unresolved host-owned approval limitation; `git diff --check` emitted no errors. The evidence, fixtures and modified records were visible in status. This read does not substitute for independent review.
