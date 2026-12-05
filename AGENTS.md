# Project Rules — stickman animate cloud

## CRITICAL RULE: CLOUD-ONLY RENDERING (NO LOCAL RENDERS)
**Never run or suggest local video rendering (`npx remotion render`, local FFmpeg video encoding, etc.) on this machine — we want zero laptop heat and CPU load. All video rendering MUST happen 100% in the cloud via GitHub Actions (`git push` → GitHub Actions workflow). Locally, only run lightweight code/bundle checks (`npx remotion bundle` or TypeScript checks). Trigger renders by committing and pushing to `origin/main`.**

## Cloud Render Progress Monitoring
**Immediately after EVERY `git push` that triggers a cloud render, automatically run `python scripts/watch_ci.py` in the shell so the user sees live automatic progress right in OpenCode until completion — without the user having to ask or open GitHub.**

- The script auto-detects `owner/repo` from `git remote get-url origin`, polls the GitHub Actions API every 20s for the latest run matching HEAD SHA, and prints a single clean progress line per poll: `[elapsed] Status | Jobs completed/total | Active job name`.
- It warns if a run is stuck (queued > 3 mins or no job progress > 4 mins) and exits cleanly when the run finishes, printing the final result, direct Actions URL, and the failed step name if `failure`.
- Report: run id/number, sha (short), commit message, status, conclusion, elapsed seconds, and the direct Actions URL (`html_url`).
- Keep this 100% cloud-based (never render locally).

## 360p Draft Render Rule
**All default draft (`git push`) cloud renders output at 360p (`--width 640 --height 360 --fps 15 --crf 30` on a `1920x1080` composition) for fast ~60s cloud previews, producing `out/DRAFT_360p.mp4` + `out/qa_grid.jpg` in a single runner job.** Keep 1080p / 30 fps (`--scale 1 --fps 30 --crf 18`) strictly for manual `workflow_dispatch` finals. A smoke check (`npx remotion still src/index.tsx MainVideo out/test.png --frame=0 --width 640 --height 360 --fps 15 --log=verbose`) runs right before the full render so CI fails immediately with the exact stack trace if any scene throws.

## CI Trigger Rule
**Renders run via `workflow_dispatch`**: compress `project/manifest.json` to `manifest_gz_b64` (gzip + base64), then run `gh workflow run render.yml -f manifest_gz_b64=... -f quality=360p`. The workflow decodes the manifest silently in memory (`set +x`, never printed in public logs), renders on a single runner, and uploads artifacts with `retention-days: 1`. **Cache actions are DISABLED** — `actions/cache@v4` (and `setup-node cache:npm` / `setup-python cache:pip`) break this runner and cause step failures; npm install + remotion bundle run cold each time (~60s for a 36s draft).

## GitHub CLI rules (private-repo safe)
**Auth:** store a `GITHUB_TOKEN` / `GH_TOKEN` in `.env` (or use `gh auth login`). `watch_ci.py` reads `GITHUB_TOKEN` from `.env` automatically so private repos can print exact job logs.
**Watch:** `gh run watch --exit-status <run-id>` — poll until done, exit non-zero on failure.
**Inspect failure:** `gh run view <run-id> --log-failed` — print the failed step's log tail.
**Download:** `gh run download <run-id> --dir ./out` — download artifacts (e.g. `DRAFT_360p.mp4`, `qa_grid.jpg`) into `./out/`.

## Memory Rule
At the start of every session, ALWAYS read `MEMORY.md` before taking any action. Whenever the user specifies a new style preference, voice choice, template rule, or workflow tweak, immediately append it to `MEMORY.md` so all future sessions remember it automatically.

## Token Rule
NEVER write or edit React/TSX files unless explicitly asked to upgrade templates. For any video topic prompt, ONLY generate or edit `project/manifest.json` using `templates/manifest_schema.json`.

## Structure Rule
1 scene = 1 spoken sentence (under 18 words, 4–7s each; 110–140 scenes for ~12 min). Always include a 15s cold open (Scenes 1–3), a mid-roll Gumroad QR showcase at ~50% (`template: "qr_midroll"`), and a dark-mode end card (`template: "qr_endcard"`).

## Viral Script & Storyboard Standard (ALL Models)
Whether running on Nemotron, Gemini, or any model via `/model`, `project/manifest.json` must always follow this high-retention structure:

a) **Cold Open Hook (Scenes 1–3, ~15s):** Open with a shocking dollar figure, contradiction, or high-stakes question—never a slow greeting.
b) **Micro-Pacing:** Every scene = 1 punchy sentence (under 18 words, 4–7 seconds). Never let the visual stay static for more than 7 seconds.
c) **Pattern Interrupts Every 45–60s:** Alternate between `character_callout`, `chart_focus`, `split_comparison`, and `dialogue_banter` (narrator vs. witty character reply).
d) **Open Loops:** End every 3-minute chapter with a curiosity bridge into the next section.
e) **Monetization Funnel:** Place `template: "qr_midroll"` around the 50% mark showing the free 1-page Gumroad checklist on-screen, and `template: "qr_endcard"` on the final scene.

## Visual Style
Warm cream paper (`#FAF7F0`) base tint with 32px dot-grid overlay (ink `#18181B`, opacity 0.12). Vector stickmen: white-filled head r=24, ink stroke 4.5px, expression-driven eyes/eyebrows/mouth, spring pop-in (0.7→1.0 over ~8 frames). Modular `persona` costumes: `default`, `buffett` (white side hair, round glasses, tie), `dr_doom` (emerald cloak `#15803D`, silver mask `#CBD5E1`), `iron_man` (crimson/gold helmet `#DC2626`/`#FACC15`, cyan arc reactor `#38BDF8`), `investor_suit` (suit + red tie + briefcase), `crowd` (5–7 mini stickmen). Props: `cash`, `card`, `house`, `magnifier`, `warning`, `scale` (legacy `leather_jacket`, `cfo_suit`, `crown`, `briefcase` supported). Animated finance charts (`bar_growth`, `bar_drop`, `price_gap`, `stat_counter`) with amber highlighter swipe (`#FBBF24`) and self-drawing ink arrow. Micro-SFX (`pop`, `whoosh`, `ding`, `pen_draw`, `thud`). Editorial `bgImage` Polaroid cutout cards (4px `#18181B` border, 8px shadow, rotate -2.5deg). Customizable background tints/stage props via `theme` (`paperTint`, `accentPrimary`, `accentDanger`, `accentHighlight`, `bgProp` ∈ none|skyline|crowd|ticker|vault) so every video is uniquely themed.

## Approval Rule
After writing `project/manifest.json`, STOP and ask the user to type `approve`. Only when the user types `approve`, compress `project/manifest.json` to `manifest_gz_b64`, run `gh workflow run render.yml -f manifest_gz_b64=... -f quality=360p`, watch via `gh run watch --exit-status`, download artifacts to `./out/`, then delete the remote artifact via `gh api` so storage stays at 0 MB.

## Zero-App-Switching Commands (OpenCode)
The entire push → wait → download → QA → preview loop runs inside OpenCode. Never open GitHub in a browser.

- **`approve`** (default `draft` mode): Compress `project/manifest.json` to `manifest_gz_b64` (gzip + base64), run `gh workflow run render.yml -f manifest_gz_b64=... -f quality=360p`, watch via `gh run watch --exit-status`, download artifacts to `./out/`, inspect `output/qa_grid.jpg`, then delete the remote artifact via `gh api` so storage stays at 0 MB. Reports when `output/DRAFT.mp4` is ready.
- **`play`**: Opens `output/DRAFT.mp4` (or `output/FINAL.mp4` if newer) using `start "" "output/DRAFT.mp4"` so you can watch it immediately.
- **`final`**: Compress `project/manifest.json` to `manifest_gz_b64`, run `gh workflow run render.yml -f manifest_gz_b64=... -f quality=1080p`, watch via `gh run watch --exit-status`, download artifacts to `./out/`, then delete the remote artifact via `gh api` so storage stays at 0 MB. Saves the 1080p video to `output/FINAL.mp4`.

`output/` is gitignored so downloaded `.mp4` videos are never pushed back to GitHub.
