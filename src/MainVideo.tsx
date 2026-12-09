import React from "react";
import { Audio, Sequence, useVideoConfig, useCurrentFrame, staticFile } from "remotion";
import type { Scene, Theme } from "./Root";
import { StickmanRig } from "./templates/2_characters";
import { doom_monarch_skin, crimson_hero_skin } from "./templates/2_characters/charCast";
import { SceneBackdrops } from "./templates/1_backgrounds";
import {
  cameraDriftStyle,
  sceneTransitionStyle,
  crashZoom,
  whipPan,
  screenShake,
  splitScreenVS,
  tornPaperSplit,
} from "./templates/6_cameras_motion";
import QRCodeOverlay from "./QRCodeOverlay";
import {
  UniversalIconBadge,
  SpeechThoughtBubble,
  VersusBadge,
  StickyDateTag,
  BullionStack,
  BrassScale,
  AnalogGauge,
  QuoteCard,
} from "./templates/4_icons_badges";
import { SafePriceTagBadge, SafeRubberStamp, CoreTypewriter } from "../templates/core/engine";
import { ThemeDepth } from "../templates/core/themes";
import { StatCompareMeter, BlackScreenTypewriter } from "./templates/5_infographics_text";

const INK = "#111827";
const PAPER = "#F5F0E6";
const CREAM = "#F5F0E6";
const BLACK = "#09090B";
const ELECTRIC_PINK = "#FF2E93";
const PAPER_BRIGHT = "#F5F2EB";   // warm off-white textured paper for bright explainer scenes
const NAVY_DARK = "#16213E";      // rich deep navy/slate for dark/secret scenes
const NAVY_GLOW = "#2563EB";      // bright blue radial center glow for dark scenes

type Manifest = {
  scenes?: Scene[];
  theme?: Theme;
  render_mode?: "draft" | "final";
  [key: string]: any;
};

// Read the authoritative project/manifest.json at render time so the scenes
// rendered always match the manifest (gitignored, restored in CI via manifest_gz_b64).
let manifestScenes: Scene[] = [];
let manifestTheme: Theme | undefined;
let manifestRenderMode: "draft" | "final" = "draft";
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const manifest = require("../project/manifest.json") as Manifest;
  if (Array.isArray(manifest?.scenes)) manifestScenes = manifest.scenes;
  if (manifest?.theme) manifestTheme = manifest.theme;
  if (manifest?.render_mode) manifestRenderMode = manifest.render_mode;
} catch {
  // manifest.json unavailable locally; props passed in will be used instead.
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; sceneId: string },
  { hasError: boolean; errorMessage?: string }
> {
  state = { hasError: false, errorMessage: undefined };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error.message };
  }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`SceneErrorBoundary caught error in scene ${this.props.sceneId}:`, error, errorInfo.componentStack);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#FEE2E2",
            border: "4px solid #EF4444",
            color: "#991B1B",
            fontFamily: "monospace",
            fontSize: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            zIndex: 50,
            padding: 24,
            textAlign: "center",
          }}
        >
          <div>Scene failed to render: {this.props.sceneId}</div>
          {this.state.errorMessage && (
            <div style={{ marginTop: 10, fontSize: 22, whiteSpace: "pre-wrap" }}>
              {this.state.errorMessage}
            </div>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

const DotGrid = ({ theme }: { theme?: Theme }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage: `radial-gradient(${(theme?.accentPrimary ?? "#10B981")} 0.6px, transparent 0.6px), radial-gradient(${(theme?.accentPrimary ?? "#10B981")} 0.6px, transparent 0.6px)`,
      backgroundSize: "32px 32px",
      backgroundPosition: "0 0, 16px 16px",
      opacity: 0.12,
      pointerEvents: "none",
      zIndex: 0,
    }}
  />
);

const BgPropSilhouette = ({ bgProp }: { bgProp?: string }) => {
  if (!bgProp || bgProp === "none") return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1, overflow: "hidden" }}>
      {bgProp === "skyline" && (
        <svg width="1920" height="220" style={{ position: "absolute", bottom: 80, left: 0 }}>
          <path d="M0 220 L180 150 L240 190 L300 110 L420 170 L520 100 L620 140 L720 90 L840 130 L940 100 L1060 150 L1160 110 L1280 170 L1380 120 L1500 160 L1620 100 L1740 140 L1860 110 L1920 220 Z" fill="#18181B" opacity="0.2" />
        </svg>
      )}
      {bgProp === "ticker" && (
        <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, height: 28, background: "#18181B", opacity: 0.15, overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: "100%", color: "#10B981", fontFamily: "monospace", fontSize: 18, whiteSpace: "nowrap" }}>
            $19.1T  ▲ 3.2%  24% APR  ▲ 1.1%  Delinquency  ▲ 0.8%  Net Worth  ▼ 2.4%
          </div>
        </div>
      )}
      {bgProp === "vault" && (
        <div style={{ position: "absolute", bottom: 100, left: "50%", transform: "translateX(-50%)", width: 200, height: 140, border: "3px solid #18181B", borderRadius: 12, opacity: 0.15 }} />
      )}
      {bgProp === "crowd" && (
        <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 10, opacity: 0.15 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ width: 12, height: 20, background: "#18181B", borderRadius: 2 }} />
          ))}
        </div>
      )}
    </div>
  );
};

// ---- Dense storytelling props: no empty rooms ----
// Renders environment-specific visual density (desk, wall screen, coins, city skyline,
// crowd bubbles, stat cards, trend arrows, map pins) matched to each scene's shot/environment.
const DenseSceneProps = ({
  scene,
  shot,
  currentFrame,
  t,
}: {
  scene: any;
  shot: string;
  currentFrame: number;
  t: number;
}) => {
  const barGrow = Math.min(1, Math.max(0, t / 60));
  const pulse = Math.sin(currentFrame / 20) * 0.3 + 0.7;
  const isDark = (scene.environment ?? "").includes("Space") || (scene.environment ?? "").includes("SciFi") || scene.lighting === "night" || scene.environment === "VehiclePOV";

  // Shared: floating dollar bills/coins (scattered across scene)
  const floatingBills = [
    { x: 150, y: 300, r: 0 },
    { x: 1700, y: 250, r: 40 },
    { x: 300, y: 700, r: 80 },
    { x: 1600, y: 750, r: 120 },
    { x: 900, y: 150, r: 160 },
  ].map((b, i) => (
    <g key={i} style={{ transform: `rotate(${b.r}deg)`, transformOrigin: `${b.x}px ${b.y}px` }}>
      <rect x={b.x} y={b.y} width="44" height="30" fill="#FBBF24" stroke={INK} strokeWidth="4" />
      <text x={b.x + 22} y={b.y + 22} fontSize="20" fill={INK} fontWeight="bold" fontFamily="monospace" textAnchor="middle" dominantBaseline="middle">$</text>
      <circle cx={b.x + 10} cy={b.y + 40} r="8" fill="#FACC15" stroke={INK} strokeWidth="2" opacity={0.9} />
    </g>
  ));

  // Shared: stacked coin/cash icons (lower-left corner stack)
  const coinStack = [
    { x: 120, y: 900 },
    { x: 150, y: 870 },
    { x: 180, y: 840 },
  ].map((c, i) => (
    <g key={i} transform={`translate(${c.x}, ${c.y})`}>
      <circle cx="20" cy="20" r="20" fill="#FBBF24" stroke={INK} strokeWidth="4" />
      <circle cx="20" cy="20" r="10" fill="#F59E0B" />
      <text x="20" y="26" fontSize="14" fill={INK} fontWeight="bold" fontFamily="monospace" textAnchor="middle" dominantBaseline="middle">$</text>
    </g>
  ));

  // ---- Boardroom / Office: wide conference desk + wall screen chart + floating dollars + presenter ----
  if (scene.environment === "EpicAndOfficialInterior" || scene.environment === "office_desk") {
    return (
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 25, display: "block" }}>
        <g>
        {/* Wide conference desk (foreground, overlaps character lower body) */}
        <rect x="200" y="620" width="1520" height="120" fill="#8B5A2B" stroke={INK} strokeWidth="6" />
        <rect x="200" y="620" width="1520" height="10" fill={INK} />
        {/* Desk wood grain detail */}
        <line x1="200" y1="650" x2="1720" y2="650" stroke="#6B4A2B" strokeWidth="2" opacity="0.6" />
        <line x1="200" y1="700" x2="1720" y2="700" stroke="#6B4A2B" strokeWidth="2" opacity="0.6" />
        {/* Wall screen: DEBT CURVE TV screen - centered on back wall (x: 680, y: 120, width: 560, height: 260) */}
        <rect x="680" y="120" width="560" height="260" fill="#0B0C10" stroke={INK} strokeWidth="6" />
        <rect x="700" y="140" width="520" height="220" fill="#1E293B" />
        {/* Chart grid lines */}
        {[100, 160, 220].map((gy) => (
          <line key={gy} x1="720" y1={140 + gy} x2="1200" y2={140 + gy} stroke="#334155" strokeWidth="1" opacity="0.4" />
        ))}
        {[860, 960, 1060].map((gx) => (
          <line key={gx} x1={gx} y1="140" x2={gx} y2="360" stroke="#334155" strokeWidth="1" opacity="0.4" />
        ))}
        {/* Rising chart line (green) with arrow head - adjusted for centered screen */}
        <path d={`M750 340 Q900 ${200 - 60 * barGrow} 1000 ${160 - 40 * barGrow} T1180 ${120 - 20 * barGrow}`} fill="none" stroke="#10B981" strokeWidth="6" strokeDasharray={`200 ${200 * (1 - barGrow)}`} />
        <path d={`M750 340 Q900 ${200 - 60 * barGrow} 1000 ${160 - 40 * barGrow} T1180 ${120 - 20 * barGrow}`} fill="none" stroke="#10B981" strokeWidth="3" opacity={0.3} />
        {/* Arrow head at end of rising line */}
        <path d={`M1160 ${130 - 20 * barGrow} L1190 ${110 - 20 * barGrow} L1170 ${120 - 20 * barGrow} Z`} fill="#10B981" stroke={INK} strokeWidth="2" />
        {/* Dip line (red) below */}
        <path d={`M750 220 Q900 ${240 + 40 * barGrow} 1000 ${260 + 25 * barGrow} T1180 ${280 + 10 * barGrow}`} fill="none" stroke="#EF4444" strokeWidth="5" strokeDasharray={`180 ${180 * (1 - barGrow)}`} opacity={0.9} />
        {/* Screen title — driven by scene.monitor (never hardcoded DEBT CURVE) */}
        <text x="960" y="170" fontSize="30" fill="#FFFFFF" fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle">{scene.monitor ?? ""}</text>
        {/* RATES 7% gauge on upper-left wall (only one gauge, no duplicate behind TV) */}
        <g transform="translate(400, 200)">
          <circle cx="0" cy="0" r="100" fill="#0B0C10" stroke={INK} strokeWidth="4" />
          <circle cx="0" cy="0" r="90" fill="#1E293B" />
          <text x="0" y="-70" fontSize="22" fill="#FACC15" fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle">RATES</text>
          <text x="0" y="-40" fontSize="36" fill="#FFFFFF" fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle">7%</text>
          <path d="M-70 0 Q0 -70 70 0" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 0 L0 -60" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* Floating dollar bills across boardroom */}
        {floatingBills}
        {/* Stacked coins bottom-left */}
        {coinStack}
        {/* Presenter pointer arrow from character to chart - adjusted for centered TV */}
        <line x1="850" y1="420" x2="960" y2="250" stroke="#FBBF24" strokeWidth="5" strokeLinecap="round" />
        <path d="M950 240 L980 260 L930 260 Z" fill="#FBBF24" stroke={INK} strokeWidth="2" />
        </g>
      </svg>
    );
  }

  // ---- City / Crowd: layered skyline with lit windows, clouds, streetlamps, sidewalk + shocked crowd bubbles ----
  if (scene.environment === "UrbanAndExterior" || scene.environment === "CityStreet" || scene.environment === "city_crisis") {
    return (
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 25, display: "block" }}>
        <g>
        {/* Sky with drifting clouds */}
        <ellipse cx={200 + Math.sin(currentFrame / 60) * 10} cy="150" rx="130" ry="60" fill="#FFFFFF" opacity="0.7" />
        <ellipse cx={900 + Math.cos(currentFrame / 70) * 12} cy="180" rx="160" ry="70" fill="#FFFFFF" opacity="0.6" />
        <ellipse cx={1500 + Math.sin(currentFrame / 60) * 10} cy="140" rx="130" ry="60" fill="#FFFFFF" opacity="0.7" />
        {/* Layered city skyline buildings with lit yellow windows */}
        <g fill="#1E293B" stroke={INK} strokeWidth="3">
          <rect x="0" y="420" width="260" height="400" />
          {[60, 110, 160, 210].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="460" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="520" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="580" width="34" height="44" fill="#FACC15" opacity="0.9" />
            </g>
          ))}
          <rect x="300" y="340" width="320" height="480" />
          {[340, 400, 460, 520, 580].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="380" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="440" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="500" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="560" width="34" height="44" fill="#FACC15" opacity="0.9" />
            </g>
          ))}
          <rect x="700" y="300" width="300" height="520" />
          {[740, 800, 860, 920, 980].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="340" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="400" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="460" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="520" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="580" width="34" height="44" fill="#FACC15" opacity="0.9" />
            </g>
          ))}
          <rect x="1100" y="380" width="260" height="440" />
          {[1140, 1200, 1260, 1320].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="420" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="480" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="540" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="600" width="34" height="44" fill="#FACC15" opacity="0.9" />
            </g>
          ))}
          <rect x="1380" y="400" width="420" height="420" />
          {[1420, 1480, 1540, 1600, 1660, 1720].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="440" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="500" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="560" width="34" height="44" fill="#FACC15" opacity="0.9" />
              <rect x={wx} y="620" width="34" height="44" fill="#FACC15" opacity="0.9" />
            </g>
          ))}
        </g>
        {/* Streetlamps */}
        {[150, 550, 950, 1350, 1750].map((sx, i) => (
          <g key={i}>
            <rect x={sx} y="100" width="6" height="340" fill="#18181B" />
            <circle cx={sx + 3} cy="100" r="10" fill="#FACC15" />
            <path d={`M${sx + 3} 110 Q${sx + 40} 150 ${sx + 80} 110`} fill="none" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
        {/* Ground sidewalk line */}
        <rect x="0" y="800" width="1920" height="20" fill="#334155" stroke={INK} strokeWidth="2" />
        <rect x="0" y="820" width="1920" height="260" fill="#0F172A" stroke={INK} strokeWidth="3" />
        <line x1="0" y1="940" x2="1920" y2="940" stroke="#FACC15" strokeWidth="4" strokeDasharray="40,40" />
        {/* Shocked/questioning speech bubbles above crowd */}
        <g>
          <g transform="translate(300, 220)">
            <rect x="0" y="0" width="150" height="60" fill="#FFFFFF" stroke={INK} strokeWidth="3" rx="12" />
            <path d="M75 60 L81 76 L69 60 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
            <text x="75" y="38" fontSize="22" fill={INK} fontWeight="700" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">?</text>
          </g>
          <g transform="translate(1450, 200)">
            <rect x="0" y="0" width="150" height="60" fill="#FFFFFF" stroke={INK} strokeWidth="3" rx="12" />
            <path d="M75 60 L81 76 L69 60 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
            <text x="75" y="38" fontSize="22" fill={INK} fontWeight="700" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">WOW</text>
          </g>
        </g>
        {/* Floating dollar bills over city */}
        {floatingBills}
        </g>
      </svg>
    );
  }

  // ---- Stat Hook & Data: bold kinetic stat cards, trend arrows, stacked coins, map pins ----
  if (shot === "title_card" || scene.environment === "WorldMap" || scene.environment === "split_comparison") {
    return (
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 25, display: "block" }}>
        <g>
        {/* Bold kinetic stat card */}
        <rect x="100" y="120" width="560" height="200" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
        <rect x="100" y="120" width="560" height="60" fill="#10B981" />
        <text x="380" y="160" fontSize="32" fill="#FFFFFF" fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">STAT HOOK</text>
        <text x="380" y="240" fontSize="64" fill={INK} fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">$40T</text>
        {/* Rising trend arrow */}
        <path d="M700 200 L780 140 L760 150 L820 130 L880 170" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M870 160 L900 140 L880 150 Z" fill="#EF4444" stroke={INK} strokeWidth="2" />
        {/* Stacked coins/cash icons */}
        {coinStack}
        {/* Glowing map pins (WorldMap) */}
        {scene.environment === "WorldMap" && (
          <g>
            {[500, 960, 1420].map((mx, i) => {
              const my = 300 + i * 130;
              const pulseR = 14 + pulse * 8;
              return (
                <g key={i}>
                  <circle cx={mx} cy={my} r={pulseR} fill="#EF4444" opacity={pulse * 0.35} />
                  <circle cx={mx} cy={my} r="7" fill="#EF4444" stroke={INK} strokeWidth="2" />
                  <rect x={mx - 1} y={my - 24} width="2" height="24" fill="#EF4444" />
                  <text x={mx} y={my - 36} fontSize="16" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                    {i === 0 ? "NY" : i === 1 ? "LDN" : "TKY"}
                  </text>
                </g>
              );
            })}
            {/* Multi-pin glowing connection lines */}
            <line x1="500" y1="300" x2="960" y2="430" stroke="#2563EB" strokeWidth="3" strokeDasharray="10,10" opacity={0.8} />
            <line x1="960" y1="430" x2="1420" y2="560" stroke="#2563EB" strokeWidth="3" strokeDasharray="10,10" opacity={0.8} />
            <line x1="500" y1="300" x2="1420" y2="560" stroke="#FACC15" strokeWidth="2" strokeDasharray="6,6" opacity="0.6" />
          </g>
        )}
        </g>
      </svg>
    );
  }

  // Default: floating bills + coins for any other scene
  return (
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 25, display: "block" }}>
      <g>
        {floatingBills}
        {coinStack}
      </g>
    </svg>
  );
};

const SceneStage = ({
  scene,
  renderMode,
  theme,
  durationInFrames,
  cameraTransform,
  cameraType,
}: {
  scene: Scene;
  renderMode: "draft" | "final";
  theme?: Theme;
  durationInFrames: number;
  cameraTransform?: string | null;
  cameraType?: string;
}) => {
  const currentFrame = useCurrentFrame();
  // Remotion: useCurrentFrame() inside a <Sequence> is already relative to
  // sequence start (scene.startFrame). Do not subtract sceneStart again.
  const t = currentFrame;
  const sceneProgress = Math.min(1, Math.max(0, t / (durationInFrames || 1)));

  // Camera drift + scene transition via templates/6_cameras_motion
  const cameraStyle = cameraDriftStyle({ sceneProgress });
  const { slideX, scalePunch, isEntering, isExiting } = sceneTransitionStyle({
    t,
    durationInFrames,
  });

  // Active camera motion: whip pan shake
  const shakeTransform = cameraType === "whipan" ? screenShake({ t, startFrame: 2, durationFrames: 12, intensity: 14, type: "directional" }).transform : null;

  const chartPeakFrame = scene.chartPeakFrame ?? Math.floor(durationInFrames / 2);
  const shot = scene.shot ?? "desk_wide";
  const isDarkScene = (scene.environment ?? "").includes("Space") || (scene.environment ?? "").includes("SciFi") || scene.lighting === "night" || scene.environment === "VehiclePOV";

  // ---- blackscreen_typewriter: pure black screen + white handwritten typewriter ----
  if (shot === "blackscreen_typewriter") {
    const title = scene.sentence ?? scene.text ?? scene.headline ?? scene.vo ?? scene.id;
    const titleOpacity = Math.min(1, Math.max(0, t / 24));
    const titleScale = 0.85 + 0.15 * Math.min(1, Math.max(0, t / 24));
    return (
      <>
        {/* Pure black background layer (no transform, no camera drift) - covers full viewport */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#000000",
            zIndex: 5,
          }}
        />
        {/* Typewriter text with camera transform - centered properly */}
        <svg
          width="1920"
          height="1080"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: titleOpacity,
            transform: `scale(${cameraStyle.zoom * scalePunch * titleScale}) translate(${cameraStyle.panX + slideX}px, ${cameraStyle.panY}px)`,
            transformOrigin: "center center",
            zIndex: 20,
            pointerEvents: "none",
            display: "block",
          }}
        >
          <BlackScreenTypewriter
            x={0}
            y={0}
            text={title}
            fontSize={54}
            textColor="#FFFFFF"
            width={1920}
            height={1080}
            lineHeight={56}
            bgColor="transparent"
          />
        </svg>
      </>
    );
  }

  // ---- title_card: crisp high-contrast palette (never pure black) ----
  if (shot === "title_card") {
    const title = scene.sentence ?? scene.id;
    const titleOpacity = Math.min(1, Math.max(0, t / 24)); // fade in over 24 frames
    const titleScale = 0.85 + 0.15 * Math.min(1, Math.max(0, t / 24));
    const isDarkScene = (scene.environment ?? "").includes("Space") || (scene.environment ?? "").includes("SciFi") || scene.lighting === "night";
    const titleBg = isDarkScene ? NAVY_DARK : PAPER_BRIGHT;
    const titleGlow = isDarkScene ? `radial-gradient(circle at 50% 50%, ${NAVY_GLOW} 0%, ${NAVY_DARK} 70%)` : "none";
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: titleBg,
          backgroundImage: titleGlow,
          transform: `scale(${cameraStyle.zoom * scalePunch}) translate(${cameraStyle.panX + slideX}px, ${cameraStyle.panY}px)`,
          transformOrigin: "center center",
          zIndex: 10,
          overflow: "hidden",
        }}
      >
        {/* Core Typewriter headline — Electric Pink with ink outline, safe-margin positioned */}
        <svg
          width="1920"
          height="1080"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
            transformOrigin: "center center",
            zIndex: 20,
            pointerEvents: "none",
            display: "block",
          }}
        >
          <CoreTypewriter
            x={120}
            y={720}
            text={title}
            fontSize={56}
            textColor={ELECTRIC_PINK}
            highlightColor="transparent"
            width={1680}
            lineHeight={64}
          />
        </svg>
      </div>
    );
  }

  // ---- torn_paper_split: 2-panel jagged torn-paper divider with 4 visual layers ----
  if (shot === "torn_paper_split") {
    const leftContent = scene.leftPanelContent ?? scene.left ?? {};
    const rightContent = scene.rightPanelContent ?? scene.right ?? {};
    const panelWidth = (1920 - 24) / 2;
    const leftX = 0;
    const rightX = panelWidth + 24;
    const panelHeight = 1080;
    const paperColor = "#FAF7F0";
    const tearColor = "#18181A";
    const leftCenterX = leftX + panelWidth / 2;  // 468
    const rightCenterX = rightX + panelWidth / 2; // 1452



    // Torn paper path for left panel (right edge jagged)
    const leftPanelPath = `M${leftX} 0 L${leftX + panelWidth} 0 L${leftX + panelWidth} 1080 L${leftX} 1080 Z`;
    // Torn paper path for right panel (left edge jagged)
    const rightPanelPath = `M${rightX} 0 L${rightX + panelWidth} 0 L${rightX + panelWidth} 1080 L${rightX} 1080 Z`;

    // Scene-specific props from manifest
    const leftTitle = leftContent.label ?? leftContent.title ?? "";
    const rightTitle = rightContent.label ?? rightContent.title ?? "";
    const leftIcons = leftContent.icons ?? [];
    const rightIcons = rightContent.icons ?? [];
    const leftPersona = leftContent.persona ?? "default";
    const rightPersona = rightContent.persona ?? "default";
    const leftExpression = leftContent.expression ?? "neutral";
    const rightExpression = rightContent.expression ?? "neutral";
    const leftProp = leftContent.prop ?? "none";
    const rightProp = rightContent.prop ?? "none";
    const sceneProp = scene.prop ?? ""; // BrassScale | CircularLoop | PowerGrid | EraCompare
    const leftTitleLower = leftTitle.toLowerCase();
    const rightTitleLower = rightTitle.toLowerCase();

    // Subtle background chart/grid silhouettes (opacity 0.12)
    const bgGridOpacity = "0.12";
    const gridX = [100, 200, 300, 400, 500, 600, 700, 800];
    const gridY = [200, 400, 600, 800];

    // Determine which center prop to render
    const isBrassScale = sceneProp === "BrassScale" || scene.scale === true || leftTitleLower.includes("spending") || leftTitleLower.includes("debt today") || rightTitleLower.includes("spending") || rightTitleLower.includes("debt today");
    const isCircularLoop = sceneProp === "CircularLoop" || leftTitleLower.includes("10b") || rightTitleLower.includes("10b");
    const isPowerGrid = sceneProp === "PowerGrid" || leftTitleLower.includes("data center") || rightTitleLower.includes("power grid");
    const isEraCompare = sceneProp === "EraCompare" || leftTitleLower.includes("1999") || rightTitleLower.includes("2026");

    return (
      <svg
        width="1920"
        height="1080"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `scale(${cameraStyle.zoom * scalePunch}) translate(${cameraStyle.panX + slideX}px, ${cameraStyle.panY}px)`,
          transformOrigin: "center center",
          zIndex: 10,
          display: "block",
        }}
      >
        {/* Left panel background: solid pale pink #FEE2E2 */}
        <path d={leftPanelPath} fill="#FEE2E2" stroke={tearColor} strokeWidth={2} />
        {/* Right panel background: solid pale blue #DBEAFE */}
        <path d={rightPanelPath} fill="#DBEAFE" stroke={tearColor} strokeWidth={2} />
        {/* Torn divider line with drop shadow */}
        <defs>
          <filter id="tearShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
            <feOffset dx="2" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.35" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M962 2 Q956 92 968 182 Q956 272 968 362 Q956 452 968 542 Q956 632 968 722 Q956 812 968 902 Q956 992 962 1082"
          fill="none"
          stroke="#000000"
          strokeWidth={4}
          opacity="0.25"
        />
        <path
          d="M960 0 Q954 90 966 180 Q954 270 966 360 Q954 450 966 540 Q954 630 966 720 Q954 810 966 900 Q954 990 960 1080"
          fill="none"
          stroke={tearColor}
          strokeWidth={4}
        />

        {/* Subtle background grid/chart silhouettes (opacity 0.12) */}
        <g opacity={bgGridOpacity}>
          {/* Left panel grid */}
          <g transform={`translate(${leftX}, 0)`}>
            {gridX.map((gx) => (
              <line key={gx} x1={gx} y1="100" x2={gx} y2="980" stroke="#1A1A1A" strokeWidth="1" strokeDasharray="8,8" />
            ))}
            {gridY.map((gy) => (
              <line key={gy} x1="50" y1={gy} x2="900" y2={gy} stroke="#1A1A1A" strokeWidth="1" strokeDasharray="8,8" />
            ))}
          </g>
          {/* Right panel grid */}
          <g transform={`translate(${rightX}, 0)`}>
            {gridX.map((gx) => (
              <line key={gx} x1={gx} y1="100" x2={gx} y2="980" stroke="#1A1A1A" strokeWidth="1" strokeDasharray="8,8" />
            ))}
            {gridY.map((gy) => (
              <line key={gy} x1="50" y1={gy} x2="900" y2={gy} stroke="#1A1A1A" strokeWidth="1" strokeDasharray="8,8" />
            ))}
          </g>
        </g>

        {/* ========== LAYER 1: Bold Comparison Headlines (56px bold, #1A1A1A, y:140) ========== */}
        {leftTitle && (
          <text
            x={leftCenterX}
            y={140}
            fill="#1A1A1A"
            fontSize={56}
            fontWeight="bold"
            fontFamily="Georgia, serif"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {leftTitle}
          </text>
        )}
        {rightTitle && (
          <text
            x={rightCenterX}
            y={140}
            fill="#1A1A1A"
            fontSize={56}
            fontWeight="bold"
            fontFamily="Georgia, serif"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {rightTitle}
          </text>
        )}

        {/* ========== LAYER 2: Two Stickman Analysts (180-degree framing) ========== */}
        {/* Characters rendered from scene.characters[] (manifest-driven),
             falling back to leftPanelContent/rightPanelContent if not present */}
        {(() => {
          const chars = (scene as any).characters && (scene as any).characters.length > 0
            ? (scene as any).characters
            : [
                {
                  persona: leftPersona ?? "analyst",
                  pose: "presenting",
                  expression: leftExpression ?? "neutral",
                  prop: leftProp ?? "none",
                  anchor: "left",
                  x: 340,
                  y: 580,
                  rigScale: 1,
                  darkBg: false,
                  mirror: false,
                },
                {
                  persona: rightPersona ?? "investor_suit",
                  pose: "presenting",
                  expression: rightExpression ?? "neutral",
                  prop: rightProp ?? "none",
                  anchor: "right",
                  x: 1580,
                  y: 580,
                  rigScale: 1,
                  darkBg: false,
                  mirror: true,
                },
              ];
          return chars.map((c: any, i: number) => (
            <g key={`split-char-${i}`} transform={`translate(${c.x}, ${c.y})${c.mirror ? " scale(-1, 1)" : ""}`}>
              <StickmanRig
                persona={c.persona}
                pose={c.pose}
                expression={c.expression}
                prop={c.prop}
                frame={currentFrame}
                sceneStart={scene.startFrame}
                chartPeakFrame={chartPeakFrame}
                x={0}
                y={0}
                rigScale={c.rigScale ?? 1}
                darkBg={c.darkBg ?? false}
              />
            </g>
          ));
        })()}

        {/* ========== LAYER 3: Scene-Specific Center Props ========== */}

        {/* BRASS SCALE: large tilted gold BrassScale at (960, 580) tipping down on left */}
        {isBrassScale && (
          <g transform="translate(960, 580) scale(1.5) translate(-960, -580)">
            {/* Center pillar */}
            <rect x="-4" y="-150" width="8" height="300" fill="#D97706" stroke="#1A1A1A" strokeWidth="4" />
            {/* Tilted beam (left side down) */}
            <line x1="-160" y1="20" x2="160" y2="-20" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
            {/* Pivot */}
            <circle cx="0" cy="0" r="12" fill="#F59E0B" stroke="#1A1A1A" strokeWidth="4" />
            {/* Left pan (lower - heavier) */}
            <g transform="translate(-160, 50)">
              <ellipse cx="0" cy="0" rx="80" ry="24" fill="#F59E0B" stroke="#1A1A1A" strokeWidth="4" />
              <line x1="-80" y1="0" x2="-80" y2="-60" stroke="#D97706" strokeWidth="6" />
              <line x1="80" y1="0" x2="80" y2="-60" stroke="#D97706" strokeWidth="6" />
              <text x="0" y="65" fill="#1A1A1A" fontSize="26" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">$2.5T SPENDING</text>
            </g>
            {/* Right pan (higher - lighter) */}
            <g transform="translate(160, -50)">
              <ellipse cx="0" cy="0" rx="80" ry="24" fill="#F59E0B" stroke="#1A1A1A" strokeWidth="4" />
              <line x1="-80" y1="0" x2="-80" y2="-60" stroke="#D97706" strokeWidth="6" />
              <line x1="80" y1="0" x2="80" y2="-60" stroke="#D97706" strokeWidth="6" />
              <text x="0" y="65" fill="#1A1A1A" fontSize="26" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">$150B REVENUE</text>
            </g>
          </g>
        )}

        {/* CIRCULAR LOOP: $10B cash briefcase left (680, 560), GPU microchip right (1240, 560), curved arrows */}
        {isCircularLoop && (
          <>
            {/* Left: green $10B cash briefcase */}
            <g transform="translate(680, 560) scale(1.5) translate(-680, -560)">
              <rect x="-60" y="-50" width="120" height="100" fill="#10B981" stroke="#1A1A1A" strokeWidth="4" rx="8" />
              <rect x="-50" y="-40" width="100" height="30" fill="#059669" stroke="#1A1A1A" strokeWidth="2" rx="4" />
              <text x="0" y="20" fill="#FFFFFF" fontSize="28" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">$10B</text>
              <text x="0" y="55" fill="#FFFFFF" fontSize="16" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">INVESTMENT</text>
            </g>
            {/* Right: golden GPU microchip */}
            <g transform="translate(1240, 560) scale(1.5) translate(-1240, -560)">
              <rect x="-55" y="-55" width="110" height="110" fill="#F59E0B" stroke="#1A1A1A" strokeWidth="4" rx="12" />
              {/* Chip details */}
              <rect x="-40" y="-30" width="80" height="60" fill="#D97706" stroke="#1A1A1A" strokeWidth="2" rx="4" />
              <g fill="#1A1A1A">
                <rect x="-35" y="-25" width="12" height="12" rx="2" />
                <rect x="23" y="-25" width="12" height="12" rx="2" />
                <rect x="-35" y="13" width="12" height="12" rx="2" />
                <rect x="23" y="13" width="12" height="12" rx="2" />
              </g>
              <text x="0" y="75" fill="#1A1A1A" fontSize="18" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">H100 CLUSTER</text>
            </g>
            {/* Curved circular arrows: green from left to right (top), gold from right to left (bottom) */}
            <g fill="none" strokeWidth="6" strokeLinecap="round">
              {/* Top arrow: green, left to right */}
              <path d="M740 480 Q960 380 1180 480" stroke="#10B981" />
              <path d="M1165 485 L1185 480 L1165 475" fill="#10B981" stroke="#1A1A1A" strokeWidth="2" />
              {/* Bottom arrow: gold, right to left */}
              <path d="M1180 640 Q960 740 740 640" stroke="#F59E0B" />
              <path d="M755 635 L735 640 L755 645" fill="#F59E0B" stroke="#1A1A1A" strokeWidth="2" />
            </g>
          </>
        )}

        {/* POWER GRID: server tower left (680, 540), utility poles right (1240, 540) */}
        {isPowerGrid && (
          <>
            {/* Left: dark server tower with glowing green LEDs */}
            <g transform="translate(680, 540) scale(1.5) translate(-680, -540)">
              {/* Server rack body */}
              <rect x="-50" y="-120" width="100" height="240" fill="#1F2937" stroke="#1A1A1A" strokeWidth="4" rx="6" />
              {/* LED rows */}
              {[ -90, -60, -30, 0, 30, 60, 90 ].map((ly, i) => (
                <g key={i} transform={`translate(0, ${ly})`}>
                  <circle cx="-30" cy="0" r="6" fill="#10B981" opacity="0.9" />
                  <circle cx="0" cy="0" r="6" fill="#10B981" opacity="0.9" />
                  <circle cx="30" cy="0" r="6" fill="#10B981" opacity="0.9" />
                </g>
              ))}
              <text x="0" y="140" fill="#1A1A1A" fontSize="22" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">AI DATA CENTER</text>
            </g>
            {/* Right: wooden utility poles with red warning sparks + +40% ELECTRIC BILL */}
            <g transform="translate(1240, 540) scale(1.5) translate(-1240, -540)">
              {/* Utility pole */}
              <rect x="-8" y="-140" width="16" height="200" fill="#8B5A2B" stroke="#1A1A1A" strokeWidth="3" />
              {/* Cross arms */}
              <rect x="-50" y="-130" width="100" height="10" fill="#8B5A2B" stroke="#1A1A1A" strokeWidth="2" />
              <rect x="-50" y="-60" width="100" height="10" fill="#8B5A2B" stroke="#1A1A1A" strokeWidth="2" />
              {/* Red warning sparks */}
              <g fill="#EF4444">
                <circle cx="-40" cy="-135" r="8" />
                <circle cx="40" cy="-135" r="8" />
                <circle cx="-40" cy="-65" r="8" />
                <circle cx="40" cy="-65" r="8" />
              </g>
              {/* +40% ELECTRIC BILL sheet */}
              <g transform="translate(0, 80)">
                <rect x="-90" y="0" width="180" height="100" fill="#FEF08A" stroke="#EF4444" strokeWidth="4" rx="4" />
                <text x="0" y="35" fill="#EF4444" fontSize="28" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">+40%</text>
                <text x="0" y="65" fill="#1A1A1A" fontSize="20" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">ELECTRIC BILL</text>
              </g>
            </g>
          </>
        )}

        {/* ERA COMPARE: 1999 StickyDateTag + DOT-COM left (680, 520), 2026 StickyDateTag + AI rack right (1240, 520) */}
        {isEraCompare && (
          <>
            {/* Left: tilted 1999 StickyDateTag + DOT-COM newspaper */}
            <g transform="translate(680, 520) scale(1.5) translate(-680, -520)">
              {/* Sticky date tag */}
              <rect x="-70" y="-30" width="140" height="60" fill="#FEF08A" stroke="#1A1A1A" strokeWidth="3" rx="6" transform="rotate(-4)" />
              <text x="0" y="8" fill="#1A1A1A" fontSize="30" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">1999</text>
              {/* DOT-COM newspaper */}
              <g transform="translate(0, 50)">
                <rect x="-80" y="0" width="160" height="120" fill="#F5F0E6" stroke="#1A1A1A" strokeWidth="3" rx="4" />
                <text x="0" y="30" fill="#1A1A1A" fontSize="22" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">DOT-COM</text>
                <text x="0" y="60" fill="#6B7280" fontSize="16" fontWeight="normal" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">Fiber Boom</text>
                <text x="0" y="85" fill="#EF4444" fontSize="18" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">BUST</text>
              </g>
            </g>
            {/* Right: tilted 2026 StickyDateTag + AI server rack */}
            <g transform="translate(1240, 520) scale(1.5) translate(-1240, -520)">
              {/* Sticky date tag */}
              <rect x="-70" y="-30" width="140" height="60" fill="#FEF08A" stroke="#1A1A1A" strokeWidth="3" rx="6" transform="rotate(4)" />
              <text x="0" y="8" fill="#1A1A1A" fontSize="30" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">2026</text>
              {/* AI server rack */}
              <g transform="translate(0, 50)">
                <rect x="-40" y="0" width="80" height="120" fill="#1F2937" stroke="#1A1A1A" strokeWidth="3" rx="4" />
                {[ 10, 30, 50, 70, 90 ].map((ry) => (
                  <rect key={ry} x="-35" y={ry} width="70" height="14" fill="#374151" stroke="#1A1A1A" strokeWidth="1" rx="2" />
                ))}
                {/* Green LEDs */}
                {[ 10, 30, 50, 70, 90 ].map((ry, i) => (
                  <circle key={i} cx="45" cy={ry + 7} r="4" fill="#10B981" />
                ))}
                <text x="0" y="150" fill="#1A1A1A" fontSize="20" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">AI CHIPS</text>
              </g>
            </g>
          </>
        )}

      </svg>
    );
  }

  // ---- quote_card: dark slate card with gold accent text ----
  if (shot === "quote_card") {
    const quoteOpacity = Math.min(1, Math.max(0, t / 24));
    const quoteScale = 0.9 + 0.1 * Math.min(1, Math.max(0, t / 24));
    const currentFrame = useCurrentFrame();
    const pulse = Math.sin(currentFrame / 30) * 0.15 + 0.85;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#1E2229",
          transform: `scale(${quoteScale})`,
          transformOrigin: "center center",
          zIndex: 10,
          overflow: "hidden",
        }}
      >
        {/* Subtle grid pattern overlay */}
        <defs>
          <pattern id="quoteGrid" x="0" y="0" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M64 0 L0 0 0 64" fill="none" stroke="#FFFFFF" strokeWidth="0.5" opacity="0.06" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#quoteGrid)" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }} />

        {/* GIANT SUBTLE QUOTATION MARKS */}
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2, opacity: 0.12 }}>
          {/* Opening quote - top left */}
          <text x="180" y="280" fontSize="480" fontFamily="Georgia, serif" fontWeight="900" fill="#FFFFFF" textAnchor="start" dominantBaseline="alphabetic">“</text>
          {/* Closing quote - bottom right */}
          <text x="1740" y="900" fontSize="480" fontFamily="Georgia, serif" fontWeight="900" fill="#FFFFFF" textAnchor="end" dominantBaseline="alphabetic">”</text>
        </svg>

        {/* Dim vault background hint */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 50%, rgba(250, 212, 59, 0.08) 0%, rgba(30, 34, 41, 1) 60%)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        <svg
          width="1920"
          height="1080"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: quoteOpacity,
            transform: `scale(${quoteScale})`,
            transformOrigin: "center center",
            zIndex: 20,
            pointerEvents: "none",
            display: "block",
          }}
        >
          {/* Enhanced QuoteCard with larger 48px font and gold highlights */}
          <QuoteCard
            x={960}
            y={540}
            width={1400}
            height={480}
            text={scene.sentence ?? scene.id}
            style="slate"
            textColor="#FFFFFF"
            highlightColor="#FFD43B"
            fontSize={48}
          />
          {/* Thick vertical #FFD43B gold bar on the left edge of the slate card */}
          <rect
            x={260}
            y={300}
            width="18"
            height={480}
            fill="#FFD43B"
            style={{ position: "absolute", left: 260, top: 300, zIndex: 21 }}
          />
          {/* SOURCE BADGE at bottom */}
          <g transform="translate(960, 860)">
            <rect x="-180" y="0" width="360" height="50" rx="8" fill="#18181B" stroke="#FFD43B" strokeWidth="2" />
            <text x="0" y="32" fill="#FFD43B" fontSize="22" fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">— U.S. TREASURY REPORT</text>
          </g>
        </svg>
      </div>
    );
  }

  // Radial spotlight vignette for desk_wide (warm spotlight on the desk)
  const spotlight = shot === "desk_wide" ? (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle, transparent 45%, rgba(0,0,0,0.38) 100%)",
        pointerEvents: "none",
        zIndex: 12,
      }}
    />
  ) : null;

  // Build the combined camera transform: drift + slide + crash zoom + shake
  const baseTransform = `scale(${cameraStyle.zoom * scalePunch}) translate(${cameraStyle.panX + slideX}px, ${cameraStyle.panY}px)`;
  const combinedTransform = cameraTransform ? cameraTransform : (shakeTransform ?? baseTransform);

  return (
    <>
      {/* ===== FIXED BACKGROUND (pinned at x = 0, never camera-shifted → no beige strip) =====
           Every layer spans left: 0 / top: 0 / width: 100% / height: 100% via inset: 0,
           fully covering the #F5F0E6 root background so nothing is ever exposed on the left edge. */}
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", zIndex: 0, overflow: "hidden" }}>
        {/* ThemeDepth base: paper tint + floor shadow + soft spotlight + environment art */}
        <ThemeDepth
          layer="base"
          paperTint={scene.theme?.paperTint ?? theme?.paperTint}
          dotGridOpacity={scene.theme?.dotGridOpacity ?? 0.12}
          vignetteStrength={scene.theme?.vignetteStrength ?? 0.3}
          technicalGrid={scene.theme?.technicalGrid ?? false}
          floorShadow={scene.theme?.floorShadow ?? false}
          softSpotlight={shot === "desk_wide"}
          envProp={scene.theme?.envProp}
        />
        <SceneBackdrops environment={scene.environment ?? "office_desk"} frame={currentFrame} sceneStart={scene.startFrame} durationInFrames={durationInFrames} theme={theme} chart={scene.chart} bgImage={scene.bgImage} />
        {/* Dark scene center glow: navy #16213E with bright #2563EB radial center glow so characters are never lost in darkness */}
        {isDarkScene && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(circle at 50% 50%, #2563EB 0%, #16213E 60%, #09090B 100%)",
              pointerEvents: "none",
              zIndex: 2,
              opacity: 0.55,
            }}
          />
        )}
        {/* ThemeDepth overlay: dot-grid + radial vignette on top so depth is visible over the environment */}
        <ThemeDepth
          layer="overlay"
          paperTint={scene.theme?.paperTint ?? theme?.paperTint}
          dotGridOpacity={scene.theme?.dotGridOpacity ?? 0.12}
          vignetteStrength={scene.theme?.vignetteStrength ?? 0.3}
          technicalGrid={scene.theme?.technicalGrid ?? false}
        />
        {/* Lightweight scenic prop layer */}
        <BgPropSilhouette bgProp={theme?.bgProp} />
        {/* Warm radial spotlight vignette (desk_wide only) */}
        {spotlight}
      </div>

      {/* ===== CAMERA-TRANSFORMED FOREGROUND (characters, desk, split panels) =====
           Zero horizontal offset on the wrapper itself; only scale + subtle drift pan move content,
           never shifting the full canvas off-screen to expose the root background. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          transform: combinedTransform,
          transformOrigin: "center center",
          zIndex: 10,
          overflow: "hidden",
        }}
      >
        {/* Stage: characters grounded on floor/desk, never floating. Supports multi-character `characters` array (left/center/right/crowd) or single-character fallback. */}
        <div style={{ position: "absolute", zIndex: 20 }}>
          {/* Build a normalized list of {persona, pose, expression, prop, x, y, rigScale, darkBg} */}
          {(() => {
            const chars = ((scene as any).characters && (scene as any).characters.length > 0) ? (scene as any).characters : [
              {
                persona: scene.persona,
                pose: scene.stickmanPose,
                expression: scene.expression,
                prop: scene.prop,
                anchor: "center",
                x: shot === "close_up" ? 960 : scene.environment === "office_desk" ? 260 : 220,
                y: shot === "close_up" ? 470 : scene.environment === "office_desk" ? 420 : 470,
                rigScale: shot === "close_up" ? 1.65 : 1,
                darkBg: scene.template === "qr_midroll" || scene.template === "qr_endcard",
                zIndex: scene.environment === "office_desk" ? 5 : 15,
              },
            ];
            return chars.map((c: { persona?: string; pose?: string; expression?: string; prop?: string; anchor?: string; x?: number; y?: number; rigScale?: number; darkBg?: boolean; zIndex?: number; headGear?: React.ReactNode; torsoOverlay?: React.ReactNode; handAura?: { color?: string; glowSize?: number; pulse?: boolean } }, i: number) => {
              const isCloseUp = shot === "close_up";
              const desk = scene.environment === "office_desk";
              const scaleStr = isCloseUp ? `scale(${c.rigScale ?? 1.65})` : `scale(${c.rigScale ?? 1})`;
              const containerStyle: React.CSSProperties = {
                position: "absolute",
                left: c.x ?? 0,
                top: c.y ?? 0,
                zIndex: c.zIndex ?? (desk ? 5 : 15),
                transformOrigin: "bottom center",
              };
              if (isCloseUp) {
                containerStyle.transform = `scale(1.65)`;
                containerStyle.transformOrigin = "center center";
              } else {
                containerStyle.transform = scaleStr as any;
              }
              return (
                <div key={`char-${i}`} style={containerStyle}>
                  <StickmanRig
                    persona={c.persona as any}
                    pose={c.pose as any}
                    expression={c.expression as any}
                    prop={c.prop as any}
                    frame={currentFrame}
                    sceneStart={scene.startFrame}
                    chartPeakFrame={chartPeakFrame}
                    x={0}
                    y={0}
                    rigScale={isCloseUp ? 1 : (c.rigScale ?? 1)}
                    darkBg={c.darkBg ?? false}
                    headGear={c.headGear}
                    torsoOverlay={c.torsoOverlay}
                    handAura={c.handAura}
                  />
                </div>
              );
            });
          })()}

          {/* Split screen VS panels for face-off scenes (cameraType === "split") */}
          {cameraType === "split" && (scene.characters ?? []).length > 0 && (
            <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>
              {splitScreenVS({ panelCount: 2, width: 1920, height: 1080, gap: 12, activePanel: 0 }).panelStyles.map((ps: any, i: number) => {
                const c: any = (scene.characters ?? [])[i];
                return (
                  <div key={i} style={ps}>
                    <StickmanRig
                      persona={c?.persona}
                      pose={c?.pose ?? "calculating"}
                      expression={c?.expression ?? "neutral"}
                      prop={c?.prop ?? "none"}
                      frame={currentFrame}
                      sceneStart={scene.startFrame}
                      chartPeakFrame={chartPeakFrame}
                      x={0}
                      y={300}
                      rigScale={c?.rigScale ?? 0.85}
                      darkBg={c?.darkBg ?? true}
                      headGear={c?.headGear}
                      torsoOverlay={c?.torsoOverlay}
                      handAura={c?.handAura}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {scene.environment === "office_desk" && shot !== "close_up" && (
            <>
              {/* Wooden desk foreground (zIndex: 10) overlaps the character's lower body */}
              <div
              style={{
                position: "absolute",
                left: 0,
                top: 640,
                width: 1920,
                height: 160,
                zIndex: 10,
                pointerEvents: "none",
              }}
            >
              <svg width="1920" height="160" style={{ display: "block" }}>
                <rect x="0" y="0" width="1920" height="160" fill="#A67C52" stroke="#18181B" strokeWidth="6" />
                <rect x="0" y="0" width="1920" height="10" fill="#18181B" />
              </svg>
            </div>
            </>
          )}
        </div>
        {/* Dense storytelling props layered on top of characters (never empty rooms) */}
        <DenseSceneProps scene={scene} shot={shot} currentFrame={currentFrame} t={t} />
      </div>
    </>
  );
};

const SceneContent = ({
  scene,
  renderMode,
  theme,
  totalFrames,
  sceneIndex,
}: {
  scene: Scene;
  renderMode: "draft" | "final";
  theme?: Theme;
  totalFrames?: number;
  sceneIndex: number;
}) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;

  const fallbackDuration =
    scene.durationInFrames ?? (totalFrames ? Math.floor(totalFrames / 8) : 180);
  const durationInFrames = fallbackDuration > 0 ? fallbackDuration : 180;

  // Crisp SFX per scene (generated in CI via edge-tts + wav steps)
  const sceneSfx = scene.sfx ?? "pop";

  // Camera motion by scene.camera type
  const cameraType = scene.camera ?? "drift";
  const shot = scene.shot ?? "desk_wide";
  // Cap crashZoom at 1.08 for desk_wide to prevent cropping monitor content (Shot 13)
  const isDeskWideCrash = cameraType === "crashzoom" && shot === "desk_wide";
  const crashZoomTransform = cameraType === "crashzoom" ? crashZoom({
    t,
    durationInFrames,
    startFrame: 6,
    zoomStart: 1.0,
    zoomEnd: isDeskWideCrash ? 1.08 : 2.2,
    durationFrames: 14,
  }).transform : null;
  const whipPanTransform = cameraType === "whipan" ? whipPan({
    t,
    durationInFrames,
    startFrame: 0,
    distance: 1920,
    durationFrames: 10,
  }).transform : null;

  return (
    <Sequence key={scene.id} from={scene.startFrame} durationInFrames={durationInFrames}>
      {/* Neural voiceover per scene (edge-tts, en-US-ChristopherNeural) */}
      <Audio src={staticFile((scene.audioFile ?? `assets/vo_scene_${sceneIndex + 1}.mp3`).replace(/^public\//, ""))} />
      {/* Crisp pop/whoosh SFX (<0.3s, no long tones) */}
      {sceneSfx && <Audio src={staticFile(`assets/${sceneSfx}.wav`)} />}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        {scene.template === "qr_midroll" || scene.template === "qr_endcard" ? (
          <QRCodeOverlay scene={scene} renderMode={renderMode} />
        ) : (
          <SceneStage
            scene={scene}
            renderMode={renderMode}
            theme={theme}
            durationInFrames={durationInFrames}
            cameraTransform={crashZoomTransform ?? whipPanTransform}
            cameraType={cameraType}
          />
        )}
      </div>
      {/* Per-scene Paper Billions icon badges / price tag / rubber stamp overlays (fixed screen layer) */}
      <svg
        width="1920"
        height="1080"
        style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", zIndex: 40, pointerEvents: "none", display: "block", margin: 0, padding: 0 }}
      >
        {/* Large lucide-react icon badges: bold 116px circles, 72px icons */}
        {scene.icons?.map?.((name: string, i: number) => (
          <UniversalIconBadge key={`icon-${name}-${i}`} name={name} size={116} x={260 + i * 420} y={300} iconSize={72} />
        ))}
        {/* Speech/thought bubble overlay */}
        {scene.bubble && (
          <SpeechThoughtBubble
            x={scene.bubble.x ?? 1100}
            y={scene.bubble.y ?? 220}
            text={scene.bubble.text}
            type={scene.bubble.type ?? "speech"}
            bubbleColor="#FFFFFF"
            textColor={INK}
            fontSize={26}
            tailDirection={scene.bubble.tailDirection ?? "down"}
          />
        )}
        {/* Versus "VS" badge for split screen face-offs */}
        {scene.versus && (
          <VersusBadge
            x={960}
            y={420}
            size={192}
            color={ELECTRIC_PINK}
            textColor="#FFFFFF"
          />
        )}
        {/* Stat compare meter for VS scenes */}
        {scene.statCompare && (
          <g transform="translate(120, 560)">
            <StatCompareMeter
              x={0}
              y={0}
              width={1680}
              height={260}
              leftLabel={scene.statCompare.leftLabel ?? "DOOM"}
              rightLabel={scene.statCompare.rightLabel ?? "HERO"}
              leftValue={scene.statCompare.leftValue ?? 85}
              rightValue={scene.statCompare.rightValue ?? 75}
              leftColor={scene.statCompare.leftColor ?? "#15803D"}
              rightColor={scene.statCompare.rightColor ?? "#DC2626"}
            />
          </g>
        )}
        {/* Angled price tag callout — Core Engine safe-margin badge (left: 48px, top: 48px, zero clipping).
             Note: the CI 360p render uses --scale 0.3333333333333333 (exact 1/3) so the full 1920x1080
             composition scales down into 640x360 instead of cropping the top-left corner. */}
        {scene.priceTag && (
          <SafePriceTagBadge
            text={scene.priceTag.text}
            color={scene.priceTag.color ?? ELECTRIC_PINK}
            textColor="#FFFFFF"
            rotate={scene.priceTag.rotate ?? -4}
            size={340}
            safeZone={{ left: 48, top: 48 }}
          />
        )}
        {/* Slamming rubber stamp — Core Engine safe-margin badge (left: 96px, top: 48px, zero clipping) */}
        {scene.stamp && (
          <SafeRubberStamp
            text={scene.stamp.text}
            color={scene.stamp.color ?? "#EF4444"}
            textColor="#FFFFFF"
            rotate={scene.stamp.rotate ?? -6}
            size={300}
            safeZone={{ left: 96, top: 48 }}
          />
        )}
        {/* In-world financial props (zero floating digital UI badges): BullionStack, StickyDateTag, BrassScale, AnalogGauge */}
        {scene.financialProps?.map((fp: any, i: number) => {
          const gx = fp.x ?? 960;
          const gy = fp.y ?? 540;
          switch (fp.type) {
            case "bullion":
              return (
                <g key={`fp-${i}`} transform={`translate(${gx - (fp.size ?? 200) / 2}, ${gy - (fp.size ?? 200) / 2}`}>
                  <BullionStack x={gx} y={gy} label={fp.label} size={fp.size ?? 200} barCount={3} />
                </g>
              );
            case "sticky_date":
              return (
                <g key={`fp-${i}`}>
                  <StickyDateTag
                    x={gx}
                    y={gy}
                    text={fp.label}
                    size={fp.size ?? 220}
                    height={64}
                    rotate={fp.rotate ?? -2}
                    fontSize={34}
                  />
                </g>
              );
            case "brass_scale":
              return (
                <g key={`fp-${i}`} transform={`translate(${gx - (fp.size ?? 300) / 2}, ${gy - (fp.size ?? 300) / 2}`}>
                  <BrassScale x={gx} y={gy} size={fp.size ?? 300} leftHeavy={fp.leftHeavy ?? true} />
                </g>
              );
            case "analog_gauge":
              return (
                <g key={`fp-${i}`} transform={`translate(${gx - (fp.size ?? 260) / 2}, ${gy - (fp.size ?? 260) / 2}`}>
                  <AnalogGauge x={gx} y={gy} size={fp.size ?? 260} value={fp.value ?? 85} label={fp.label} />
                </g>
              );
            default:
              return null;
          }
        })}
      </svg>
    </Sequence>
  );
};

type MainVideoProps = {
  scenes?: Scene[];
  renderMode?: "draft" | "final";
  theme?: Theme;
  totalFrames?: number;
};

// Default 10-scene fallback manifest (mirrors project/manifest.json). Used when
// project/manifest.json is unavailable so plain `git push` still renders all 10
// scenes with envProp + ThemeDepth instead of a single blank fallback scene.
const DEFAULT_SCENES: Scene[] = [
  { id: "scene-1", sentence: "Forty trillion dollars. And nobody knows where it went.", startFrame: 0, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "title_card", camera: "drift", persona: "default", stickmanPose: "pointing", expression: "shocked", prop: "briefcase", environment: "SpaceAndCosmos", variant: "multiverse_rift", lighting: "night", sfx: "whoosh", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "character_callout", background: "SpaceAndCosmos", character: "default", pose: "pointing", icons: ["DollarSign", "Download"], stamp: null, audioFile: "public/assets/scene-1.wav", theme: { paperTint: "#FAF7F0", envProp: "map_silhouette", vignetteStrength: 0.3, dotGridOpacity: 0.12 } },
  { id: "scene-2", sentence: "Debt's climbing. Right there in the boardroom.", startFrame: 180, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "desk_wide", camera: "drift", persona: "investor_suit", stickmanPose: "pointing", expression: "smug", prop: "card", environment: "EpicAndOfficialInterior", variant: "boardroom", bgTheme: "boardroom", lighting: "day", sfx: "pop", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "chart_focus", background: "boardroom", character: "investor_suit", pose: "pointing", icons: ["Landmark", "AlertTriangle"], stamp: null, audioFile: "public/assets/scene-2.wav", theme: { paperTint: "#FAF7F0", envProp: "desk", vignetteStrength: 0.3, dotGridOpacity: 0.12 } },
  { id: "scene-3", sentence: "Print money. Borrow more. Inflate everything. That's the system.", startFrame: 360, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "desk_wide", camera: "whipan", panelCount: 3, persona: "default", stickmanPose: "swiping", expression: "shocked", prop: "warning", environment: "HighTechLab", lighting: "night", sfx: "ding", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "split_comparison", background: "HighTechLab", character: "default", pose: "swiping", icons: ["DollarSign", "CreditCard", "Zap"], priceTag: null, stamp: null, audioFile: "public/assets/scene-3.wav", theme: { paperTint: "#16213E", envProp: "wall_monitors", vignetteStrength: 0.5, dotGridOpacity: 0.12 } },
  { id: "scene-4", sentence: "Top secret lab. Crimson hero at the console. Of course.", startFrame: 540, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "close_up", camera: "crashzoom", persona: "iron_man", stickmanPose: "calculating", expression: "hopeful", prop: "card", environment: "SciFiAndLabInterior", variant: "secret_lab", lighting: "night", sfx: "whoosh", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "character_callout", background: "secret_lab", character: "crimson_hero", pose: "calculating", icons: ["Cpu", "ShieldAlert"], priceTag: null, stamp: { text: "TOP SECRET", color: "#EF4444" }, audioFile: "public/assets/scene-4.wav", theme: { paperTint: "#16213E", envProp: "wall_monitors", vignetteStrength: 0.5, dotGridOpacity: 0.12 } },
  { id: "scene-5", sentence: "Where did the money go? The crowd's shocked. I'm not.", startFrame: 720, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "desk_wide", camera: "drift", persona: "default", stickmanPose: "swiping", expression: "shocked", prop: "warning", environment: "CityStreet", variant: "city_street", lighting: "night", sfx: "thud", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "dialogue_banter", background: "CityStreet", character: "default", pose: "swiping", icons: ["AlertTriangle","DollarSign"], priceTag: null, stamp: null, bubble: { text: "WHERE DID IT GO?", type: "thought", x: 1100, y: 200, tailDirection: "down" }, characters: [{ persona: "default", pose: "swiping", expression: "shocked", anchor: "center", x: 500, y: 430, rigScale: 1, darkBg: true }], crowd: { count: 5, reaction: "shocked" }, audioFile: "public/assets/scene-5.wav", theme: { paperTint: "#16213E", envProp: "city_silhouette", vignetteStrength: 0.5, dotGridOpacity: 0.12 } },
  { id: "scene-6", sentence: "The clock's ticking. Your purchasing power's disappearing.", startFrame: 900, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "close_up", camera: "whipan", persona: "default", stickmanPose: "pointing", expression: "worried", prop: "card", environment: "VehiclePOV", variant: "car_interior_pov", lighting: "night", sfx: "whoosh", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "character_callout", background: "VehiclePOV", character: "default", pose: "pointing", icons: ["Clock", "AlertTriangle"], priceTag: { text: "TICKING CLOCK", color: "#FF2E93", rotate: -4 }, stamp: null, audioFile: "public/assets/scene-6.wav", theme: { paperTint: "#16213E", envProp: "none", vignetteStrength: 0.5, dotGridOpacity: 0.12 } },
  { id: "scene-7", sentence: "Villain on the throne. Green aura. Classic story.", startFrame: 1080, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "close_up", camera: "crashzoom", persona: "dr_doom", stickmanPose: "calculating", expression: "smug", prop: "briefcase", environment: "EverydayRoom", variant: "interrogation_room", bgTheme: "castle", lighting: "day", sfx: "ding", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "character_callout", background: "interrogation_room", character: "doom_monarch", pose: "calculating", icons: ["Crown","Eye"], priceTag: null, stamp: null, characters: [{ persona: "dr_doom", pose: "calculating", expression: "smug", anchor: "center", x: 960, y: 430, rigScale: 1, darkBg: false }], props: ["throne", "floatingScroll"], handAura: { color: "#15803D", glowSize: 30, pulse: true }, audioFile: "public/assets/scene-7.wav", theme: { paperTint: "#FAF7F0", envProp: "desk", vignetteStrength: 0.3, dotGridOpacity: 0.12 } },
  { id: "scene-8", sentence: "Interrogation room. Truth comes out. Eventually.", startFrame: 1260, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "desk_wide", camera: "drift", persona: "default", stickmanPose: "pointing", expression: "stressed", prop: "magnifier", environment: "WorldMap", lighting: "day", sfx: "thud", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "character_callout", background: "WorldMap", character: "default", pose: "pointing", icons: ["Globe","MapPin"], priceTag: null, stamp: { text: "EXPOSED", color: "#DC2626" }, audioFile: "public/assets/scene-8.wav", theme: { paperTint: "#F5F2EB", envProp: "map_silhouette", vignetteStrength: 0.25, dotGridOpacity: 0.12 } },
  { id: "scene-9", sentence: "Doom Monarch versus Crimson Hero. Who wins? Probably nobody.", startFrame: 1440, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "split_comparison", camera: "split", panelCount: 2, persona: "dr_doom", stickmanPose: "calculating", expression: "smug", prop: "briefcase", environment: "split_comparison", lighting: "day", sfx: "ding", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "split_comparison", background: "SplitScreenVS", character: "doom_monarch", pose: "calculating", icons: [], priceTag: null, stamp: null, versus: { text: "VS" }, statCompare: { leftLabel: "DOOM", rightLabel: "HERO", leftValue: 85, rightValue: 75, leftColor: "#15803D", rightColor: "#DC2626" }, characters: [{ persona: "dr_doom", pose: "calculating", expression: "smug", anchor: "left", x: 400, y: 430, rigScale: 1, darkBg: true }, { persona: "iron_man", pose: "calculating", expression: "hopeful", anchor: "right", x: 1400, y: 430, rigScale: 1, darkBg: true }], audioFile: "public/assets/scene-9.wav", theme: { paperTint: "#FAF7F0", envProp: "none", vignetteStrength: 0.3, dotGridOpacity: 0.12 } },
  { id: "scene-10", sentence: "Subscribe for Part 2. Or don't. Your choice.", startFrame: 1620, durationInFrames: 180, chartPeakFrame: 90, template: "stickman_scene", shot: "desk_wide", camera: "drift", persona: "investor_suit", stickmanPose: "presenting", expression: "hopeful", prop: "briefcase", environment: "wall_street", lighting: "day", sfx: "pop", voice: "en-US-AndrewMultilingualNeural", pattern_interrupt: "character_callout", background: "wall_street", character: "default", pose: "presenting", icons: ["DollarSign","Send","Zap"], priceTag: { text: "SUBSCRIBE FOR PART 2", color: "#FF2E93", rotate: -4 }, stamp: null, audioFile: "public/assets/scene-10.wav", theme: { paperTint: "#F5F2EB", envProp: "ticker", vignetteStrength: 0.25, dotGridOpacity: 0.12 } },
];

const MainVideo = ({ scenes, renderMode, theme, totalFrames }: MainVideoProps) => {
  const renderModeFinal = renderMode ?? manifestRenderMode;
  const themeFinal = theme ?? manifestTheme;

  const scenesList: Scene[] = scenes ?? manifestScenes;
  const displayScenes = scenesList.length > 0 ? scenesList : DEFAULT_SCENES;

  return (
    <div style={{ width: 1920, height: 1080, background: themeFinal?.paperTint ?? PAPER, position: "relative", overflow: "hidden", zIndex: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          overflow: "hidden",
          boxShadow: "inset 0 0 200px rgba(0,0,0,0.06)",
        }}
      >
        {displayScenes.map((scene, sceneIndex) => (
          <SceneErrorBoundary key={scene.id} sceneId={scene.id}>
            <SceneContent scene={scene} renderMode={renderModeFinal} theme={themeFinal} totalFrames={totalFrames} sceneIndex={sceneIndex} />
          </SceneErrorBoundary>
        ))}
      </div>
    </div>
  );
};

export default MainVideo;
