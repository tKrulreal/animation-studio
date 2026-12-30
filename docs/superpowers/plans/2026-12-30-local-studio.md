# Local Animation Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Open a Windows local dashboard, enter a topic, and receive an original rendered animation without a Codex chat.

**Architecture:** Preserve EP001. Add a React dashboard and a loopback Node HTTP service with native SQLite, a sequential resumable job runner, official Codex CLI JSON generation, and a shared data-driven Remotion composition. Reuse the existing local TTS and original SFX. Store credentials exclusively through Codex's official login.

**Tech Stack:** Existing React/TypeScript/Remotion 4.0.552, Remotion Player 4.0.552, Vite, Node 24 SQLite, Python/VieNeu/FFmpeg.

**Spec:** `docs/DASHBOARD-SPEC.md`

## Global Constraints

- Workspace D:\Animation-Studio; model files D:\ai-models. No global configuration changes, paid API, cloud service, or model downloads.
- Bind 127.0.0.1, reject foreign origins and path traversal; mutations require per-process CSRF token.
- Codex emits validated JSON in a read-only job workspace. Never extract auth tokens or execute generated code.
- Three completed template styles: 2D Cartoon, Paper Cutout, 2.5D Storytelling. Other six visibly unavailable.
- Automatic mode may complete this requested sample without a chat approval. Assisted mode pauses for dashboard approval of script/storyboard and preview.
- Vietnamese local voice presets only initially. Source durations come from WAV, target duration is an estimate.
- Background music uses rights-declared imported assets. No music generation/download.

## Review Focus

- Malformed AI JSON and unsafe paths must fail before disk writes/process execution.
- Restart/cancel/timeouts must not leave orphan renders or lose completed work.
- Editing a scene/settings must invalidate dependent outputs without changing other scenes.
- Missing music/background files or unsupported styles must be actionable errors, never pretend success.
- Cross-origin requests must not invoke Codex, upload files, or open Explorer.

### Task 1: Domain and persistence
Files: `studio/domain.mjs`, `studio/store.mjs`, `studio/tests/domain.test.mjs`, `shared/styles.json`, `shared/characters.json`.
Produces: `validateProject`, `validateStory`, `inside`, `Store` project/job/event/asset persistence and restart recovery.
- [x] Tests: reject traversal, unsupported styles/voices, malformed scenes; SQLite persists and recovers interrupted jobs.
- [x] Implement registry and domain validation; run `node --test studio/tests/domain.test.mjs`.

### Task 2: Production engines
Files: `studio/codex.mjs`, `studio/process.mjs`, `studio/runner.mjs`, `studio/render.mjs`, `studio/story.schema.json`, `tools/studio_audio.py`, `src/studio/*`.
Consumes domain/store; produces sequential jobs and shared `StudioFilm({film})` for Player/render.
- [x] Tests: cancellation kills process, cache varies with content, no API fallback; audio layers/fades/ducking/peak verified by Python tests.
- [x] Implement Codex schema/caching, resumable stage files, local voice timing, SFX cues, audio mix, draft/QC/final/export; run tests and typecheck.
- [x] Run real authenticated Codex job and real sample render; preserve diagnostics and metrics.

### Task 3: Local API and dashboard
Files: `studio/server.mjs`, `dashboard/*`, `vite.config.ts`, `tools/Start-Dashboard.ps1`, `start-studio.bat`, package scripts.
Consumes engines; produces localhost app, project/scene/asset/queue management, approvals, Player and MP4 download.
- [x] Tests: wrong Origin/CSRF and unsupported upload rejected; restart/resume, project edit and per-scene regeneration verified.
- [x] Build and test UI with real backend and Player. Check all 3 styles visually and MP4 metadata/audio.

### Task 4: Delivery
Files: README.md, AGENTS.md, docs/STATUS.md, docs/DASHBOARD-QA.md.
- [x] Document exact features/limits/startup and official Codex references.
- [x] Run existing regression tests plus new tests/build/typecheck and independent review; address substantive findings.
- [x] Commit on feature branch, keep dashboard running for user.

## Execution ledger

- Ruling: User explicitly requests direct implementation and one automatic end-to-end sample; implement continuously without an extra plan approval gate. New request supersedes old no-dashboard and chat-only-approval restrictions, retaining approval in Assisted mode.
- Design: blue #2547b8, ink #253349, canvas #eef1f7, panel #ffffff, muted #65748b, warm scene accent #efb857. Segoe UI Variable/Segoe UI for controls; fixed-width timing only. Three-column edit desk with a tall stage, no generic metric cards.
- Ruling: Native SQLite avoids another database package; official CLI avoids adding SDK. App version is local single-user only.

- Task 1: complete — domain validation + SQLite recovery/history tests pass.
- Task 2: complete — official CLI generated a story and regenerated only s03; audio layers tested; Automatic and Assisted real renders exported. Source/media/picture caches and stale approvals fixed after review.
- Task 3: complete — actual browser Player, controls, auto-save and SFX upload verified. Windows launcher/stop and dev proxy verified.
- Task 4: complete — README/AGENTS/status/QA/license notes updated; independent code review and caption-free still review addressed. Final sample 33.9s, 1080x1920 H.264/AAC 30fps, -17.40 LUFS, -2.00 dBTP; catalog delivered.
- Ruling: branch kept in the existing checkout to preserve local model/audio/render environment; no global settings or separate reinitialization. Runtime data is ignored and persists locally.
- Ruling: actual audio capture unavailable in this model; measurement and Player progress verified, listening quality explicitly left for human review.
- Validation: npm typecheck/build, 14 Node tests, 6 Python tests, original EP001 validator; no merge/push/publication.
