import React from "react";
import { Audio, Sequence, useVideoConfig, useCurrentFrame, staticFile } from "remotion";
import type { Scene, Theme } from "./Root";
import { StickmanRig } from "./templates/2_characters";
import { doom_monarch_skin, crimson_hero_skin } from "./templates/2_characters/charCast";
import { SceneBackdrops } from "./templates/1_backgrounds";
import { cameraDriftStyle, sceneTransitionStyle, crashZoom, whipPan, screenShake, splitScreenVS } from "./templates/6_cameras_motion";
import QRCodeOverlay from "./QRCodeOverlay";
import {
  UniversalIconBadge,
  SpeechThoughtBubble,
  VersusBadge,
} from "./templates/4_icons_badges";
import { SafePriceTagBadge, SafeRubberStamp, CoreTypewriter } from "../templates/core/engine";
import { ThemeDepth } from "../templates/core/themes";
import { StatCompareMeter } from "./templates/5_infographics_text";

const INK = "#111827";
const PAPER = "#F5F0E6";
const CREAM = "#F5F0E6";
const BLACK = "#09090B";
const ELECTRIC_PINK = "#FF2E93";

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

  // ---- title_card: pure black screen + Electric Pink BlackoutTypewriter headline ----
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
                y: shot === "close_up" ? 470 : scene.environment === "office_desk" ? 320 : 470,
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
          {cameraType === "split" && (
            <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>
              {splitScreenVS({ panelCount: 2, width: 1920, height: 1080, gap: 12, activePanel: 0 }).panelStyles.map((ps, i) => (
                <div key={i} style={ps}>
                  <StickmanRig
                    persona={i === 0 ? "dr_doom" : "iron_man"}
                    pose="calculating"
                    expression={i === 0 ? "smug" : "hopeful"}
                    prop={i === 0 ? "briefcase" : "card"}
                    frame={currentFrame}
                    sceneStart={scene.startFrame}
                    chartPeakFrame={chartPeakFrame}
                    x={0}
                    y={300}
                    rigScale={0.85}
                    darkBg={true}
                    headGear={i === 0 ? doom_monarch_skin.headGear : crimson_hero_skin.headGear}
                    torsoOverlay={i === 0 ? doom_monarch_skin.torsoOverlay : crimson_hero_skin.torsoOverlay}
                    handAura={i === 0 ? doom_monarch_skin.handAura : crimson_hero_skin.handAura}
                  />
                </div>
              ))}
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
  const crashZoomTransform = cameraType === "crashzoom" ? crashZoom({
    t,
    durationInFrames,
    startFrame: 6,
    zoomStart: 1.0,
    zoomEnd: 2.2,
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
      <Audio src={staticFile(`assets/vo_scene_${sceneIndex + 1}.mp3`)} />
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
        {/* Angled price tag callout — Core Engine safe-margin badge (left: 32px, top: 32px, zero clipping) */}
        {scene.priceTag && (
          <SafePriceTagBadge
            text={scene.priceTag.text}
            color={scene.priceTag.color ?? ELECTRIC_PINK}
            textColor="#FFFFFF"
            rotate={scene.priceTag.rotate ?? -4}
            size={340}
          />
        )}
        {/* Slamming rubber stamp — Core Engine safe-margin badge (left: 32px, top: 32px, zero clipping) */}
        {scene.stamp && (
          <SafeRubberStamp
            text={scene.stamp.text}
            color={scene.stamp.color ?? "#EF4444"}
            textColor="#FFFFFF"
            rotate={scene.stamp.rotate ?? -6}
            size={300}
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
    <div style={{ width, height, background: themeFinal?.paperTint ?? PAPER, position: "relative", overflow: "hidden", zIndex: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 1920,
          height: 1080,
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: "center center",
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
