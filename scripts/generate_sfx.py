#!/usr/bin/env python3
"""
Procedural SFX & ambient-bed generator (ZERO external API).
Builds crisp .wav files with Python's built-in `wave` + `math` modules so every
scene transition, icon pop-in, and stamp slam has real sound.
Outputs go to public/assets/ (scene-1.wav..scene-N.wav + ambient_bed.wav + SFX).
"""
import math
import os
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

SAMPLE_RATE = 44100
BITS = 16
CHANNELS = 1


def _frames_for(seconds: float) -> int:
    return int(SAMPLE_RATE * seconds)


def _envelope(n: int, total: int, attack: float = 0.05, release: float = 0.15) -> float:
    """ADSR-ish amplitude envelope to avoid clicks."""
    a = int(attack * total)
    r = int(release * total)
    if n < a:
        return n / max(a, 1)
    if n > total - r:
        return max(0.0, (total - n) / max(r, 1))
    return 1.0


def write_wav(path: Path, samples: list[float]) -> None:
    """samples: list of float in [-1, 1], mono."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(CHANNELS)
        w.setsampwidth(BITS // 8)
        w.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            s = max(-1.0, min(1.0, s))
            val = int(s * 32767)
            frames += val.to_bytes(2, "little", signed=True)
        w.writeframes(bytes(frames))


def sine_tone(seconds: float, freq: float, volume: float = 0.5,
              attack: float = 0.04, release: float = 0.12,
              harmonics: list[tuple[float, float]] = None) -> list[float]:
    """A musical tone: fundamental + optional harmonics, with envelope."""
    total = _frames_for(seconds)
    out = []
    for n in range(total):
        t = n / SAMPLE_RATE
        sig = math.sin(2 * math.pi * freq * t)
        for h_freq, h_amp in (harmonics or []):
            sig += h_amp * math.sin(2 * math.pi * h_freq * t)
        sig /= (1 + sum(a for _, a in (harmonics or [])))
        out.append(sig * volume * _envelope(n, total, attack, release))
    return out


def noise_burst(seconds: float, volume: float = 0.4, attack: float = 0.01,
                release: float = 0.2, band_center: float = 800.0) -> list[float]:
    """Filtered-ish noise burst (whoosh/thud/stamp)."""
    total = _frames_for(seconds)
    out = []
    # Simple first-order lowpass-ish shaping via phase accumulation for tone.
    phase = 0.0
    for n in range(total):
        t = n / SAMPLE_RATE
        # pseudo-random via sine superposition
        r = (math.sin(13.7 * t + n * 0.013) * 0.5 +
             math.sin(29.4 * t + n * 0.021) * 0.3 +
             math.sin(51.2 * t + n * 0.007) * 0.2)
        sig = r * math.exp(-t * 6)  # quick decay
        out.append(sig * volume * _envelope(n, total, attack, release))
    return out


def stamp_slam(seconds: float = 0.6, volume: float = 0.6) -> list[float]:
    """A slamming rubber-stamp: low thud + sharp click."""
    total = _frames_for(seconds)
    out = []
    for n in range(total):
        t = n / SAMPLE_RATE
        thud = math.sin(2 * math.pi * 90 * t) * math.exp(-t * 15)
        click = 1.0 if (n % int(SAMPLE_RATE * 0.04)) < int(SAMPLE_RATE * 0.01) else 0.0
        sig = thud * 0.7 + click * 0.3
        out.append(sig * volume * _envelope(n, total, 0.01, 0.25))
    return out


def cash_chime(seconds: float = 0.7, volume: float = 0.5) -> list[float]:
    """Cash register 'ding': two high notes."""
    total = _frames_for(seconds)
    out = []
    for n in range(total):
        t = n / SAMPLE_RATE
        sig = (math.sin(2 * math.pi * 880 * t) +
               math.sin(2 * math.pi * 1320 * t)) * math.exp(-t * 8)
        out.append(sig * 0.5 * volume * _envelope(n, total, 0.01, 0.35))
    return out


def whoosh(seconds: float = 0.7, volume: float = 0.45) -> list[float]:
    total = _frames_for(seconds)
    out = []
    for n in range(total):
        t = n / SAMPLE_RATE
        sweep = math.sin(2 * math.pi * (220 + 900 * t) * t)
        sig = sweep * math.exp(-t * 4)
        out.append(sig * volume * _envelope(n, total, 0.03, 0.3))
    return out


def pop_sound(seconds: float = 0.4, volume: float = 0.5) -> list[float]:
    total = _frames_for(seconds)
    out = []
    for n in range(total):
        t = n / SAMPLE_RATE
        sig = math.sin(2 * math.pi * 600 * t) * math.exp(-t * 20)
        out.append(sig * volume * _envelope(n, total, 0.005, 0.15))
    return out


def pen_draw(seconds: float = 0.9, volume: float = 0.35) -> list[float]:
    """Scratching pen on paper: short ticks."""
    total = _frames_for(seconds)
    out = []
    tick_every = int(SAMPLE_RATE * 0.12)
    for n in range(total):
        t = n / SAMPLE_RATE
        sig = 0.0
        if n % tick_every < int(SAMPLE_RATE * 0.02):
            sig = math.sin(2 * math.pi * 2200 * t) * math.exp(-t * 60)
        out.append(sig * volume * _envelope(n, total, 0.005, 0.2))
    return out


def ambient_bed(seconds: float = 30.0, volume: float = 0.12) -> list[float]:
    """Low, soft drone that plays under the whole video."""
    total = _frames_for(seconds)
    out = []
    for n in range(total):
        t = n / SAMPLE_RATE
        drone = (math.sin(2 * math.pi * 110 * t) * 0.6 +
                 math.sin(2 * math.pi * 165 * t) * 0.4)
        shimmer = math.sin(2 * math.pi * 880 * (0.5 + 0.3 * math.sin(t))) * 0.15
        out.append((drone + shimmer) * volume * 0.5)
    return out


def scene_tone(seconds: float, base_freq: float, volume: float = 0.45) -> list[float]:
    """A distinct per-scene voiceover surrogate tone."""
    return sine_tone(seconds, base_freq, volume=volume,
                     harmonics=[(base_freq * 2, 0.35), (base_freq * 3, 0.15)])


SCENE_FREQS = {
    "scene-1": 220,   # A3 - crash hook
    "scene-2": 165,   # E3 - debt
    "scene-3": 330,   # E4 - credit card
    "scene-4": 130,   # C3 - minimum payment
    "scene-5": 523,   # C5 - QR midroll ding-high
    "scene-6": 110,   # A2 - delinquency low
    "scene-7": 392,   # G4 - vault/escape
    "scene-8": 262,   # C4 - resolve
}


def main() -> None:
    # Per-scene audio (roughly 8.5s, longer than any scene)
    for scene_id, freq in SCENE_FREQS.items():
        write_wav(ASSETS / f"{scene_id}.wav", scene_tone(8.5, freq))

    # Ambient bed under the whole video
    write_wav(ASSETS / "ambient_bed.wav", ambient_bed(30.0))

    # SFX library
    write_wav(ASSETS / "whoosh.wav", whoosh(0.7))
    write_wav(ASSETS / "pop.wav", pop_sound(0.4))
    write_wav(ASSETS / "stamp.wav", stamp_slam(0.6))
    write_wav(ASSETS / "cash.wav", cash_chime(0.7))
    write_wav(ASSETS / "ding.wav", cash_chime(0.5))
    write_wav(ASSETS / "pen_draw.wav", pen_draw(0.9))
    write_wav(ASSETS / "thud.wav", noise_burst(0.5))

    print(f"Generated {len(list(ASSETS.glob('*.wav')))} wav files into {ASSETS}")


if __name__ == "__main__":
    main()
