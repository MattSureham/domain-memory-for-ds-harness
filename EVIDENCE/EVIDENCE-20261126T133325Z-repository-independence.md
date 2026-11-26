# EVIDENCE-20261126T133325Z-repository-independence

- Captured 2026-11-26T13:33:25Z onward by agent:codex-memory-boundary; base `6485cef` plus pre-existing uncommitted records. Owner explicitly directed independence from memoryd, removal of the local adapter and preservation of history. Linked [issue](../ISSUES/ISSUE-20261126T133325Z-repository-independence.md).
- `rg -n -i 'memoryd|memory_retrieve|shouldabstain' --glob '!EVIDENCE/**' --glob '!ISSUES/**' .` before removal found AGENTS.md adapter, an explicitly historical checkpoint entry, and the specification's runtime exclusion. Historical issue/evidence records were retained. No instruction requiring a call or installation was found in other current repository files.
- Following the write, a separate invocation `cat AGENTS.md && rg -n -i 'memoryd|memory_retrieve|shouldabstain' --glob '!EVIDENCE/**' --glob '!ISSUES/**' . && git diff --check && shasum -a 256 AGENTS.md` exited 0. Actual bridge content:
```
# Agent discovery bridge (AGENTS.md)

This repository formally adopts the Agent-Native Software Engineering Protocol. This file is a host-specific discovery bridge: it exists so a fresh participant receiving only an ordinary task request can locate the repository's governing protocol. It carries no protocol authority, overrides nothing, and grants no scope, role eligibility, review approval, or exemption from evidence, review, and handoff duties.

Before any task implementation in this repository:

1. Read [`BOOTSTRAP.md`](BOOTSTRAP.md) completely and follow its start-or-resume procedure. Recover project authority and durable state from the repository — [`PROJECT_SPEC.md`](PROJECT_SPEC.md), accepted [`ADR/`](ADR/) records, executable contracts/tests, [`EVIDENCE/`](EVIDENCE/), then [`HANDOFF.md`](HANDOFF.md) — not from the session prompt or prior conversation.
2. If `BOOTSTRAP.md` is missing or unreadable, stop and report the condition instead of improvising rules or continuing from memory. Manual recovery by a participant with repository access remains possible; it is not a passing automatic-activation result.
3. This declaration governs the repository rooted at the directory containing this file, and only a session whose working root lies inside that repository. If you reached this file from a different working root — for example while exploring a nested directory from an unadopted root — treat it as that repository's own adoption signal, not as authority for your current scope: stop and report that your working root has not adopted the protocol instead of implementing the nested repository's tasks.
```
Bridge SHA-256: `b6ec1da88660de31449b52eda008218ea7c22ec002ba5ede2506355ad5cd1d2c`. Later scan found only the historical checkpoint and the specification exclusion outside issue/evidence. `git diff --check` had no errors.
- A separate `sed -n '54,67p' PROJECT_SPEC.md` after the spec change returned:
```
- Reimplementing memoryd or using it as a product runtime dependency, development tool dependency, validation dependency, or project-state recovery mechanism. Project continuity uses AEP repository records.
```
- Host check: `for f in /AGENTS.md /Users/AGENTS.md /Users/matthew/AGENTS.md /Users/matthew/Projects/AGENTS.md /Users/matthew/.codex/AGENTS.md /Users/matthew/.codex/AGENTS.override.md; do if [ -f "$f" ]; then ... rg -n -i 'memoryd|memory_retrieve|shouldabstain|memory' "$f"; fi; done` found `/Users/matthew/.codex/AGENTS.md` with an adapter instruction. It is external user-level configuration, not altered. The current session was previously injected with the same instruction; the owner's newer direct instruction rejects use for this project. Future sessions may inherit external instructions; their actual loading and priority are host dependent and not tested. No memoryd service or tool was called.
- Independent participant agent:review-bridge-removal inspected actual diff, bridge and scan. Initial spec review returned CHANGES_REQUIRED because the draft change omitted the existing prohibition on reimplementation; it was restored. Subsequent independent disposition `APPROVED`, zero open material findings for AGENTS/spec changes. Reviewer did not inspect final operational records, launch another session, or authenticate identities. No new host activation claim: existing discovery evidence remains limited to its earlier VS Code profile and bridge state.
- Independent verification command compared the bridge before the old marker at root commit: Python read `git show 8277657:AGENTS.md`, split at the adapter marker, and compared to current `AGENTS.md`; output `canonical bridge unchanged: True` and `adapter marker absent: True`; exit 0. `git diff --check` exited 0.
- A separate post-record invocation `git diff --check && git status --short --branch && sed -n '1,31p' HANDOFF.md && tail -8 HUMAN_CHECKPOINT.md && cat ISSUES/ISSUE-20261126T133325Z-repository-independence.md && tail -8 EVIDENCE/EVIDENCE-20261126T120500Z-harness-discovery.md` exited 0 and displayed the records. Actual excerpts:
```
- Adoption CLOSED after independent APPROVED; F2 applies only to recorded VS Code `0.163.0-alpha.10.2` profile. Other profiles require conformance or manual onboarding.
## Next Action
Acquire the candidate pinned Harness source and run a disposable offline extension registration, prompt, isolation and disposal probe using its declared compatible runtime; record actual results before any architecture approval or product implementation.
- Status: CLOSED; severity MEDIUM; authority HUMAN; review INDEPENDENT; owner agent:codex-memory-boundary; created 2026-11-26T13:33:25Z.
```
The issue's problem statement was subsequently clarified from an overstatement about discovery to a procedural dependency; a separate `cat ... | head -12 && git diff --check` displayed the corrected actual content: `Host-specific adapter instructions imposed a memoryd procedural dependency, contrary to the owner's current explicit decision.`
