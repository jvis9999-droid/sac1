import React from "react";
import { Audio, Sequence, useVideoConfig, useCurrentFrame } from "remotion";
import type { Scene, Theme } from "./Root";
import { StickmanRig } from "./templates/2_characters";
import { SceneBackdrops } from "./templates/1_backgrounds";
import { cameraDriftStyle, sceneTransitionStyle } from "./templates/6_cameras_motion";
import QRCodeOverlay from "./QRCodeOverlay";
import {
  UniversalIconBadge,
  PriceTagBadge,
  RubberStamp,
} from "./templates/4_icons_badges";

const INK = "#111827";
const PAPER = "#F5F0E6";
const CREAM = "#F5F0E6";
const BLACK = "#09090B";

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

const SceneStage = ({
  scene,
  renderMode,
  theme,
  durationInFrames,
}: {
  scene: Scene;
  renderMode: "draft" | "final";
  theme?: Theme;
  durationInFrames: number;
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

  const chartPeakFrame = scene.chartPeakFrame ?? Math.floor(durationInFrames / 2);
  const shot = scene.shot ?? "desk_wide";

  // ---- title_card: pure black screen + hand-lettered chapter title ----
  if (shot === "title_card") {
    const title = scene.sentence ?? scene.id;
    const titleOpacity = Math.min(1, Math.max(0, t / 24)); // fade in over 24 frames
    const titleScale = 0.85 + 0.15 * Math.min(1, Math.max(0, t / 24));
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: BLACK,
          transform: `scale(${cameraStyle.zoom * scalePunch}) translate(${cameraStyle.panX + slideX}px, ${cameraStyle.panY}px)`,
          transformOrigin: "center center",
          zIndex: 10,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) scale(${titleScale})`,
            transformOrigin: "center center",
            opacity: titleOpacity,
            color: "#FFFFFF",
            fontSize: 78,
            fontWeight: 800,
            fontStyle: "italic",
            fontFamily: "Georgia, 'Times New Roman', serif",
            textAlign: "center",
            lineHeight: 1.15,
            maxWidth: 1600,
            zIndex: 20,
            pointerEvents: "none",
            textShadow: "0 2px 0 rgba(0,0,0,0.6)",
          }}
        >
          {title}
        </div>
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

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${cameraStyle.zoom * scalePunch}) translate(${cameraStyle.panX + slideX}px, ${cameraStyle.panY}px)`,
        transformOrigin: "center center",
        zIndex: 10,
        overflow: "hidden",
      }}
    >
      {/* Full-screen illustrated environment backdrop */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, overflow: "hidden" }}>
        <SceneBackdrops environment={scene.environment ?? "office_desk"} frame={currentFrame} sceneStart={scene.startFrame} durationInFrames={durationInFrames} theme={theme} chart={scene.chart} bgImage={scene.bgImage} />
      </div>

      {/* Lightweight scenic prop layer */}
      <BgPropSilhouette bgProp={theme?.bgProp} />

      {/* Warm radial spotlight vignette (desk_wide only) */}
      {spotlight}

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
              y: shot === "close_up" ? 470 : scene.environment === "office_desk" ? 320 : 470,
              rigScale: shot === "close_up" ? 1.65 : 1,
              darkBg: scene.template === "qr_midroll" || scene.template === "qr_endcard",
              zIndex: scene.environment === "office_desk" ? 5 : 15,
            },
          ];
          return chars.map((c: { persona?: string; pose?: string; expression?: string; prop?: string; anchor?: string; x?: number; y?: number; rigScale?: number; darkBg?: boolean; zIndex?: number }, i: number) => {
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
                />
              </div>
            );
          });
        })()}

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
    </div>
  );
};

const SceneContent = ({
  scene,
  renderMode,
  theme,
  totalFrames,
}: {
  scene: Scene;
  renderMode: "draft" | "final";
  theme?: Theme;
  totalFrames?: number;
}) => {
  const fallbackDuration =
    scene.durationInFrames ?? (totalFrames ? Math.floor(totalFrames / 8) : 225);
  const durationInFrames = fallbackDuration > 0 ? fallbackDuration : 225;

  return (
    <Sequence key={scene.id} from={scene.startFrame} durationInFrames={durationInFrames}>
      <Audio src={scene.audioFile} />
      {scene.sfx && <Audio src={`public/assets/${scene.sfx}.wav`} />}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        {scene.template === "qr_midroll" || scene.template === "qr_endcard" ? (
          <QRCodeOverlay scene={scene} renderMode={renderMode} />
        ) : (
          <SceneStage scene={scene} renderMode={renderMode} theme={theme} durationInFrames={durationInFrames} />
        )}
      </div>
      {/* Per-scene Paper Billions icon badges / price tag / rubber stamp overlays (fixed screen layer) */}
      <svg
        width="1920"
        height="1080"
        style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", zIndex: 40, pointerEvents: "none", display: "block", margin: 0, padding: 0 }}
      >
        {/* Large lucide-react icon badges: size 80 inside comic-bordered circles */}
        {scene.icons?.map?.((name: string, i: number) => (
          <UniversalIconBadge key={`icon-${name}-${i}`} name={name} size={80} x={260 + i * 560} y={340} />
        ))}
        {/* Angled price tag callout — top-left origin, safe inset so never clipped at left edge */}
        {scene.priceTag && (
          <PriceTagBadge
            left={72}
            top={56}
            text={scene.priceTag.text}
            color={scene.priceTag.color ?? "#FACC15"}
            rotate={scene.priceTag.rotate ?? -4}
          />
        )}
        {/* Slamming rubber stamp — top-left origin, safe inset so never clipped at left edge */}
        {scene.stamp && (
          <RubberStamp
            left={72}
            top={56}
            text={scene.stamp.text}
            color={scene.stamp.color ?? "#EF4444"}
            rotate={scene.stamp.rotate ?? -6}
          />
        )}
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

const MainVideo = ({ scenes, renderMode, theme, totalFrames }: MainVideoProps) => {
  const { width, height } = useVideoConfig();
  const scale = width / 1920;
  const renderModeFinal = renderMode ?? manifestRenderMode;
  const themeFinal = theme ?? manifestTheme;

  const scenesList: Scene[] = scenes ?? manifestScenes;
  const displayScenes = scenesList.length > 0 ? scenesList : [
    { id: "fallback", sentence: "Scene data not loaded", startFrame: 0, durationInFrames: totalFrames ?? 1800, template: "stickman_scene" as const, chart: "bar_growth", environment: "office_desk", shot: "desk_wide", audioFile: "" },
  ];

  return (
    <div style={{ width, height, background: themeFinal?.paperTint ?? PAPER, position: "relative", overflow: "hidden", zIndex: 0 }}>
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "absolute",
          top: 0,
          left: 0,
          overflow: "hidden",
          boxShadow: "inset 0 0 200px rgba(0,0,0,0.06)",
        }}
      >
        {/* Ambient bed plays under the entire video (generated in CI via scripts/generate_sfx.py) */}
        <Audio src="public/assets/ambient_bed.wav" />
        {displayScenes.map((scene) => (
          <SceneErrorBoundary key={scene.id} sceneId={scene.id}>
            <SceneContent scene={scene} renderMode={renderModeFinal} theme={themeFinal} totalFrames={totalFrames} />
          </SceneErrorBoundary>
        ))}
      </div>
    </div>
  );
};

export default MainVideo;
