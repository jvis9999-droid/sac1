#!/usr/bin/env python3
"""
stickman animate cloud — cloud pipeline
Zero-local-render: runs only on GitHub Actions.
Modes:
  prepare  — Gemini scene director pass + rate-limited TTS + exact audio sync -> build/synced_manifest.json
  concat   — ffmpeg -c copy stitch of build/chunk_0.mp4..build/chunk_3.mp4 -> build/final_video.mp4
"""

import base64
import json
import mimetypes
import os
import subprocess
import sys
import time
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "project" / "manifest.json"
SCHEMA = ROOT / "templates" / "manifest_schema.json"
SYNCED = ROOT / "build" / "synced_manifest.json"
BUILD_DIR = ROOT / "build"
BUILD_IMG_DIR = ROOT / "public" / "build"
ASSETS = ROOT / "public" / "assets"

FPS = 30
WORDS_LIMIT = 18
PAUSE_SEC = 0.12
TTS_SLEEP = 1.5
TTS_MAX_RETRIES = 3
TTS_MODEL = "gemini-2.5-flash-preview-tts"
DIRECTOR_MODEL = "gemini-2.5-flash"
VISION_MODEL = "gemini-2.5-flash"
GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models/{}:streamGenerateContent?key={}"
WIKIMEDIA_API = "https://commons.wikimedia.org/w/api.php"
MIN_IMAGE_WIDTH = 1280
VISION_MIN_SCORE = 7
VISION_MAX_FALLBACKS = 3


def log(msg):
    print(f"[pipeline] {msg}", flush=True)


def gemini_call(model, contents, response_mime_type=None, api_key=None):
    api_key = api_key or os.environ["GEMINI_API_KEY"]
    url = GEMINI_BASE.format(model, api_key)
    body = {"contents": contents}
    if response_mime_type:
        body["generationConfig"] = {"responseMimeType": response_mime_type}
    data = json.dumps(body).encode("utf-8")
    req = __import__("urllib.request").Request(
        url, data=data, headers={"Content-Type": "application/json"}
    )
    try:
        with __import__("urllib.request").urlopen(req, timeout=120) as resp:
            return resp.read().decode("utf-8")
    except Exception as e:
        log(f"Gemini call failed: {e}")
        raise


def tts_audio(scene, api_key):
    """Generate PCM via gemini-2.5-flash-preview-tts, retry on 429.
    Falls back to edge-tts (en-US-AndrewNeural) on any HTTP error, 429 rate
    limit, timeout, or empty audio so prepare NEVER fails to produce a wav."""
    text = scene["sentence"]
    voice = scene.get("voice", "Puck")

    # 1) Primary: Gemini TTS
    contents = {
        "parts": [{"text": text}],
    }
    config = {
        "responseMimeType": "audio/L16",
        "speechConfig": {
            "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}
        },
    }
    body = {"contents": [contents], "generationConfig": config}
    data = json.dumps(body).encode("utf-8")

    last_err = None
    for attempt in range(1, TTS_MAX_RETRIES + 1):
        try:
            req = __import__("urllib.request").Request(
                GEMINI_BASE.format(TTS_MODEL, api_key),
                data=data,
                headers={"Content-Type": "application/json"},
            )
            with __import__("urllib.request").urlopen(req, timeout=180) as resp:
                pcm = resp.read()
            if pcm:
                return pcm
            last_err = RuntimeError("Gemini TTS returned empty audio")
        except Exception as e:
            last_err = e
            msg = str(e)
            if "429" in msg and attempt < TTS_MAX_RETRIES:
                wait = 2 * attempt
                log(f"TTS 429 on scene {scene['id']}, retry {attempt}/{TTS_MAX_RETRIES} in {wait}s")
                time.sleep(wait)
                continue
            break  # fall through to edge-tts fallback

    # 2) Fallback: edge-tts -> MP3 -> ffmpeg -> PCM WAV
    log(f"Gemini TTS unavailable for scene {scene['id']} ({last_err}); using edge-tts fallback (en-US-AndrewNeural)")
    return _edge_tts_pcm(text)


def _edge_tts_pcm(text, voice="en-US-AndrewNeural"):
    """Synthesize text to raw PCM (24000 Hz mono) via edge-tts + ffmpeg."""
    import tempfile
    import os

    tmp_dir = tempfile.mkdtemp()
    mp3_path = os.path.join(tmp_dir, "tts.mp3")
    wav_path = os.path.join(tmp_dir, "tts.wav")
    try:
        subprocess.run(
            ["edge-tts", "--voice", voice, "--text", text, "--write-media", mp3_path],
            check=True,
            capture_output=True,
        )
        subprocess.run(
            ["ffmpeg", "-y", "-i", mp3_path, "-ar", "24000", "-ac", "1", wav_path],
            check=True,
            capture_output=True,
        )
        with open(wav_path, "rb") as f:
            wav_bytes = f.read()
    finally:
        for p in (mp3_path, wav_path):
            try:
                os.remove(p)
            except OSError:
                pass
        try:
            os.rmdir(tmp_dir)
        except OSError:
            pass
    # Strip the 44-byte WAV header to yield raw PCM (matches Gemini audio/L16).
    return wav_bytes[44:] if len(wav_bytes) > 44 else wav_bytes


def pcm_to_wav(pcm, wav_path):
    subprocess.run(
        [
            "ffmpeg", "-y", "-f", "s16le",
            "-ar", "24000", "-ac", "1",
            "-i", "pipe:0",
            "-ar", "24000",
            str(wav_path),
        ],
        input=pcm,
        check=True,
        capture_output=True,
    )


def wav_duration(wav_path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(wav_path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


def http_get_json(url, params=None, timeout=60):
    query = urllib.parse.urlencode(params or {})
    full = f"{url}?{query}" if params else url
    req = __import__("urllib.request").Request(
        full, headers={"User-Agent": "sac1/1.0 (contact@example.com)"}
    )
    with __import__("urllib.request").urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def wikimedia_search(query, limit=10):
    """Search Wikimedia Commons for landscape images matching query."""
    try:
        data = http_get_json(
            WIKIMEDIA_API,
            {
                "action": "query",
                "list": "search",
                "srsearch": query,
                "srnamespace": 6,  # File namespace
                "srlimit": limit,
                "format": "json",
            },
        )
        return data.get("query", {}).get("search", [])
    except Exception as e:
        log(f"Wikimedia search failed for '{query}': {e}")
        return []


def wikimedia_image_info(titles):
    """Get direct URL + dimensions for Wikimedia file titles."""
    if not titles:
        return []
    pipe = "|".join(titles)
    try:
        data = http_get_json(
            WIKIMEDIA_API,
            {
                "action": "query",
                "titles": pipe,
                "prop": "imageinfo",
                "iiprop": "url|size|extmetadata",
                "iiurlwidth": 1600,
                "format": "json",
            },
        )
        out = []
        for page in data.get("query", {}).get("pages", {}).values():
            for ii in page.get("imageinfo", []):
                out.append(
                    {
                        "url": ii.get("thumburl") or ii.get("url"),
                        "width": ii.get("width", 0),
                        "height": ii.get("height", 0),
                        "title": page.get("title", ""),
                    }
                )
        return out
    except Exception as e:
        log(f"Wikimedia imageinfo failed: {e}")
        return []


def fetch_best_image(query, api_key):
    """Fetch the top landscape image (width >= 1280) for a query via Wikimedia Commons."""
    results = wikimedia_search(query)
    titles = [r["title"] for r in results if r.get("title")]
    infos = wikimedia_image_info(titles)
    # Filter landscape, wide enough
    candidates = [
        i
        for i in infos
        if i.get("url")
        and i.get("width", 0) >= MIN_IMAGE_WIDTH
        and i.get("height", 0) > 0
        and i["width"] >= i["height"]
    ]
    if not candidates:
        return None
    # Pick the widest candidate
    candidates.sort(key=lambda i: i["width"], reverse=True)
    top = candidates[0]
    try:
        req = __import__("urllib.request").Request(
            top["url"],
            headers={"User-Agent": "sac1/1.0 (contact@example.com)"},
        )
        with __import__("urllib.request").urlopen(req, timeout=90) as resp:
            return resp.read()
    except Exception as e:
        log(f"Image download failed for '{query}': {e}")
        return None


def image_to_data_uri(image_bytes):
    ext = mimetypes.guess_extension("image/jpeg") or ".jpg"
    mime = "image/jpeg"
    b64 = base64.b64encode(image_bytes).decode("utf-8")
    return f"data:{mime};base64,{b64}"


def verify_image_relevance(image_bytes, query, api_key):
    """Gemini 2.5 Flash Vision: score relevance 0-10. True if >= VISION_MIN_SCORE."""
    data_uri = image_to_data_uri(image_bytes)
    prompt = (
        f"You are a strict editorial image checker for a stickman finance animation. "
        f"The scene is about: '{query}'. "
        f"Rate this image's visual relevance to that topic from 0 to 10. "
        f"Return ONLY a single integer 0-10, no other text."
    )
    body = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inlineData": {"mimeType": "image/jpeg", "data": base64.b64encode(image_bytes).decode("utf-8")}},
                ]
            }
        ]
    }
    try:
        raw = gemini_call(VISION_MODEL, [body["contents"][0]], api_key=api_key)
        score = int("".join(c for c in raw.strip() if c.isdigit()) or "0")
        return score >= VISION_MIN_SCORE
    except Exception as e:
        log(f"Vision verification failed: {e}")
        return False


def save_reference_image(image_bytes, idx):
    """Save image bytes to public/build/img_XXXX.jpg and return path relative to ROOT."""
    BUILD_IMG_DIR.mkdir(parents=True, exist_ok=True)
    fname = f"img_{idx:04d}.jpg"
    fpath = BUILD_IMG_DIR / fname
    fpath.write_bytes(image_bytes)
    return str(fpath.relative_to(ROOT))


def svg_cartoon_fallback(prompt, idx):
    """Detailed multi-layered SVG cartoon backdrop fallback when image generation is offline."""
    width, height = 1920, 1080
    # Pick a warm editorial base color from the prompt
    base = "#EFE3CD"
    if "trading" in prompt.lower() or "wall street" in prompt.lower():
        base = "#D8D8D8"
    if "vault" in prompt.lower() or "bank" in prompt.lower():
        base = "#D4C7A8"
    if "easel" in prompt.lower() or "stage" in prompt.lower():
        base = "#D8C3A5"
    svg = f"""<svg width="{width}" height="{height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="vignette" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="100%" stop-color="#18181B" stop-opacity="0.18"/>
    </linearGradient>
  </defs>
  <rect width="{width}" height="{height}" fill="{base}"/>
  <rect width="{width}" height="700" fill="#F5EFDA" opacity="0.6"/>
  <rect x="0" y="700" width="{width}" height="380" fill="#8B5A2B"/>
  <rect x="100" y="120" width="700" height="420" fill="#FFFFFF" stroke="#18181B" stroke-width="6"/>
  <rect x="140" y="140" width="640" height="380" fill="#FAF7F0"/>
  <rect x="850" y="120" width="970" height="420" fill="#FFFFFF" stroke="#18181B" stroke-width="6"/>
  <rect x="870" y="140" width="910" height="380" fill="#FAF7F0"/>
  <text x="960" y="560" font-size="40" fill="#18181B" font-family="Georgia,serif" text-anchor="middle" font-weight="bold">Paper Billions Editorial Background</text>
  <rect width="{width}" height="{height}" fill="url(#vignette)"/>
</svg>"""
    ASSETS.mkdir(parents=True, exist_ok=True)
    fname = f"bg-scene-{idx:02d}.png"
    fpath = ASSETS / fname
    fpath.write_text(svg)
    return str(fpath.relative_to(ROOT))


def generate_bg_image(prompt, api_key, idx):
    """Generate a rich 16:9 flat-vector cartoon backdrop via Google's image generation endpoint.
    Returns path relative to ROOT (public/assets/bg-scene-N.png) or an SVG fallback.
    Never raises: on any failure, falls back to the local SVG cartoon backdrop."""
    try:
        ASSETS.mkdir(parents=True, exist_ok=True)
        fname = f"bg-scene-{idx:02d}.png"
        fpath = ASSETS / fname

        # Try imagen-3.0-generate-002 predict endpoint
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key={api_key}"
            body = {
                "instances": [{"prompt": prompt}],
                "parameters": {
                    "sampleCount": 1,
                    "aspectRatio": "16:9",
                    "safetySetting": [{"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_LOW_AND_ABOVE"}],
                },
            }
            data = json.dumps(body).encode("utf-8")
            req = __import__("urllib.request").Request(
                url, data=data, headers={"Content-Type": "application/json"}
            )
            with __import__("urllib.request").urlopen(req, timeout=120) as resp:
                raw = json.loads(resp.read().decode("utf-8"))
            predictions = raw.get("predictions", []) if isinstance(raw, dict) else []
            if predictions:
                b64 = predictions[0].get("bytesBase64Encoded") or predictions[0].get("imageBytesBase64")
                if b64:
                    fpath.write_bytes(base64.b64decode(b64))
                    return str(fpath.relative_to(ROOT))
        except Exception as e:
            log(f"Image generation endpoint failed for scene {idx}: {e}")

        # Fallback: detailed multi-layered SVG cartoon backdrop
        return svg_cartoon_fallback(prompt, idx)
    except Exception as e:
        log(f"Backdrop generation failed entirely for scene {idx}: {e}")
        # Last-resort fallback: write a minimal solid-color SVG
        try:
            ASSETS.mkdir(parents=True, exist_ok=True)
            fname = f"bg-scene-{idx:02d}.png"
            fpath = ASSETS / fname
            fpath.write_text(f'<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg"><rect width="1920" height="1080" fill="#FAF7F0"/></svg>')
            return f"public/assets/{fname}"
        except Exception:
            return None


def refine_scenes_with_gemini(manifest, api_key):
    """Gemini 2.5 Flash cloud validator: polishes poses, charts, and SFX.

    Splits >18-word sentences into two 5s scenes, matches stickman poses/expressions
    to line emotion, prevents consecutive duplicate layouts, and assigns accurate sfx.
    Returns the refined manifest dict. Raises on any API failure so the caller
    can fall back to the local project/manifest.json.
    """
    prompt = (
        "You are a cloud scene director for a stickman finance animation. "
        "Audit this manifest JSON and apply the Viral Script & Storyboard Standard. "
        f"1) Every sentence must be under {WORDS_LIMIT} words; split any >18-word sentence into two 5s scenes. "
        "2) Fact-check any dollar figures, percentages, or company claims; correct or soften dubious numbers. "
        "3) Match stickman poses/expressions to line emotion. "
        "4) Prevent consecutive duplicate layouts. "
        "5) Assign accurate sfx from: pop, whoosh, ding, pen_draw, thud. "
        "6) Keep templates stickman_scene / qr_midroll / qr_endcard. "
        "7) Add pattern_interrupt (character_callout / chart_focus / split_comparison / dialogue_banter) "
        "every 45–60s of cumulative runtime. "
        "8) On key historical or company scenes where a real photo/chart cutout would help, "
        'add a "bg_image_query" field: a short Wikimedia Commons / Pixabay-safe search query '
        '(e.g. "New York Stock Exchange trading floor", "Apple headquarters"). '
        "Return ONLY valid JSON matching the input schema, no markdown fences.\n\n"
        f"INPUT:\n{json.dumps(manifest, indent=2)}"
    )
    raw = gemini_call(DIRECTOR_MODEL, [{"parts": [{"text": prompt}]}],
                      response_mime_type="application/json", api_key=api_key)
    # Strip potential fences
    raw = raw.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    return json.loads(raw)


def prepare(api_key):
    log("Starting prepare mode")
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    ASSETS.mkdir(parents=True, exist_ok=True)

    manifest = json.loads(MANIFEST.read_text())

    # a) Cloud Scene Director Pass (Gemini polishes poses, charts, SFX)
    # Runs in try/except so a Google API hiccup cleanly falls back to local project/manifest.json
    log("Running Cloud Scene Director pass (gemini-2.5-flash)")
    try:
        refined = refine_scenes_with_gemini(manifest, api_key)
        scenes = refined.get("scenes", manifest.get("scenes", []))
        log("Gemini director pass applied successfully")
    except Exception as e:
        import traceback
        log(f"Gemini director pass failed ({e}); falling back to local project/manifest.json")
        traceback.print_exc()
        scenes = manifest.get("scenes", [])

    # b) Rate-limited TTS + exact sync
    synced_scenes = []
    cursor = 0
    for i, scene in enumerate(scenes):
        sid = scene.get("id", f"scene-{i+1}")
        sentence = scene["sentence"]
        log(f"TTS scene {i+1}/{len(scenes)} ({sid}): {sentence[:40]}...")

        try:
            wav_path = ASSETS / f"{sid}.wav"
            pcm = tts_audio(scene, api_key)
            pcm_to_wav(pcm, wav_path)

            duration = wav_duration(wav_path) + PAUSE_SEC
            duration_in_frames = max(1, int(round(duration * FPS)))
            start_frame = cursor
            chart_peak = max(0, int(duration_in_frames * 0.35))

            scene_out = {
                **scene,
                "id": sid,
                "audioFile": str(wav_path.relative_to(ROOT)),
                "startFrame": start_frame,
                "durationInFrames": duration_in_frames,
                "chartPeakFrame": chart_peak,
            }

            # Optional rich cartoon backdrop: generate via Google image generation from visual_prompt,
            # falling back to Wikimedia fetch of bg_image_query, then SVG fallback.
            bg_query = scene.get("bg_image_query")
            visual_prompt = scene.get("visual_prompt")
            bg_idx = len([s for s in synced_scenes if s.get("bgImage")]) + 1
            bg_path = None
            if visual_prompt:
                try:
                    bg_path = generate_bg_image(visual_prompt, api_key, bg_idx)
                    log(f"Generated backdrop for scene {sid} (visual_prompt)")
                except Exception as e:
                    log(f"Backdrop generation failed for scene {sid}: {e}")
            if not bg_path and bg_query:
                try:
                    img_idx = len([s for s in synced_scenes if s.get("bgImage")])
                    image_bytes = None
                    tried_queries = [bg_query]
                    for attempt in range(VISION_MAX_FALLBACKS + 1):
                        q = tried_queries[attempt] if attempt < len(tried_queries) else bg_query
                        image_bytes = fetch_best_image(q, api_key)
                        if image_bytes and verify_image_relevance(image_bytes, q, api_key):
                            break
                        if attempt < VISION_MAX_FALLBACKS:
                            tried_queries.append(f"{bg_query} editorial illustration")
                    if image_bytes:
                        bg_path = save_reference_image(image_bytes, img_idx)
                        log(f"Reference image attached for scene {sid} (query: {bg_query})")
                except Exception as e:
                    log(f"Reference image fetch failed for scene {sid}: {e}")
            if bg_path:
                scene_out["bgImage"] = bg_path
            elif not bg_path:
                log(f"Backdrop skipped for scene {sid}")

            synced_scenes.append(scene_out)
            cursor += duration_in_frames
        except Exception as e:
            import traceback
            log(f"TTS/scene processing failed for scene {sid}: {e}")
            traceback.print_exc()
            # Use fallback timing so the pipeline doesn't break
            duration_in_frames = max(1, int(round(7.0 * FPS)))
            start_frame = cursor
            chart_peak = max(0, int(duration_in_frames * 0.35))
            synced_scenes.append({
                **scene,
                "id": sid,
                "audioFile": str((ASSETS / f"{sid}.wav").relative_to(ROOT)),
                "startFrame": start_frame,
                "durationInFrames": duration_in_frames,
                "chartPeakFrame": chart_peak,
            })
            cursor += duration_in_frames

        if i < len(scenes) - 1:
            time.sleep(TTS_SLEEP)

    # Rock-solid guarantee: every scene must have a non-empty wav before prepare exits.
    missing_or_empty = [
        s.get("id", f"scene-{i+1}")
        for i, s in enumerate(synced_scenes)
        if not (ASSETS / f"{s.get('id', f'scene-{i+1}')}.wav").exists()
        or (ASSETS / f"{s.get('id', f'scene-{i+1}')}.wav").stat().st_size == 0
    ]
    if missing_or_empty:
        raise RuntimeError(
            "prepare-tts: missing or empty wav files for scenes: "
            + ", ".join(missing_or_empty)
        )

    synced_manifest = {
        **manifest,
        "scenes": synced_scenes,
        "totalFrames": cursor,
    }
    SYNCED.write_text(json.dumps(synced_manifest, indent=2))
    log(f"Wrote build/synced_manifest.json — {len(synced_scenes)} scenes, {cursor} frames total")

    # Also write src/manifest-data.ts for Root.tsx to import directly
    # (more reliable than --props with Remotion CLI)
    scenes_ts = []
    for s in synced_scenes:
        entry = {
            "id": s["id"],
            "sentence": s["sentence"],
            "audioFile": s["audioFile"],
            "startFrame": s["startFrame"],
            "durationInFrames": s["durationInFrames"],
            "chartPeakFrame": s["chartPeakFrame"],
            "template": s["template"],
        }
        for opt in ("persona", "stickmanPose", "expression", "prop", "chart", "sfx", "voice", "bgImage", "bg_image_query", "visual_prompt", "characters", "shot", "pattern_interrupt"):
            if s.get(opt):
                entry[opt] = s[opt]
        scenes_ts.append(entry)
    theme = manifest.get("theme", {})
    ts_content = f"""// Auto-generated by scripts/cloud_pipeline.py — do not edit manually
export type Scene = {{
  id: string;
  sentence: string;
  audioFile: string;
  startFrame: number;
  durationInFrames: number;
  chartPeakFrame: number;
  template: "stickman_scene" | "qr_midroll" | "qr_endcard";
  persona?: "default" | "buffett" | "dr_doom" | "iron_man" | "investor_suit" | "crowd";
  stickmanPose?: string;
  expression?: string;
  prop?: string;
  chart?: string;
  sfx?: string;
  voice?: string;
  bgImage?: string;
  bg_image_query?: string;
  visual_prompt?: string;
  shot?: "title_card" | "desk_wide" | "close_up" | "easel_chart";
  characters?: Array<{{
    persona?: string;
    pose?: string;
    expression?: string;
    prop?: string;
    anchor?: "left" | "center" | "right" | "crowd";
    x?: number;
    y?: number;
    rigScale?: number;
    darkBg?: boolean;
    zIndex?: number;
  }}>;
  pattern_interrupt?: "character_callout" | "chart_focus" | "split_comparison" | "dialogue_banter";
}};

export const scenes: Scene[] = {json.dumps(scenes_ts, indent=2)};

export const theme = {json.dumps(theme, indent=2)};

export const render_mode = {json.dumps(manifest.get("render_mode", "draft"))};
"""
    ROOT.joinpath("src", "manifest-data.ts").write_text(ts_content)
    log(f"Wrote src/manifest-data.ts — {len(scenes_ts)} scenes for Root.tsx import")


def concat():
    log("Starting concat mode")
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    inputs = [BUILD_DIR / f"chunk_{i}.mp4" for i in range(4)]
    missing = [str(p) for p in inputs if not p.exists()]
    if missing:
        log(f"Missing chunks: {missing}")
        sys.exit(1)

    list_file = BUILD_DIR / "chunks.txt"
    with open(list_file, "w") as f:
        for p in inputs:
            f.write(f"file '{p}'\n")

    out = BUILD_DIR / "final_video.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(list_file),
         "-c", "copy", str(out)],
        check=True,
    )
    log(f"Wrote {out}")


def main():
    if len(sys.argv) < 2:
        print("Usage: cloud_pipeline.py <prepare|concat>", flush=True)
        sys.exit(2)
    mode = sys.argv[1]
    if mode == "prepare":
        prepare(os.environ["GEMINI_API_KEY"])
    elif mode == "concat":
        concat()
    else:
        print(f"Unknown mode: {mode}", flush=True)
        sys.exit(2)


if __name__ == "__main__":
    main()
