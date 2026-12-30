# Dashboard 0.2 — verification record, 2026-12-30

Scope: existing D:\Animation-Studio, branch `feature/local-production-dashboard`. No model download, cloud renderer, API key, paid API, credential extraction, global configuration change or YouTube publication.

## Verified implementation

- Existing EP001 remains unchanged and validates: 7 scenes, 17 measured sentence units, 34.7667 seconds, approval hash intact.
- `npm run typecheck`, `npm run build:dashboard` and 14 Node tests pass. Six Python tests pass, including the existing pipeline tests and fade/ducking/clipping tests.
- Build retains non-fatal upstream Vite warnings about bundle size, CommonJS config loading and Remotion's `use client` directive. This local browser app is not a React Server Components application.
- Launcher tested using `tools/Start-Dashboard.ps1 -NoOpen`; HTTP health, graceful stop and restart work. The bat calls the same script without NoOpen, which opens the default browser. Dashboard URL was also opened and checked in the in-app browser.
- UI inspected at desktop and narrow browser widths: project selection, settings, storyboard fields, live queue, Player controls, preview scene navigation and output links.
- Player play/pause advances time through the 33.9-second preview. System audio capture was unavailable for this model; this session does not claim a listening review. Audio is checked by waveform/FFmpeg measurement. Human listening remains required.

## Official Codex integration

Installed CLI: `codex-cli 0.180.0-alpha.5.1`; `codex login status` reports ChatGPT login. Real structured script/storyboard generation completed using the existing account. No separate API key was passed.

Second real call regenerated only scene s03. Comparing serialized scene data confirmed the other four scenes were unchanged. The job paused at Assisted storyboard approval. The review/approval button in the actual dashboard continued it to voice, audio and preview, which paused again before final.

The previous SIWC OAuth probe is independent and ignored under tools/tmp; the dashboard imports no credentials from that probe or from auth.json. Credentials are handled by the official CLI.

## Actual outputs

- First Automatic sample: `output/p-05770d08-16c0-4de1-9d4c-08e35633b69c/final.mp4`, 22.6333s, 1080x1920, H.264/yuv420p, 30fps, AAC stereo. Loudness -17.01 LUFS, true peak -2.60 dBTP. Preview 118.794s render; full picture 386.999s render, concurrency 2. These are measured wall times for this run, not a hardware guarantee.
- The initial QC parser failed on FFmpeg's statistics after its JSON block. The fixed parser has a regression test. Resume reused existing voice, mix and render and successfully wrote QA/export without rerendering the video.
- Refined Assisted sample: `output/p-d125ddb5-86b7-4085-9553-f23c76ebe986/final.mp4`, 1017 frames / 33.9s, 1080x1920, H.264/AAC 30fps. Loudness -17.40 LUFS, true peak -2.00 dBTP. Full picture render 190.479s, concurrency 2. Added dialogue and consequences, regenerated one scene, improved prop contact and the final umbrella action. QC passed and export completed. First/last frame and an actual-frame motion strip were inspected.
- Actual additional-style smoke renders: 2D Cartoon landscape, 960x540 preview, 3s; 2.5D square, 540x540 preview, 3s. The second imports an original image AFTER the first bundle and successfully renders it. `output/dashboard-qa/styles.json` records paths/probe results. Paper Cutout is the full sample style.
- Original PNG background and non-musical wood-tap SFX imported through the API, with declared rights. A second original air-pop WAV was successfully imported through the actual browser form (file chooser, rights field, submit, new library entry). Unsupported executable and playlist disguised as MP3 uploads were rejected. No copyrighted music fetched; no music generated. Music layer math was tested with a non-musical test signal, not a licensed music recording.
- UI settings were changed and saved: 2.5D style, square format, Minh Quân narrator, subtitles off and SFX off. Persisted API state matched all five selections. Switching away/back preserved an initially unsaved project name. The scratch project was then archived via the API.
- Development proxy on loopback 3211 successfully served bootstrap/state and an authenticated save from its own origin; it was stopped after testing. Production stays on 3210.
- CStack catalog delivery for the final sample passed: 5 declared/pinned uses (existing Tí/Bông rig and four original SFX), no missing uses, warnings or unrecorded references for this cut. New template stays in project source. The broader library still has the previous bundle-validation caveats from EP001.

## Failure paths checked/fixed

- Foreign Origin and missing CSRF cannot create projects or upload assets.
- Invalid style, language, voice, action, actor, duplicate scene ID and unsafe path are rejected.
- Native SQLite persistence; running AND cancelling jobs recover as interrupted.
- All queued jobs remain visible to locks/runner beyond 100 history entries.
- Process failure, timeout and cancellation stop the Windows process tree; transient network failure retries once, permanent/cancelled requests do not retry.
- Modified project revision cannot approve an older preview. Preview approval also binds the template fingerprint; a source change causes a fresh preview pause.
- Bundle reuse syncs the current film's imported media into its public directory. It does not copy the entire asset database into every new bundle.
- Picture cache is independent of audio mix, while source/template changes invalidate picture cache.
- Deliberately silent mix is allowed; unmeasurable non-silent audio or clipping fails QC.
- Imported SFX/image rights, filename and hash are included in export metadata, with a user-declaration caveat.

## Visual review and limits

A fresh reviewer saw early/late, caption-free frames only, without the script. They correctly inferred the falling plant, sketchbook rescue, soil becoming a garden picture and shared umbrella. They noted unclear hand/prop contact and missing rain; those were improved in the final template. This is a still-frame mute review, not an independent full-playback or listening review.

This remains template animation, not general AI filmmaking: two rigs, ten props and five action families. Textual visual descriptions can be richer than the available motion. User should review every scene for semantic fit. There is no full 3D, oil/watercolor/anime asset generation, phoneme lip sync, word alignment, character-rig editor, drag timeline or multi-user server. These limits are visible in the UI/README.

Only Vietnamese voice presets are currently enabled. Duration is a target; measured WAV controls the final timeline. Automatic completion proves the pipeline, not story quality or YouTube performance. Background music requires an imported, rights-declared file; no default music is bundled.

Quota/auth JSONL errors now produce clear Vietnamese actions; non-error events/agent reasoning are not logged. Local file demux/probe uses format/protocol whitelists; playlist uploads cannot fetch remote media. Preview-picture cache reuse was observed in the actual job after its mix version changed.
