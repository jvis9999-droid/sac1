// ShowcaseVideo — 60-second (1800 frame) Universal Core Expansion Pack visual tour.
// Driven by project/showcase_manifest.json: 10 scenes x 6s (180 frames) at 30fps.
import React from "react";
import { Sequence, useVideoConfig, useCurrentFrame } from "remotion";
import showcaseManifest from "../project/showcase_manifest.json";
import { SceneBackdrops } from "./templates/1_backgrounds";
import {
  StickmanRig,
  CharacterSkins,
  doom_monarch_skin,
  crimson_hero_skin,
  type StickmanRigProps,
} from "./templates/2_characters";
import { CrowdGroup, ShadowSilhouette } from "./templates/2_characters/charCast";
import {
  TechConsoleProp,
  HologramProjectorProp,
  ThroneOrChairProp,
  FloatingScrollOrFileProp,
  EnergyPortalProp,
  ClockOrStopwatchProp,
  PROP_RENDERERS,
} from "./templates/3_props_objects";
import {
  UniversalIconBadge,
  SpeechThoughtBubble,
  VersusBadge,
  ReactionBadge,
  HandGlowAura,
  PriceTagBadge,
} from "./templates/4_icons_badges";
import { BlackoutTypewriter, TimelineBar, StatCompareMeter } from "./templates/5_infographics_text";
import FinanceWidgets from "./templates/5_infographics_text/FinanceWidgets";
import {
  cameraDriftStyle,
  sceneTransitionStyle,
  crashZoom,
  splitScreenVS,
  screenShake,
} from "./templates/6_cameras_motion";

const SCENE_DURATION = 180; // 6s at 30fps
const TOTAL_FRAMES = 1800;

type ShowcaseSceneProps = {
  scene: any;
  sceneIndex: number;
};

// Error boundary so one failing scene never blanks the whole showcase render.
// Exposes the real error message on screen instead of swallowing it silently.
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

// Render a single character, applying a CharacterSkins overlay when `skin` is set.
const renderCharacter = ({ c, t, sceneDuration }: { c: any; t: number; sceneDuration: number }) => {
  const skin = c.skin ? CharacterSkins[c.skin] : undefined;
  const handAura = c.handAura ?? skin?.handAura;
  const isCloseUp = c.rigScale && c.rigScale > 1.2;
  const scaleStr = `scale(${isCloseUp ? c.rigScale : c.rigScale ?? 1})`;

  return (
    <div
      key={`char-${c.anchor ?? "center"}-${c.x}-${c.y}`}
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        zIndex: c.zIndex ?? 15,
        transformOrigin: "bottom center",
        transform: scaleStr,
      }}
    >
      <StickmanRig
        persona={skin?.persona ?? c.persona}
        pose={c.pose}
        expression={skin?.expression ?? c.expression}
        prop={c.prop}
        frame={t}
        sceneStart={0}
        chartPeakFrame={Math.floor(sceneDuration / 2)}
        x={0}
        y={0}
        rigScale={isCloseUp ? 1 : (c.rigScale ?? 1)}
        darkBg={c.darkBg ?? false}
        headGear={skin?.headGear}
        torsoOverlay={skin?.torsoOverlay}
        handAura={handAura}
      />
    </div>
  );
};

// Render a named universal prop at a screen position.
const renderProp = ({ name, x, y }: { name: string; x: number; y: number }) => {
  const Renderer = PROP_RENDERERS[name];
  if (!Renderer) return null;
  return <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none", zIndex: 25 }}>
    <Renderer x={x} y={y} />
  </div>;
};

const ShowcaseScene = ({ scene, sceneIndex }: ShowcaseSceneProps) => {
  const currentFrame = useCurrentFrame();
  // Remotion: useCurrentFrame() inside a <Sequence> is already relative to
  // sequence start. Do not subtract scene.startFrame again.
  const t = currentFrame;
  const sceneProgress = Math.min(1, Math.max(0, t / scene.durationInFrames));
  const cameraStyle = cameraDriftStyle({ sceneProgress });
  const { slideX, scalePunch } = sceneTransitionStyle({
    t,
    durationInFrames: scene.durationInFrames,
  });

  // Optional screen shake (scene 5)
  const shake = scene.screenShake
    ? screenShake({ t, startFrame: 0, durationFrames: scene.durationInFrames, intensity: 14, type: "directional" }).transform
    : "translate(0, 0)";

  // Optional crash zoom (scene 10)
  const crash = scene.crashZoom
    ? crashZoom({ t, durationInFrames: scene.durationInFrames, startFrame: 25, zoomEnd: 2.4, durationFrames: 35 })
    : { zoom: 1 };

  const containerTransform = `scale(${cameraStyle.zoom * scalePunch * crash.zoom}) translate(${cameraStyle.panX + slideX}px, ${cameraStyle.panY}px) ${shake}`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: containerTransform,
        transformOrigin: "center center",
        zIndex: 10,
        overflow: "hidden",
      }}
    >
      {/* Full-screen illustrated environment backdrop */}
      <SceneErrorBoundary sceneId={scene.id}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "center center", zIndex: 0 }}>
          <SceneBackdrops
            environment={scene.environment}
            frame={t}
            sceneStart={0}
            durationInFrames={scene.durationInFrames}
            theme={{ paperTint: "#FAF7F0" }}
            chart={scene.chart}
            variant={scene.variant as any}
            lighting={scene.lighting as any}
          />

          {/* Global warm paper-grain overlay + radial vignette (full-bleed) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 60,
              pointerEvents: "none",
            }}
          >
            <svg width="1920" height="1080" style={{ display: "block" }}>
              <defs>
                <filter id="paperGrain">
                  <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="matrix" values="0 0 0 0 0.85  0 0 0 0 0.82  0 0 0 0 0.75  0 0 0 0.06 0" />
                  <feComponentTransfer>
                    <feFuncA type="table" tableValues="0 0 0.15 0.15 0.3 0.3 0.5 0.5 0.7 0.7 0.9 0.9 1 1 1 1" />
                  </feComponentTransfer>
                </filter>
                <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#000000" stopOpacity="0" />
                  <stop offset="60%" stopColor="#000000" stopOpacity="0.02" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
                </radialGradient>
              </defs>
              <rect width="1920" height="1080" filter="url(#paperGrain)" />
              <rect width="1920" height="1080" fill="url(#vignette)" />
            </svg>
          </div>

          <div style={{ position: "absolute", inset: 0, zIndex: 20, pointerEvents: "none" }}>
        {/* ---- Scene 1: SpaceAndCosmos multiverse rift + ShadowSilhouette + BlackoutTypewriter ---- */}
        {sceneIndex === 0 && (
          <>
            <div style={{ position: "absolute", inset: 0, zIndex: 20, color: "#18181B", fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>
              Scene 1: Universal Core
            </div>
            <UniversalIconBadge x={300} y={300} name="Zap" size={76} color="#22D3EE" style="comic_circle" />
            <UniversalIconBadge x={1600} y={250} name="Star" size={76} color="#FACC15" style="comic_circle" />
            <PriceTagBadge x={960} y={850} text="$19.1T" size={220} color="#FACC15" rotate={-4} />
          </>
        )}

        {/* ---- Scene 2: EpicAndOfficialInterior castle_throne + doom_monarch + throne + scroll + green aura ---- */}
        {sceneIndex === 1 && (
          <SceneErrorBoundary sceneId="showcase-2">
            <>
            <svg width={200} height={200} style={{ position: "absolute", left: 200, top: 600, zIndex: 25 }}>
              <ThroneOrChairProp x={100} y={100} />
            </svg>
            <svg width={200} height={200} style={{ position: "absolute", left: 760, top: 600, zIndex: 25 }}>
              <FloatingScrollOrFileProp x={100} y={100} />
            </svg>
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            <svg width={120} height={120} style={{ position: "absolute", left: 1160, top: 480, zIndex: 30 }}>
              <HandGlowAura x={60} y={60} color="#15803D" size={34} pulse={true} />
            </svg>
            <UniversalIconBadge x={250} y={250} name="Shield" size={76} color="#EF4444" style="comic_circle" />
            <UniversalIconBadge x={1650} y={200} name="Crown" size={76} color="#FACC15" style="comic_circle" />
            <PriceTagBadge x={960} y={850} text="CLASSIFIED" size={220} color="#EF4444" rotate={-4} />
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 3: SciFiAndLabInterior secret_lab + crimson_hero + tech console + hologram + icons ---- */}
        {sceneIndex === 2 && (
          <SceneErrorBoundary sceneId="showcase-3">
            <>
            <svg width={260} height={120} style={{ position: "absolute", left: 300, top: 660, zIndex: 25 }}>
              <TechConsoleProp x={130} y={60} />
            </svg>
            <svg width={160} height={120} style={{ position: "absolute", left: 1350, top: 560, zIndex: 25 }}>
              <HologramProjectorProp x={80} y={60} />
            </svg>
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            <svg width={200} height={200} style={{ position: "absolute", left: 700, top: 380, zIndex: 30 }}>
              <UniversalIconBadge x={100} y={100} name="Cpu" size={88} color="#FACC15" style="comic_circle" />
            </svg>
            <svg width={200} height={200} style={{ position: "absolute", left: 900, top: 380, zIndex: 30 }}>
              <UniversalIconBadge x={100} y={100} name="Zap" size={88} color="#22D3EE" style="floating_glow" />
            </svg>
            <svg width={120} height={120} style={{ position: "absolute", left: 1260, top: 480, zIndex: 30 }}>
              <HandGlowAura x={60} y={60} color="#22D3EE" size={30} pulse={true} />
            </svg>
            <PriceTagBadge x={960} y={850} text="CRITICAL" size={220} color="#22D3EE" rotate={-4} />
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 4: VehiclePOV car_interior_pov + speech bubble + clock ---- */}
        {sceneIndex === 3 && (
          <SceneErrorBoundary sceneId="showcase-4">
            <>
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            <svg width={340} height={120} style={{ position: "absolute", left: 900, top: 220, zIndex: 30 }}>
              <SpeechThoughtBubble
                x={170}
                y={60}
                text={scene.bubble?.text ?? "I'm late!"}
                type={scene.bubble?.type ?? "speech"}
                bubbleColor="#FFFFFF"
                textColor="#18181B"
                fontSize={30}
                tailDirection="down"
              />
            </svg>
            <svg width={120} height={120} style={{ position: "absolute", left: 1400, top: 360, zIndex: 25 }}>
              <ClockOrStopwatchProp x={60} y={60} />
            </svg>
            <UniversalIconBadge x={300} y={200} name="Clock" size={76} color="#FACC15" style="comic_circle" />
            <UniversalIconBadge x={1600} y={350} name="MapPin" size={76} color="#EF4444" style="comic_circle" />
            <PriceTagBadge x={960} y={850} text="LATE" size={220} color="#FACC15" rotate={-4} />
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 5: UrbanAndExterior city_street storm + CrowdGroup shocked + EnergyPortal + ScreenShake ---- */}
        {sceneIndex === 4 && (
          <SceneErrorBoundary sceneId="showcase-5">
            <>
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            <div style={{ position: "absolute", left: 300, top: 724, zIndex: 25 }}>
              <CrowdGroup x={0} y={0} count={5} scale={0.55} reaction="shocked" darkBg={false} />
            </div>
            <svg width={120} height={120} style={{ position: "absolute", left: 1150, top: 420, zIndex: 25 }}>
              <EnergyPortalProp x={60} y={60} />
            </svg>
            <UniversalIconBadge x={250} y={250} name="AlertTriangle" size={76} color="#EF4444" style="comic_circle" />
            <UniversalIconBadge x={1650} y={250} name="Users" size={76} color="#22D3EE" style="comic_circle" />
            <PriceTagBadge x={960} y={850} text="DANGER" size={220} color="#EF4444" rotate={-4} />
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 6: SplitScreenVS doom_monarch vs crimson_hero + VersusBadge + StatCompareMeter ---- */}
        {sceneIndex === 5 && (
          <SceneErrorBoundary sceneId="showcase-6">
            <>
            <div style={{ position: "absolute", inset: 0, zIndex: 25 }}>
              {(() => {
                const panels = splitScreenVS({ panelCount: 2, width: 1920, height: 1080, gap: 16, activePanel: 0 });
                return (
                  <div style={{ position: "relative", width: 1920, height: 1080 }}>
                    {panels.panelStyles.map((ps, i) => (
                      <div key={i} style={ps}>
                        {i === 0 && (
                          <div style={{ position: "absolute", left: 120, top: 430, zIndex: 30 }}>
                            {renderCharacter({
                              c: { ...scene.characters[0], x: 0, y: 0, rigScale: 1.0 },
                              t,
                              sceneDuration: scene.durationInFrames,
                            })}
                          </div>
                        )}
                        {i === 1 && (
                          <div style={{ position: "absolute", left: 120, top: 430, zIndex: 30 }}>
                            {renderCharacter({
                              c: { ...scene.characters[1], x: 0, y: 0, rigScale: 1.0 },
                              t,
                              sceneDuration: scene.durationInFrames,
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                    <div
                      style={{
                        position: "absolute",
                        left: 960,
                        top: 300,
                        zIndex: 40,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      <VersusBadge x={0} y={0} size={170} color="#EF4444" textColor="#FFFFFF" />
                    </div>
                  </div>
                );
              })()}
            </div>
            <div style={{ position: "absolute", left: 240, top: 720, zIndex: 30, width: 1440 }}>
              <svg width={1440} height={260} style={{ display: "block" }}>
                <StatCompareMeter
                  x={0}
                  y={60}
                  width={1300}
                  height={180}
                  leftLabel="DOOM"
                  rightLabel="CRIMSON"
                  leftValue={scene.statCompare?.leftValue ?? 85}
                  rightValue={scene.statCompare?.rightValue ?? 75}
                  leftColor={scene.statCompare?.leftColor ?? "#15803D"}
                  rightColor={scene.statCompare?.rightColor ?? "#DC2626"}
                />
              </svg>
            </div>
            <UniversalIconBadge x={350} y={400} name="Shield" size={76} color="#15803D" style="comic_circle" />
            <UniversalIconBadge x={1550} y={400} name="Zap" size={76} color="#DC2626" style="comic_circle" />
            <PriceTagBadge x={960} y={850} text="$40T" size={220} color="#FACC15" rotate={-4} />
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 7: SciFiAndLabInterior spaceship_bridge + host & agent_suit + WorldMap pins ---- */}
        {sceneIndex === 6 && (
          <SceneErrorBoundary sceneId="showcase-7">
            <>
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            {/* WorldMap animated map pin callouts on the right */}
            <div style={{ position: "absolute", left: 1050, top: 200, zIndex: 25, width: 700, height: 640 }}>
              <svg width={700} height={640} style={{ display: "block" }}>
                <rect x="0" y="0" width="700" height="640" fill="#0F172A" stroke="#18181B" strokeWidth="4" />
                <text x="350" y="40" fontSize="22" fill="#FFFFFF" fontWeight="bold" fontFamily="Georgia, serif" textAnchor="middle">WORLD MAP</text>
                {[400, 1000, 1500].map((mx, i) => {
                  const pinPulse = Math.sin(t / 20 + i) * 0.3 + 0.7;
                  const px = 220 + i * 140;
                  const py = 180 + i * 130;
                  return (
                    <g key={i}>
                      <circle cx={px} cy={py} r={12 + pinPulse * 6} fill="#EF4444" opacity={pinPulse * 0.3} />
                      <circle cx={px} cy={py} r="6" fill="#EF4444" stroke="#18181B" strokeWidth="2" />
                      <rect x={px - 1} y={py - 20} width="2" height="20" fill="#EF4444" />
                      <text x={px} y={py - 30} fontSize="14" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                        {i === 0 ? "NY" : i === 1 ? "LDN" : "TKY"}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 8: UrbanAndExterior ocean_horizon night -> whip pan to factory_exterior ---- */}
        {sceneIndex === 7 && (
          <SceneErrorBoundary sceneId="showcase-8">
            <>
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            {/* Whip pan indicator text */}
            <div
              style={{
                position: "absolute",
                left: 500,
                top: 300,
                zIndex: 30,
                color: "#FFFFFF",
                fontSize: 48,
                fontWeight: "900",
                fontFamily: "Georgia, serif",
                textShadow: "0 2px 0 #18181B",
                opacity: Math.min(1, Math.max(0, (t - 60) / 40)),
              }}
            >
              WHIP PAN → FACTORY
            </div>
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 9: EpicAndOfficialInterior boardroom + FinanceWidgets bar chart + TimelineBar ---- */}
        {sceneIndex === 8 && (
          <SceneErrorBoundary sceneId="showcase-9">
            <>
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            <div style={{ position: "absolute", left: 1100, top: 520, zIndex: 25, width: 720, height: 460 }}>
              <FinanceWidgets frame={t} sceneStart={0} chart="bar_growth" theme={{ accentPrimary: "#10B981", accentDanger: "#EF4444", accentHighlight: "#FBBF24" }} width={720} height={460} />
            </div>
            <div style={{ position: "absolute", left: 300, top: 820, zIndex: 25, width: 1100, height: 160 }}>
              <svg width={1100} height={160} style={{ display: "block" }}>
                <TimelineBar
                  x={0}
                  y={80}
                  width={1100}
                  height={80}
                  eras={[
                    { label: "2008", year: "Crisis", color: "#EF4444", progress: 1 },
                    { label: "2015", year: "Recovery", color: "#10B981", progress: 1 },
                    { label: "2024", year: "Peak Debt", color: "#FBBF24", progress: 1 },
                  ]}
                  activeEraIndex={2}
                />
              </svg>
            </div>
            </>
          </SceneErrorBoundary>
        )}

        {/* ---- Scene 10: EverydayRoom interrogation_room + CrashZoom on ShadowSilhouette + ReactionBadge + closing banner ---- */}
        {sceneIndex === 9 && (
          <SceneErrorBoundary sceneId="showcase-10">
            <>
            <ShadowSilhouette x={780} y={430} scale={1.5} eyeColor="#38BDF8" pose="standing" />
            {scene.characters?.map?.((c: any, i: number) => renderCharacter({ c, t, sceneDuration: scene.durationInFrames }))}
            <svg width={120} height={120} style={{ position: "absolute", left: 1200, top: 280, zIndex: 30 }}>
              <ReactionBadge x={60} y={60} type="exclamation" size={64} color="#EF4444" />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 940,
                width: 1920,
                height: 100,
                zIndex: 30,
                background: "#09090B",
                color: "#FACC15",
                fontSize: 44,
                fontWeight: "900",
                fontFamily: "Georgia, serif",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: Math.min(1, Math.max(0, (t - 40) / 30)),
              }}
            >
              {scene.closingBanner ?? "Universal Core Expansion Pack — complete."}
            </div>
            </>
          </SceneErrorBoundary>
        )}
      </div>
    </div>
  </SceneErrorBoundary>
  </div>
  );
};

const ShowcaseVideo = () => {
  const { width, height } = useVideoConfig();
  const scale = width / 1920;

  return (
    <div style={{ width, height, background: "#FAF7F0", position: "relative", overflow: "hidden" }}>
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
        }}
      >
        {showcaseManifest.scenes.map((scene: any, i: number) => (
          <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.durationInFrames}>
            {/* Silent showcase: no external .wav dependency so CI renders cleanly. */}
            <ShowcaseScene scene={scene} sceneIndex={i} />
          </Sequence>
        ))}
      </div>
    </div>
  );
};

export default ShowcaseVideo;
