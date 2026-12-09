# Project Memory — stickman animate cloud (GitHub repo: `sac1`)

## CRITICAL RULE: CLOUD-ONLY RENDERING (NO LOCAL RENDERS)
**Never run or suggest local video rendering (`npx remotion render`, local FFmpeg video encoding, etc.) on this machine — we want zero laptop heat and CPU load. All video rendering MUST happen 100% in the cloud via GitHub Actions (`git push` → GitHub Actions workflow). Locally, only run lightweight code/bundle checks (`npx remotion bundle` or TypeScript checks). Trigger renders by committing and pushing to `origin/main`.**

**Repo:** `https://github.com/jvis9999-droid/sac1.git` (Public). Remote `origin` set to `sac1`. Local folder stays `stickman animate cloud`. Old history scrubbed — single clean commit `chore: initial pipeline` on `main`.

## Cloud Render Progress Monitoring
**Immediately after EVERY `git push` that triggers a cloud render, automatically run `python scripts/watch_ci.py` in the shell so the user sees live automatic progress right in OpenCode until completion — without the user having to ask or open GitHub.**

- The script auto-detects `owner/repo` from `git remote get-url origin`, polls the GitHub Actions API every 20s for the latest run matching HEAD SHA, and prints a single clean progress line per poll: `[elapsed] Status | Jobs completed/total | Active job name`.
- It warns if a run is stuck (queued > 3 mins or no job progress > 4 mins) and exits cleanly when the run finishes, printing the final result, direct Actions URL, and the failed step name if `failure`.
- Report: run id/number, sha (short), commit message, status, conclusion, elapsed seconds, and the direct Actions URL (`html_url`).
- Keep this 100% cloud-based (never render locally).

## 360p Draft Render Rule
**All default draft (`git push`) cloud renders output at 360p (`--width 640 --height 360 --fps 30 --crf 30` on a `1920x1080` composition) for fast ~60s cloud previews, producing `out/DRAFT_360p.mp4` + `out/qa_grid.jpg` in a single runner job.** 4500 frames at 30fps = exact 2:30 (not 5:00 slow-motion). Keep 1080p / 30 fps (`--scale 1 --fps 30 --crf 18`) strictly for manual `workflow_dispatch` finals. A smoke check (`npx remotion still src/index.tsx MainVideo out/test.png --frame=0 --width 640 --height 360 --fps 30 --log=verbose`) runs right before the full render so CI fails immediately with the exact stack trace if any scene throws.

## CI Trigger Rule
**Renders run via `workflow_dispatch`**: compress `project/manifest.json` to `manifest_gz_b64` (gzip + base64), then run `gh workflow run render.yml -f manifest_gz_b64=... -f quality=360p`. The workflow decodes the manifest silently in memory (`set +x`, never printed in public logs), renders on a single runner, and uploads artifacts with `retention-days: 1`. After the run, download artifacts to `./out/` and delete the remote artifact via `gh api` so storage stays at 0 MB. Manual finals use `quality=1080p`. **Cache actions are DISABLED** — `actions/cache@v4` (and `setup-node cache:npm` / `setup-python cache:pip`) break this runner and cause step failures; npm install + remotion bundle run cold each time (~60s for a 36s draft).

## GitHub CLI rules (private-repo safe)
**Auth:** store a `GITHUB_TOKEN` / `GH_TOKEN` in `.env` (or use `gh auth login`). `watch_ci.py` reads `GITHUB_TOKEN` from `.env` automatically so private repos can print exact job logs.
**Watch:** `gh run watch --exit-status <run-id>` — poll until done, exit non-zero on failure.
**Inspect failure:** `gh run view <run-id> --log-failed` — print the failed step's log tail.
**Download:** `gh run download <run-id> --dir ./out` — download artifacts (e.g. `DRAFT_360p.mp4`, `qa_grid.jpg`) into `./out/`.
**Delete artifact (keep storage at 0 MB):** `gh api -X DELETE /repos/jvis9999-droid/sac1/actions/artifacts/<artifact_id>` after download.

- Default Local Model: Nvidia Nemotron (nvidia/nemotron-3.5-super-vl-120b) — OpenCode launches on Nemotron every time
- Gemini Available: google/gemini-2.5-pro and google/gemini-2.5-flash via `{env:GEMINI_API_KEY}` + `/model` switch
- Cloud Validator: Gemini 2.5 Flash refines poses, charts, SFX (falls back to local manifest if API hiccups)
- Dedicated Quota: Uses its own Google AI Studio project (stickman-animate-cloud)
- Default Voice: en-US-AndrewMultilingualNeural (fallback: en-US-BrianMultilingualNeural), rate -15%, pitch +0Hz (edge-tts, deadpan conversational delivery)
- Default Render Mode: draft (640x360) until user switches to final (1920x1080)
- Cloud Chunks: 4 parallel workers on GitHub Actions
- Template Architecture (ACTIVE, build 32): `src/templates/` with 7 folders, each with `index.ts` barrel:
  - `1_backgrounds/` — SceneBackdrops (environments, dot-grid, vignette, bgImage Ken Burns). Environments: office_desk, wall_street, vault, split_comparison, easel_chart, city_crisis, **EpicInterior** (theme: castle|museum|boardroom), **HighTechLab**, **CityStreet** (lighting: day|night|storm), **WorldMap** (lighting: day|night|storm, animated map pins), **6 Master Backdrops**: **SpaceAndCosmos** (variant: deep_space|orbit_planet|multiverse_rift), **SciFiAndLabInterior** (variant: spaceship_bridge|secret_lab|factory_interior), **VehiclePOV** (variant: car_interior_pov|cockpit_pov|train_window, scrolling exterior + vehicle bounce), **UrbanAndExterior** (variant: city_street|building_hq|factory_exterior|ocean_horizon, lighting: day|night|storm|apocalypse), **EpicAndOfficialInterior** (variant: castle_throne|boardroom|courtroom_hall), **EverydayRoom** (variant: living_room|bedroom_desk|interrogation_room)
  - `2_characters/` — StickmanRig (Paper Billions proportions, multi-character, darkBg) + skin slots: **headGear**, **torsoOverlay**, **handAura** ({color, glowSize, pulse}). General cast: **CrowdGroup** (count, reaction, darkBg), **ShadowSilhouette** (scale, eyeColor, pose), **GenericRoles** presets (host, agent_suit, civilian)
  - `3_props_objects/` — stickmanProps (cash, card, house, magnifier, warning, scale, briefcase, crown) + **throne**, **techConsole**, **floatingScroll**, **energyPortal**, **spotlightPodium**, **glowingArtifact**, **hologramProjector**, **podiumMicrophone**, **treasureCrate**, **contractDocument**, **laptop**, **smartphone**, **television**, **clock** (15 universal props)
  - `4_icons_badges/` — QRCard, HighlighterSwipe + **SpeechThoughtBubble**, **VersusBadge**, **ReactionBadge**, **HandGlowAura**, **UniversalIconBadge** (renders any lucide-react icon by name with style: comic_circle|floating_glow|stamp). `lucide-react` installed (1,500+ icons).
  - `5_infographics_text/` — FinanceWidgets (hero numbers, animated charts) + **BlackoutTypewriter** (text, highlightColor, redactionColor), **TimelineBar** (eras, activeEraIndex), **StatCompareMeter** (leftValue, rightValue, leftColor, rightColor). Fixed $19.1T label overlap padding (chart SVG top offset 170px)
  - `6_cameras_motion/` — cameraDriftStyle, sceneTransitionStyle + **crashZoom** (startFrame, zoomStart, zoomEnd, durationFrames), **splitScreenVS** (panelCount, gap, activePanel), **screenShake** (startFrame, intensity, type: directional|rotational)
  - `7_audio_sfx/` — SceneAudio, SFX_MAP (audio triggers, sfx mapping)
  - MainVideo.tsx imports from templates/; QRCodeOverlay.tsx uses QRCard from 4_icons_badges
- Viral Script & Storyboard Standard: ACTIVE (cold open hook, micro-pacing, pattern interrupts, open loops, monetization funnel)
- Reference Images: Optional `bg_image_query` per scene; Gemini fact-checks claims/numbers and attaches safe Wikimedia/Pixabay query on key scenes; pipeline fetches, vision-verifies (>=7/10), saves to `public/build/img_XXXX.jpg`, and renders in a framed editorial card beside StickmanRig via `scene.bgImage`
- Zero-App-Switching Commands (ACTIVE): `approve` (push draft → watch_and_pull → output/DRAFT.mp4 + qa_grid.jpg), `play` (start output/DRAFT.mp4 or output/FINAL.mp4), `final` (set render_mode final → push → watch_and_pull → output/FINAL.mp4). `output/` is gitignored.
- Git binary: `C:\Program Files\Git\cmd\git.exe` (use full path when `git` isn't in PATH).
- Paper Billions Visual Anatomy (ACTIVE, build 30):
  * Theme object: paperTint (default #FAF7F0), accentPrimary (default #10B981), accentDanger (default #EF4444), accentHighlight (default #FBBF24), bgProp (none|skyline|crowd|ticker|vault, default none). 32px dot-grid overlay (ink #18181B @0.12).
  * Camera: smooth scale 1.0→1.05 + subtle pan on every scene; 8-frame slide/scale transition between scenes (0.96→1.0 scale punch).
  * NO floating right-hand white card, NO bottom subtitle bar (Paper Billions = clean voiceover only).
  * 4 shot types (scene.shot): "title_card" | "desk_wide" | "close_up" | "easel_chart".
    - title_card: pure #09090B black screen, bold white hand-lettered chapter title (fontStyle italic, fontWeight 800, fontSize 78px, Georgia/serif), writes/fades in over ~24 frames. Punchy 3–6 word headline.
    - close_up: zoomed-in bust shot (scale 1.55) of character reacting / holding document ($19.1T tag / bill / 401(k) statement).
    - easel_chart: character standing beside standing wooden presentation easel / whiteboard on stage; chart bars, trend line, #FBBF24 / #EF4444 callout numbers draw on inside the board.
    - desk_wide: character seated/standing at rich wooden desk (office_desk, vault, wall_street, split_comparison) with stacked green cash bundles + documents; warm radial spotlight vignette radial-gradient(circle, transparent 45%, rgba(0,0,0,0.38) 100%).
  * RULE 1 — Ground every character (zero floating): NEVER place StickmanRig near top of screen (top: 80 / top: 120). office_desk → behind desk (left: 260, top: 290, zIndex: 5) with wooden desk foreground (zIndex: 10) overlapping lower body. All other environments (wall_street, easel_chart, vault, split_comparison) → feet firmly on floor line (left: 240, top: 430, zIndex: 15), ground shadow sits directly on floor (y ~ 910px).
  * RULE 2 — Easel whiteboard layout: reserve top 32% of whiteboard exclusively for hero metric ($19.1T / 24% APR with solid #FBBF24 highlighter badge). Draw animated chart bars and trend curve strictly in lower 65% so numbers and bars NEVER overlap.
  * RULE 3 — QRCodeOverlay branded cards: full-bleed dark forest/slate (#0F172A with subtle grid + radial spotlight). Character on left gesturing toward thick-bordered (5px solid #18181B, 10px 10px 0px #10B981) white QR card on right. Bold #10B981 pill CTA button ("SCAN FOR FREE CHECKLIST").
  * RULE 4 — Clean spoken narration: NO sentence speaks stage directions ("a stickman sweats", "a confused stickman"). Every sentence is 100% natural spoken narration. Title_card scenes use punchy 3–6 word headlines (e.g. "$19.1 Trillion. Something Snapped.").
  * StickmanRig (true Paper Billions proportions): viewBox 440x580. Head: warm peach/tan skin #F1C9A5, r=68 (~45% of height), crisp 4px #18181B outline, clean hair cap (#1E293B dark, #CBD5E1 silver for buffett/executives, #92400E brown), small solid dot eyes + optional round thin-frame glasses, expressive animated eyebrows, animated talking/reacting mouth (happy, shocked, stressed, smug, talking). Torso: rounded pill capsule width 88 height 104 rx 44 filled with clothing (white dress shirt + red tie #DC2626, dark navy suit #1E293B, sweater, modular persona outfits) — NEVER a single black line torso. Limbs: thick curved noodle arms/legs strokeWidth 4.5 #18181B curved SVG path with hands/mittens at ends (#12px), continuous subtle bounce + blinking + talking animation. ground shadow ellipse directly under feet.
  * Multi-character support: StickmanRig accepts a `characters` array with per-char `anchor` ("left"|"center"|"right"|"crowd"), `x`, `y`, `rigScale`, `darkBg`. darkBg=true renders crisp #F8FAFC outer stroke (strokeWidth=8) behind #18181B limbs/head for visibility on #0F172A QR scenes.
  * Personas: default | buffett (white side hair, round glasses, tie) | dr_doom (emerald cloak #15803D, silver mask #CBD5E1, eye slits) | iron_man (crimson/gold helmet #DC2626/#FACC15, cyan arc reactor #38BDF8) | investor_suit (suit + red tie + briefcase) | crowd (5-7 mini stickmen).
  * Props: cash #FBBF24, card #3B82F6, house, magnifier, warning #EF4444, scale, briefcase (+legacy crown).
  * Zero debug labels: never render pose/expression/prop metadata on screen.
  * build_id: 32.

- Distilled Style Blueprint (STYLE_BLUEPRINT.md, sourced from reference/Why Nvidia Would Fail Without Jensen Huang.mp4 via scripts/learn_style.py):
  * Background: warm cream #FAF7F0 base, 32px dot-grid ink #18181B @0.12; scenic layers via theme.bgProp (none|skyline|crowd|ticker|vault); editorial Polaroid bgImage cards (4px #18181B border, 8px shadow, rotate -2.5deg).
  * Stickman: white head r=24, ink stroke 4.5px, expression-driven eyes/eyebrows/mouth, spring pop-in 0.7→1.0 over ~8 frames.
  * Personas: default | buffett | dr_doom (#15803D cloak, #CBD5E1 mask) | iron_man (#DC2626/#FACC15 helmet, #38BDF8 reactor) | investor_suit (suit + red tie + briefcase) | crowd (5–7 mini stickmen).
  * Props: cash #FBBF24, card #3B82F6, house, magnifier, warning #EF4444, scale (+legacy).
  * Typography: hero numbers ink bold, amber highlighter swipe (#FBBF24) behind, self-drawing ink arrow on charts.
  * Pacing: 1 scene = 1 sentence (≤18 words, 4–7s); cold open scenes 1–3 ~15s; pattern interrupts every 45–60s (character_callout/chart_focus/split_comparison/dialogue_banter); qr_midroll ~50%, qr_endcard final; open loops between chapters.
  * Motion: camera scale 1.0→1.04 + pan per scene; draw-on bars/highlighters/arrows; hard scene cuts; SFX pop/whoosh/ding/pen_draw/thud.
- learn_style.py: auto-finds reference/*.mp4, uploads COMPLETE video via Gemini Files API resumable protocol (X-Goog-Upload-Protocol: resumable to /upload/v1beta/files), polls GET /v1beta/files/{id} until ACTIVE, calls gemini-2.5-flash with generationConfig.mediaResolution=MEDIA_RESOLUTION_LOW, DELETEs remote file, writes STYLE_BLUEPRINT.md. (Live upload blocked in this env: outbound POST bodies throttled; script is spec-compliant and runs once bandwidth allows.)
- Scene-2+ blank fix + positioning (build 27): no Remotion interpolate()/spring() calls exist in src (all animation uses clamped JS Math.min/max, so no non-monotonic / b<=a inputRange crash). Added React SceneErrorBoundary wrapping each SceneContent so one scene's throw never blanks the rest of the video. StickmanRig moved to top: 350, left: 170 and rendered at width={360} height={470} (viewBox kept 380x500) so head clears the office_desk wall frame and wall_street tickers. Caption pill moved up to bottom: 165, left: 160, right: 160, zIndex: 40 to clear the video scrub bar.
- Build 28 (blank-chunks root cause): Remotion useCurrentFrame() inside a <Sequence from={scene.startFrame}> returns the frame RELATIVE to sequence start (docs: "if wrapped in a Sequence, returns frame relative to when Sequence starts"). SceneStage/StickmanRig/SceneBackdrops/FinanceWidgets computed `t = currentFrame - sceneStart`, double-subtracting sceneStart → t negative → isEntering=true → slideX huge → content slid off-screen → blank cream (#F7F4EB). Fixed all four to `t = currentFrame` (already sequence-relative). Scene-1 (from=0, sceneStart=0) was the only one rendering before — matching "chunk 1 works, chunks 2-4 blank."

## Electric Pink / Paper Billions Upgrade (build 44)
- Typography: `BlackoutTypewriter` and main scene headlines in Electric Pink `#FF2E93` (56px bold, pink text-shadow glow on dark scenes, crisp `2px` #111827 outline on light paper scenes).
- Safe-zone badges: `PriceTagBadge` and `RubberStamp` at `left: 96, top: 64` so `"$40 TRILLION"` and `"TOP SECRET"` are never clipped at left edge.
- UniversalIconBadge: bold 116px circles with 72px lucide-react icons.
- Voiceover: edge-tts (`en-US-ChristopherNeural`) neural voiceover per scene (`public/assets/vo_scene_{i}.mp3`), replacing the prolonged sine-wave ambient_bed beep. Crisp `<0.3s` `pop.wav` and `whoosh.wav` SFX.
- Pacing: Paper Billions 10 scenes × 6s = 60s. Active character motion (talk-bounce `Math.sin(frame * 0.6) * 4px`, animated mouth sync, slide-in entrance, expressive arm angles). Dynamic camera (CrashZoom, WhipPan, ThreePanelSplit/SplitScreenVS every 6s).
- Manifest: 10 fast-paced scenes in `project/manifest.json` (SpaceAndCosmos, boardroom, ThreePanelSplit, secret_lab, city_street night, VehiclePOV, castle_throne, EverydayRoom interrogation, SplitScreenVS, WorldMap).
- CI: `.github/workflows/render.yml` installs `edge-tts` (`pip install edge-tts`), runs Python step to generate voiceover + SFX from scene `"narration"` text, copies `public/assets/` into bundle. SFX path: `assets/${sceneSfx}.wav`; voiceover path: `assets/vo_scene_${i}.mp3`.
- All scene types read cleanly from `src/templates/` (`1_backgrounds` through `7_audio_sfx`) — future videos only require a new `project/manifest.json` + `manifest_gz_b64` render trigger.
- Render succeeded: `DRAFT_360p.mp4` downloaded to `out/draft-360p/`, remote artifact deleted (storage at 0 MB).

## Visual Density Upgrade (build 45)
- Replaced pitch-black `#000000` / `#09090B` backgrounds: bright explainer scenes use warm off-white `#F5F2EB` with dot grid; dark/secret scenes use rich deep navy `#16213E` with bright `#2563EB` radial center glow (added to SceneStage background for Space/SciFi/night/VehiclePOV environments).
- Added `DenseSceneProps` component in `src/MainVideo.tsx` rendering environment-specific storytelling props on every scene (no empty rooms): boardroom (wide conference desk + wall screen with rising red/green chart + floating dollar bills + presenter arrow), city/crowd (layered skyline with lit yellow windows, clouds, streetlamps, sidewalk, shocked speech bubbles), stat/data (bold stat cards, trend arrows, stacked coins, multi-pin glowing map connections).
- Default scenes get floating dollar bills + coin stacks.
- Varied all 10 scenes in `project/manifest.json` with 10 distinct backdrops: SpaceAndCosmos, EpicAndOfficialInterior(boardroom), HighTechLab, SciFiAndLabInterior(secret_lab), CityStreet(night), VehiclePOV, EverydayRoom(interrogation), WorldMap, split_comparison, wall_street.
- `gh.exe` located at `C:\Program Files\GitHub CLI\gh.exe` (not on PATH, use full path).
- GitHub PAT for CI artifact download available via `git credential fill` (host=github.com).

## Visual System Standardization (build 46)
- STYLE_BLUEPRINT.md rewritten with exact rules from all 3 reference videos (Nvidia Jensen Huang, $40T Debt, Warren Buffett).
- **PROPS & UI**: `DateLabelTag` (#F5F1E6 off-white tag, 2px #18181B outline, rotated -3° to +3°), `FinancialMetaphor` (bullion blocks, cash stacks, brass scales, analog gauges, legal pads), `QuoteCard` (dark slate #1E2229 with gold highlights, newspaper/legal-pad styles). Added to `src/templates/4_icons_badges/QRCard.tsx`.
- **CHARACTER RIGS**: Pill-shaped torsos with `2.5px` `#1A1A1A` outline (was 4px #18181B), round heads, dot eyes, expressive eyebrows, thin stick limbs. Navy suits + red ties, casual sweaters/shirts, archetypes (Uncle Sam, founder jackets). Updated `src/templates/2_characters/StickmanRig.tsx`.
- **TRANSITIONS & CAMERA**: `BlackScreenTypewriter` (#000000 bg, white handwritten script, every 15-25s), `TornPaperSplit` (2/3-panel jagged paper edges), `VHSRewind` (scanlines + "<<" overlay). Shots 2-4s with continuous subtle zoom/pan. Added to `src/templates/6_cameras_motion/CameraMotion.tsx` and `src/templates/5_infographics_text/FinanceWidgets.tsx`.

## Hardcoded Override Fixes + Vector Art Upgrade (build 47)
- **MainVideo.tsx**: `scene.monitor ?? ""` (was `"MONITOR"`); `scene.audioFile ?? assets/vo_scene_N.mp3` fallback; `torn_paper_split` stickmen now render from `scene.characters[]` dynamically (was hardcoded `analyst`/`investor_suit`); `split` camera VS panels now render from `scene.characters[]` dynamically (was hardcoded `dr_doom`/`iron_man`).
- **StickmanRig.tsx**: INK changed `#18181B` → `#1A1D24` (Paper Billions ink); added `leather_jacket` persona + leather jacket outfit overlay (dark brown leather body, lapels, gold zipper, chest pocket); `leather_jacket` added to persona type union.
- **QRCard.tsx**: INK changed `#18181B` → `#1A1D24`; QRCard enhanced with cel-shaded depth gradient overlay inside card, thicker box-shadow (12px).
- **SceneBackdrops.tsx**: INK changed `#18181B` → `#1A1D24`; vault door upgraded with metallic steel gradient (`#9CA3AF`→`#6B7280`→`#4B5563`→`#374151`), cel-shaded highlight band; gold bullion pyramids and cash pallets got metallic top-edge highlights; locking wheel got metallic rim highlight.
- Verified: `npx tsc --noEmit` passes; `npx remotion bundle src/index.tsx --out-dir build/test-bundle` passes.
- **staticFile() public/ prefix fix (build 51)**: `scene.audioFile` values in `project/manifest.json` include the `public/` prefix (e.g. `"public/assets/scene-3.wav"`), but Remotion's `staticFile()` does NOT accept the `public/` prefix — it expects `"assets/scene-3.wav"`. Fixed `src/MainVideo.tsx` line ~1198 to strip the prefix: `staticFile((scene.audioFile ?? ...).replace(/^public\//, ""))`. This resolved the "Scene failed to render: doom-3" error where doom-1 and doom-2 rendered but doom-3 went blank.