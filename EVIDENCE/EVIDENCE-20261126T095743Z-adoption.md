# EVIDENCE-20261126T095743Z-adoption — Pinned AEP adoption

## Metadata and provenance
- Captured UTC: 2026-11-26T09:57:43Z and following; recorder: agent:codex-adoption.
- Claim: reusable protocol source was inventoried and mapped without changing the owner's specification. Related issue: [adoption](../ISSUES/ISSUE-20261126T095743Z-aep-adoption.md); related ADRs: NONE.
- Upstream: https://github.com/MattSureham/agentic-engineering-protocol, commit `7a894a102e39bcf488936ab7bbedbbbc60cbaac3`, commit date 2026-10-13T01:35:21Z. Source is `protocol/`, not repository root. `gh api repos/MattSureham/agentic-engineering-protocol/tags` returned `[]`; latest release returned HTTP 404. Version: untagged, pinned commit. Archive fetched by `gh api repos/MattSureham/agentic-engineering-protocol/tarball/7a894a102e39bcf488936ab7bbedbbbc60cbaac3` and extracted in `/tmp/aep-fixed-7a894a`; the archive is temporary, source is reproducible at that commit.
- Environment: local macOS, Git and gh; source comparison used Python 3 / cmp. Original directory had no Git repository. `git init -b main` and `git remote add origin https://github.com/MattSureham/domain-memory-for-ds-harness.git` performed under explicit owner request. GitHub reported `{"isEmpty":true,"visibility":"PUBLIC"}` on 2026-11-26; remote may change.

## Method and raw observations
Before mutations, compared each source `protocol/` file to its corresponding existing destination with `cmp -s` and `diff -u`. Exit status of comparison loop: 0. Raw output:
```
IDENTICAL README.md
IDENTICAL BOOTSTRAP.md
IDENTICAL HANDOFF.md
IDENTICAL HUMAN_CHECKPOINT.md
IDENTICAL PROMPTS.md
IDENTICAL EXAMPLE.md
IDENTICAL ADR/TEMPLATE.md
IDENTICAL EVIDENCE/TEMPLATE.md
IDENTICAL ISSUES/TEMPLATE.md
DIFFERENT PROJECT_SPEC.md
```
`find ADR EVIDENCE ISSUES -maxdepth 2 -type f -print` returned only the three TEMPLATE.md files. Other pre-existing entry `.DS_Store` was not a protocol destination. `PROTOCOL_GUIDE.md`, `AGENTS.md`, and `CLAUDE.md` were absent; `README.md` was itself byte-identical to the upstream guide. The owner approved mapping the existing spec, identical files and directories, and updating uncustomized templates if required. Therefore no application README alias was needed; the existing guide is canonical. HANDOFF and HUMAN_CHECKPOINT were identical empty templates before being initialized.

`shasum -a 256 PROJECT_SPEC.md` before changes returned:
```
7a81261971dddc05beb2ca262ab2becf783d2aefd01a3c358b67c46d230d11d2  PROJECT_SPEC.md
```
A separate post-change Python read returned the same SHA-256 and read these actual lines:
```
- **Status:** `DRAFT`
- **Accepted by:** NOT ACCEPTED
- **Acceptance date:** NOT ACCEPTED
```
The post-change Python comparison returned PASS for README.md, BOOTSTRAP.md, PROMPTS.md, EXAMPLE.md, and all three directory templates. PROJECT_SPEC is owner-mapped; HANDOFF and HUMAN_CHECKPOINT are intentionally initialized, not byte-identical. No non-template records were present to overwrite.

A separate post-write read of AGENTS.md showed its canonical bridge content, including:
```
This repository formally adopts the Agent-Native Software Engineering Protocol.
1. Read [`BOOTSTRAP.md`](BOOTSTRAP.md) completely and follow its start-or-resume procedure.
2. If `BOOTSTRAP.md` is missing or unreadable, stop and report the condition instead of improvising rules or continuing from memory.
3. This declaration governs the repository rooted at the directory containing this file, and only a session whose working root lies inside that repository.
```
These are excerpts; read [AGENTS.md](../AGENTS.md) for the full actual artifact and the supplied memoryd instructions. The first provisional link check reported links to this evidence before it existed and `PROTOCOL_GUIDE.md` inside a fenced README example for a different installation layout; those are not actual broken navigation links. Final checks are recorded below when available.

## Interpretation and limitations
CONFIRMED: source roles and collision handling were compared to the pinned reusable package; original spec digest and DRAFT lines were retained. INFERRED: identical README is the actual guide, not an application README. UNKNOWN: automatic host startup discovery and independent review; no fresh-session conformance test was performed, so the bridge is installed but automatic activation is not claimed. Follow the fresh onboarding prompt in PROMPTS.md manually until conformance evidence exists. Product tests, dependency installation, Harness integration, and architecture review were NOT RUN (out of scope). An uncommitted/empty Git state or remote visibility observation is time-sensitive; inspect current Git state and remote before relying on it. Owner mapping approval is recorded here as session provenance, not spec or ADR acceptance.

## Integrity and corrections
Spec SHA-256 above is the baseline. Source commit identifies upstream; verify via GitHub or a fetched checkout. No corrections yet.

### Final post-write verification
A separate Python 3 invocation compared the seven unchanged protocol files byte-for-byte with the pinned archive, checked all 13 manifest/record files and their relative Markdown navigation links (excluding fenced code examples), and recomputed the specification SHA-256. Exit status 0; output:
```
manifest/source/spec/relative navigation: PASS
ACTUAL CONTENT HANDOFF.md
- CONFIRMED: [PROJECT_SPEC.md](PROJECT_SPEC.md) is DRAFT and NOT ACCEPTED, preserved with digest in evidence. No accepted ADR or authorized implementation milestone exists. The repository contains no product implementation or product tests.
## Next Action
A distinct fresh participant independently reviews the AEP adoption, mapped files, preserved spec, discovery bridge and evidence, and records its disposition in the adoption issue without performing product work.
ACTUAL CONTENT HUMAN_CHECKPOINT.md
- Specification: [PROJECT_SPEC.md](PROJECT_SPEC.md), DRAFT, NOT ACCEPTED.
ACTUAL CONTENT ISSUES/ISSUE-20261126T095743Z-aep-adoption.md
- Status: REVIEW
spec sha256: 7a81261971dddc05beb2ca262ab2becf783d2aefd01a3c358b67c46d230d11d2
```
Reproduction: fetch the fixed archive above; run `cmp` for README.md, BOOTSTRAP.md, PROMPTS.md, EXAMPLE.md, ADR/TEMPLATE.md, EVIDENCE/TEMPLATE.md and ISSUES/TEMPLATE.md against `protocol/`; run `shasum -a 256 PROJECT_SPEC.md`; inspect all real relative Markdown links from each file's parent, excluding fenced example code. This establishes static links, not fresh-host activation or independent review.
