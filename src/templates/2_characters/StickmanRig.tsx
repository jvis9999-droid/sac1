import React from "react";
import { useCurrentFrame } from "remotion";

const INK = "#1A1D24";
const INK_DARK = "#1A1A1A";    // 2.5px dark outline for pill torsos
const SKIN = "#F3C69F";        // warm peach head (#F3C69F per blueprint)
const HAIR_DARK = "#1E293B";
const HAIR_SILVER = "#CBD5E1"; // silver for buffett/executives
const HAIR_BROWN = "#92400E";  // brown hair
const WHITE = "#FFFFFF";
const NAVY = "#1E293B";
const SHIRT = "#FFFFFF";
const RED_TIE = "#DC2626";
const SWEATER = "#475569";
const UNCLE_SAM_BLUE = "#1E3A8A";
const DARK_BG_STROKE = "#F8FAFC"; // crisp outer stroke on dark #0F172A

export type StickmanRigProps = {
  persona?: "default" | "analyst" | "uncle_sam" | "citizen" | "leather_jacket" | "buffett" | "dr_doom" | "iron_man" | "investor_suit" | "crowd";
  pose?: string;
  expression?: string;
  prop?: string;
  frame: number;
  sceneStart: number;
  chartPeakFrame: number;
  x?: number;
  y?: number;
  rigScale?: number;
  darkBg?: boolean;
  // Universal Core skin slots — snap-on overlays for custom character skins
  // without altering pose/walk animation.
  headGear?: React.ReactNode;       // SVG overlay positioned on head (helmet, hood, crown, etc.)
  torsoOverlay?: React.ReactNode;   // SVG overlay positioned on torso (armor, robe, badge, etc.)
  handAura?: { color?: string; glowSize?: number; pulse?: boolean }; // glowing aura around hands
};

type CharPlacement = {
  anchor?: "left" | "center" | "right" | "crowd";
  x?: number;
  y?: number;
  rigScale?: number;
  darkBg?: boolean;
};

// Paper Billions proportions: head r=68 ~45% of height on compact pill torso (84x98, rx=42)
const HEAD_R = 68;
const TORSO_W = 84;
const TORSO_H = 98;
const TORSO_RX = 42;
const LIMB_STROKE = 4.5;
const DARK_BG_STROKE_W = 8;

// Pop-in spring: 0.7 -> 1.0 over ~8 frames
const popIn = (t: number) => {
  if (t < 0) return 0;
  const spring = Math.min(1, t / 8);
  return 0.7 + 0.3 * Math.sin(spring * (Math.PI / 2));
};

// Organic curved limb path (shoulder/hip -> control -> end)
const curvedLimb = (
  sx: number,
  sy: number,
  mx: number,
  my: number,
  ex: number,
  ey: number
) => `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`;

// ---- Hair caps ----
const hairCap = (style: string, cx: number, cy: number) => {
  if (style === "silver") {
    return (
      <path
        d={`M${cx - 36} ${cy - 28} Q${cx} ${cy - 52} ${cx + 36} ${cy - 28} L${cx + 32} ${cy + 8} Q${cx} ${cy + 20} ${cx - 32} ${cy + 8} Z`}
        fill={HAIR_SILVER}
        stroke={INK}
        strokeWidth="3"
      />
    );
  }
  if (style === "brown") {
    return (
      <path
        d={`M${cx - 36} ${cy - 26} Q${cx} ${cy - 48} ${cx + 36} ${cy - 26} L${cx + 32} ${cy - 10} Q${cx} ${cy - 4} ${cx - 32} ${cy - 10} Z`}
        fill={HAIR_BROWN}
        stroke={INK}
        strokeWidth="3"
      />
    );
  }
  if (style === "white") {
    return (
      <path
        d={`M${cx - 36} ${cy - 26} Q${cx} ${cy - 48} ${cx + 36} ${cy - 26} L${cx + 32} ${cy + 6} Q${cx} ${cy + 16} ${cx - 32} ${cy + 6} Z`}
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth="3"
      />
    );
  }
  // default dark hair
  return (
    <path
      d={`M${cx - 36} ${cy - 28} Q${cx} ${cy - 52} ${cx + 36} ${cy - 28} L${cx + 32} ${cy + 8} Q${cx} ${cy + 20} ${cx - 32} ${cy + 8} Z`}
      fill={HAIR_DARK}
      stroke={INK}
      strokeWidth="3"
    />
  );
};

// ---- Eye shapes: small solid dots, optional round thin-frame glasses ----
const eyeShape = (expression: string, hasGlasses: boolean, cx: number, cy: number, blink: number) => {
  // Blink: scaleY collapses for 4 frames
  if (blink >= 0 && blink < 4) {
    return (
      <>
        <path d={`M${cx - 9} ${cy} Q${cx} ${cy - 1.5} ${cx + 9} ${cy} Q${cx} ${cy + 1.5} ${cx - 9} ${cy} Z`} fill={INK} />
        <path d={`M${cx - 9} ${cy} Q${cx} ${cy + 1.5} ${cx + 9} ${cy} Q${cx} ${cy - 1.5} ${cx - 9} ${cy} Z`} fill={INK} />
      </>
    );
  }
  const pupil = expression === "shocked" ? 7 : 4;
  return (
    <>
      <circle cx={cx} cy={cy} r={pupil} fill={INK} />
      {hasGlasses && (
        <circle cx={cx} cy={cy} r={pupil + 6} fill="none" stroke={INK} strokeWidth="2" />
      )}
    </>
  );
};

// ---- Mouth shapes by expression ----
const mouthShape = (expression: string, cx: number, cy: number, talking: number) => {
  const open = Math.min(1, talking % 2) * 8; // talking jaw drop
  if (expression === "shocked") {
    return <circle cx={cx} cy={cy} r={8} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />;
  }
  if (expression === "smug") {
    return <path d={`M${cx - 12} ${cy + 1} Q${cx} ${cy + 7} ${cx + 12} ${cy + 1}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
  }
  if (expression === "happy" || expression === "hopeful") {
    return <path d={`M${cx - 13} ${cy + 3} Q${cx} ${cy + 11} ${cx + 13} ${cy + 3}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
  }
  if (expression === "stressed" || expression === "worried" || expression === "sad") {
    return <path d={`M${cx - 13} ${cy - 3} Q${cx} ${cy + 6} ${cx + 13} ${cy - 3}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
  }
  if (expression === "angry") {
    return <path d={`M${cx - 12} ${cy + 3} L${cx} ${cy + 8} L${cx + 12} ${cy + 3}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
  }
  // neutral / talking: small line that opens slightly when talking
  if (talking > 0) {
    const openY = cy + open + 1;
    return <path d={`M${cx - 9} ${cy} Q${cx} ${openY} ${cx + 9} ${cy}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
  }
  return <path d={`M${cx - 9} ${cy} Q${cx} ${cy + 1.5} ${cx + 9} ${cy}`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />;
};

// ---- Eyebrow shapes by expression ----
const eyebrowShape = (expression: string, side: "left" | "right", cx: number, cy: number) => {
  const ox = side === "left" ? cx - 38 : cx + 38;
  const oy = cy - 38;
  if (expression === "shocked") {
    return <path d={`M${ox - 14} ${oy - 13} Q${ox} ${oy - 26} ${ox + 14} ${oy - 13}`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />;
  }
  if (expression === "smug" || expression === "hopeful") {
    return side === "left"
      ? <path d={`M${ox - 14} ${oy + 3} Q${ox} ${oy - 10} ${ox + 14} ${oy + 3}`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
      : <path d={`M${ox - 14} ${oy - 3} Q${ox} ${oy - 13} ${ox + 14} ${oy - 3}`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />;
  }
  if (expression === "angry") {
    return side === "left"
      ? <path d={`M${ox - 14} ${oy + 3} Q${ox} ${oy - 8} ${ox + 14} ${oy + 3}`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
      : <path d={`M${ox - 14} ${oy - 8} Q${ox} ${oy + 3} ${ox + 14} ${oy - 8}`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />;
  }
  if (expression === "stressed" || expression === "worried" || expression === "sad") {
    return <path d={`M${ox - 14} ${oy + 3} Q${ox} ${oy + 13} ${ox + 14} ${oy + 3}`} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />;
  }
  // neutral
  return <path d={`M${ox - 14} ${oy} Q${ox} ${oy - 2} ${ox + 14} ${oy}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
};

// Prop bobbing animation (floating up/down)
const propBob = (t: number) => Math.sin(t / 10) * 6;

// Talking jaw animation (opens/closes mouth every ~12 frames)
const talkingOpen = (t: number) => Math.floor(t / 12) % 2;

// Pose-based limb end targets (relative to rig origin, larger scale)
const getLimbEnds = (pose: string) => {
  switch (pose) {
    case "pointing":
      return { lEndX: 76, lEndY: 250, rEndX: 360, rEndY: 220, lLegX: 155, lLegY: 510, rLegX: 275, rLegY: 510 };
    case "panicking":
      return { lEndX: 50, lEndY: 220, rEndX: 390, rEndY: 250, lLegX: 150, lLegY: 510, rLegX: 280, rLegY: 510 };
    case "calculating":
      return { lEndX: 76, lEndY: 280, rEndX: 220, rEndY: 300, lLegX: 155, lLegY: 510, rLegX: 275, rLegY: 510 };
    case "holding_prop":
      return { lEndX: 90, lEndY: 250, rEndX: 350, rEndY: 250, lLegX: 155, lLegY: 510, rLegX: 275, rLegY: 510 };
    case "swiping":
      return { lEndX: 40, lEndY: 280, rEndX: 390, rEndY: 240, lLegX: 150, lLegY: 510, rLegX: 280, rLegY: 510 };
    case "walking":
      return { lEndX: 40, lEndY: 280, rEndX: 390, rEndY: 240, lLegX: 140, lLegY: 520, rLegX: 290, rLegY: 500 };
    case "presenting":
      return { lEndX: 60, lEndY: 240, rEndX: 400, rEndY: 220, lLegX: 155, lLegY: 510, rLegX: 275, rLegY: 510 };
    case "crushed":
      return { lEndX: 40, lEndY: 340, rEndX: 340, rEndY: 340, lLegX: 150, lLegY: 510, rLegX: 280, rLegY: 510 };
    case "knocking_down":
      return { lEndX: 60, lEndY: 260, rEndX: 360, rEndY: 260, lLegX: 155, lLegY: 510, rLegX: 275, rLegY: 510 };
    case "sweating":
      return { lEndX: 40, lEndY: 260, rEndX: 380, rEndY: 260, lLegX: 150, lLegY: 510, rLegX: 280, rLegY: 510 };
    default:
      return { lEndX: 95, lEndY: 250, rEndX: 365, rEndY: 250, lLegX: 155, lLegY: 510, rLegX: 275, rLegY: 510 };
  }
};

const StickmanRig = ({
  persona,
  pose,
  expression = "neutral",
  prop,
  frame,
  sceneStart,
  chartPeakFrame,
  x = 0,
  y = 0,
  rigScale = 1,
  darkBg = false,
  headGear,
  torsoOverlay,
  handAura,
}: StickmanRigProps) => {
  const currentFrame = useCurrentFrame();
  // Remotion: useCurrentFrame() inside a <Sequence> is already relative to
  // sequence start (scene.startFrame). Do not subtract sceneStart again.
  const t = currentFrame;
  const scale = popIn(t) * rigScale;
  const isPeak = t === chartPeakFrame - sceneStart;

  // Continuous life motion (keeps character alive during silent gaps)
  const breath = Math.sin(currentFrame / 12) * 3;      // torso breathing
  const headNod = Math.sin(currentFrame / 15) * 4;     // head nodding
  const bounce = Math.sin(currentFrame / 10) * 2;      // subtle body bounce
  const idleSway = Math.sin(currentFrame / 25) * 2;    // gentle side-to-side sway
  const talkBounce = Math.sin(currentFrame * 0.6) * 4; // continuous talk-bounce (4px)
  const blinkCycle = Math.floor(currentFrame / 90) % 2;
  const blinkPhase = currentFrame % 90;
  const blinking = blinkPhase >= 86 && blinkPhase < 90 ? (blinkPhase - 86) : -1; // 0-3 during blink
  const talking = talkingOpen(currentFrame);

  // Hand aura glow pulse (for handAura prop)
  const auraPulse = Math.sin(currentFrame / 12) * 0.3 + 0.7; // 0.4 -> 1.0
  const auraColor = handAura?.color ?? "#FACC15";
  const auraSize = handAura?.glowSize ?? 24;
  const auraOpacity = handAura?.pulse === false ? 1 : auraPulse * 0.6 + 0.4;

  // Hair style by persona
  let hairStyle = "dark";
  let glasses = false;
  let skin = SKIN;
  if (persona === "buffett") { hairStyle = "silver"; glasses = true; }
  if (persona === "analyst") { hairStyle = "brown"; glasses = false; }
  if (persona === "uncle_sam") { hairStyle = "white"; } // white hair under top hat
  if (persona === "citizen") { hairStyle = "brown"; }
  if (persona === "dr_doom") { hairStyle = "none"; }
  if (persona === "iron_man") { hairStyle = "none"; }
  if (persona === "investor_suit") { hairStyle = "brown"; }
  if (persona === "leather_jacket") { hairStyle = "brown"; }

  // Head center with breathing/nod offset
  const headCx = 220 + Math.sin(currentFrame / 20) * 1;
  const headCy = 120 + headNod + breath * 0.3;
  const headR = HEAD_R;

  // Torso capsule: rounded pill 88 x 104 rx 44
  const torsoW = TORSO_W;
  const torsoH = TORSO_H;
  const torsoRx = TORSO_RX;
  const torsoCx = 220;
  const torsoCy = 220 + breath * 0.5;
  const torsoTop = torsoCy - torsoH / 2;
  const torsoBot = torsoCy + torsoH / 2;

  // Shoulder / hip anchors for limbs
  const shoulderL = { x: torsoCx - torsoRx + 10, y: torsoTop + 40 };
  const shoulderR = { x: torsoCx + torsoRx - 10, y: torsoTop + 40 };
  const hipL = { x: torsoCx - torsoRx + 12, y: torsoBot - 25 };
  const hipR = { x: torsoCx + torsoRx - 12, y: torsoBot - 25 };

  const { lEndX, lEndY, rEndX, rEndY, lLegX, lLegY, rLegX, rLegY } = getLimbEnds(pose ?? "default");

  // Continuous subtle idle/gesturing arm motion so characters never stand frozen
  const armWave = Math.sin(currentFrame / 15) * 8;
  const armBob = Math.cos(currentFrame / 12) * 4;
  const lEndXW = lEndX + armWave;
  const lEndYW = lEndY + armBob;
  const rEndXW = rEndX - armWave;
  const rEndYW = rEndY + armBob;

  // Prop floating offset
  const floatY = prop ? propBob(t) : 0;

  const strokeOuter = darkBg ? <></> : null; // placeholder (outer stroke drawn inline per element)

  return (
    <div
      style={{
        transform: `scale(${scale}) translateX(${idleSway}px) translateY(${bounce + talkBounce}px)`,
        transformOrigin: "bottom center",
        opacity: 1,
      }}
    >
      <svg width={440} height={580} viewBox="0 0 440 580" style={{ display: "block" }}>
        {/* Ground shadow directly under feet */}
        <ellipse cx={220} cy={535} rx="100" ry="18" fill={INK} opacity="0.25" />

        {/* Legs: thick rounded noodle limbs */}
        {darkBg && (
          <path d={curvedLimb(hipL.x, hipL.y, 170, 400, lLegX, lLegY)} stroke={DARK_BG_STROKE} strokeWidth={DARK_BG_STROKE_W} fill="none" strokeLinecap="round" />
        )}
        {darkBg && (
          <path d={curvedLimb(hipR.x, hipR.y, 270, 400, rLegX, rLegY)} stroke={DARK_BG_STROKE} strokeWidth={DARK_BG_STROKE_W} fill="none" strokeLinecap="round" />
        )}
        <path d={curvedLimb(hipL.x, hipL.y, 170, 400, lLegX, lLegY)} stroke={INK} strokeWidth={LIMB_STROKE} fill="none" strokeLinecap="round" />
        <path d={curvedLimb(hipR.x, hipR.y, 270, 400, rLegX, rLegY)} stroke={INK} strokeWidth={LIMB_STROKE} fill="none" strokeLinecap="round" />
        <circle cx={lLegX} cy={lLegY} r="12" fill={SKIN} stroke={INK} strokeWidth="4" />
        <circle cx={rLegX} cy={rLegY} r="12" fill={SKIN} stroke={INK} strokeWidth="4" />

        {/* Torso capsule: rounded pill filled with clothing */}
        <rect
          x={torsoCx - torsoW / 2}
          y={torsoTop}
          width={torsoW}
          height={torsoH}
          rx={torsoRx}
          fill={SHIRT}
          stroke={INK_DARK}
          strokeWidth="2.5"
        />
        {/* White shirt collar for suited analysts (visible above the suit jacket lapels) */}
        {(persona === "buffett" || persona === "investor_suit" || persona === "analyst" || persona === "uncle_sam") && (
          <>
            <path
              d={`M${torsoCx - 18} ${torsoTop + 10} L${torsoCx} ${torsoTop + 42} L${torsoCx + 18} ${torsoTop + 10} Z`}
              fill={SHIRT}
              stroke={INK_DARK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x={torsoCx - 22} y={torsoTop + 8} width="44" height="10" fill={SHIRT} stroke={INK_DARK} strokeWidth="2" />
          </>
        )}
        {/* Suit jacket overlay (dark navy/charcoal) for analyst & investor_suit & buffett */}
        {(persona === "buffett" || persona === "investor_suit" || persona === "analyst") && (
          <rect
            x={torsoCx - torsoW / 2 + 8}
            y={torsoTop + 22}
            width={torsoW - 16}
            height={torsoH - 22}
            rx={torsoRx - 8}
            fill={NAVY}
            stroke={INK_DARK}
            strokeWidth="2.5"
          />
        )}
        {/* Uncle Sam blue tailcoat */}
        {persona === "uncle_sam" && (
          <rect
            x={torsoCx - torsoW / 2 + 8}
            y={torsoTop + 22}
            width={torsoW - 16}
            height={torsoH - 22}
            rx={torsoRx - 8}
            fill={UNCLE_SAM_BLUE}
            stroke={INK_DARK}
            strokeWidth="2.5"
          />
        )}
        {/* Sweater overlay for citizen & default */}
        {(persona === "default" || persona === "citizen") && (
          <rect
            x={torsoCx - torsoW / 2 + 8}
            y={torsoTop + 8}
            width={torsoW - 16}
            height={torsoH - 16}
            rx={torsoRx - 8}
            fill={SWEATER}
            stroke={INK_DARK}
            strokeWidth="2.5"
          />
        )}
        {/* Leather jacket overlay (persona or prop trigger) */}
        {(persona === "leather_jacket" || prop === "leather_jacket") && (
          <g>
            {/* Main jacket body - dark brown leather */}
            <rect
              x={torsoCx - torsoW / 2 + 6}
              y={torsoTop + 16}
              width={torsoW - 12}
              height={torsoH - 16}
              rx={torsoRx - 6}
              fill="#451A03"
              stroke={INK}
              strokeWidth="2.5"
            />
            {/* Jacket lapels */}
            <path
              d={`M${torsoCx - 12} ${torsoTop + 20} L${torsoCx} ${torsoTop + 50} L${torsoCx + 12} ${torsoTop + 20} Z`}
              fill="#451A03"
              stroke={INK}
              strokeWidth="2"
            />
            {/* Zipper line */}
            <line x1={torsoCx} y1={torsoTop + 20} x2={torsoCx} y2={torsoBot - 20} stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
            {/* Chest pocket */}
            <rect x={torsoCx - 10} y={torsoTop + 40} width="20" height="14" rx="2" fill="#3A1200" stroke={INK} strokeWidth="2" />
          </g>
        )}
        {/* Red tie for analyst & buffett; blue tie for investor_suit */}
        {(persona === "buffett" || persona === "investor_suit" || persona === "analyst") && (
          <path
            d={`M${torsoCx} ${torsoTop + 28} L${torsoCx - 8} ${torsoTop + 62} L${torsoCx} ${torsoTop + 86} L${torsoCx + 8} ${torsoTop + 62} Z`}
            fill={persona === "investor_suit" ? "#2563EB" : RED_TIE}
            stroke={INK}
            strokeWidth="3"
          />
        )}
        {/* Iron Man arc reactor */}
        {persona === "iron_man" && (
          <>
            <circle cx={torsoCx} cy={torsoCy} r="18" fill="#FACC15" stroke={INK} strokeWidth="4" />
            <circle cx={torsoCx} cy={torsoCy} r="9" fill={WHITE} />
          </>
        )}

        {/* Skin slot: torsoOverlay (armor, robe, badge, etc.) positioned on torso center */}
        {torsoOverlay && (
          <g transform={`translate(${torsoCx - 44}, ${torsoCy - 52})`}>
            {torsoOverlay}
          </g>
        )}

        {/* Arms: thick rounded noodle limbs */}
        {darkBg && (
          <path d={curvedLimb(shoulderL.x, shoulderL.y, 130, 220, lEndXW, lEndYW)} stroke={DARK_BG_STROKE} strokeWidth={DARK_BG_STROKE_W} fill="none" strokeLinecap="round" />
        )}
        {darkBg && (
          <path d={curvedLimb(shoulderR.x, shoulderR.y, 310, 220, rEndXW, rEndYW)} stroke={DARK_BG_STROKE} strokeWidth={DARK_BG_STROKE_W} fill="none" strokeLinecap="round" />
        )}
        <path d={curvedLimb(shoulderL.x, shoulderL.y, 130, 220, lEndXW, lEndYW)} stroke={INK} strokeWidth={LIMB_STROKE} fill="none" strokeLinecap="round" />
        <path d={curvedLimb(shoulderR.x, shoulderR.y, 310, 220, rEndXW, rEndYW)} stroke={INK} strokeWidth={LIMB_STROKE} fill="none" strokeLinecap="round" />
        <circle cx={lEndXW} cy={lEndYW} r="12" fill={SKIN} stroke={INK} strokeWidth="4" />
        <circle cx={rEndXW} cy={rEndYW} r="12" fill={SKIN} stroke={INK} strokeWidth="4" />

        {/* Skin slot: handAura (glowing aura around hands) */}
        {handAura && (
          <>
            <circle
              cx={lEndX}
              cy={lEndY}
              r={auraSize}
              fill={auraColor}
              opacity={auraOpacity * 0.3}
              stroke="none"
            />
            <circle
              cx={rEndX}
              cy={rEndY}
              r={auraSize}
              fill={auraColor}
              opacity={auraOpacity * 0.3}
              stroke="none"
            />
          </>
        )}

        {/* Neck */}
        <line x1={headCx} y1={headCy + headR} x2={torsoCx} y2={torsoTop + 8} stroke={INK} strokeWidth="5" />

        {/* Head: warm peach/tan skin, crisp 4px #18181B outline */}
        {darkBg && (
          <circle cx={headCx} cy={headCy} r={headR} fill="none" stroke={DARK_BG_STROKE} strokeWidth={DARK_BG_STROKE_W} />
        )}
        <circle cx={headCx} cy={headCy} r={headR} fill={skin} stroke={INK} strokeWidth="4" />

        {/* C-shaped ears (outer arc only) */}
        <path
          d={`M${headCx - headR - 4} ${headCy - 8} A12 12 0 0 1 ${headCx - headR - 4} ${headCy + 8}`}
          fill="none"
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M${headCx + headR + 4} ${headCy - 8} A12 12 0 0 0 ${headCx + headR + 4} ${headCy + 8}`}
          fill="none"
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Hair cap */}
        {hairStyle !== "none" && hairCap(hairStyle, headCx, headCy - 6)}

        {/* Uncle Sam top hat: crown + wide brim + gold band + star-spangled band */}
        {persona === "uncle_sam" && (
          <g transform={`translate(${headCx - 34}, ${headCy - headR - 46})`}>
            {/* Crown */}
            <rect x="0" y="0" width="68" height="40" fill={INK} />
            {/* Wide brim */}
            <rect x="-10" y="38" width="88" height="14" fill={INK} />
            {/* Gold band */}
            <rect x="0" y="36" width="68" height="6" fill="#FBBF24" />
            {/* Stars along the band */}
            <text x="10" y="46" fontSize="11" fill="#FBBF24" fontWeight="bold" textAnchor="middle">★</text>
            <text x="24" y="46" fontSize="11" fill="#FBBF24" fontWeight="bold" textAnchor="middle">★</text>
            <text x="38" y="46" fontSize="11" fill="#FBBF24" fontWeight="bold" textAnchor="middle">★</text>
            <text x="52" y="46" fontSize="11" fill="#FBBF24" fontWeight="bold" textAnchor="middle">★</text>
            <text x="66" y="46" fontSize="11" fill="#FBBF24" fontWeight="bold" textAnchor="middle">★</text>
          </g>
        )}
        {/* Analyst round glasses */}
        {persona === "analyst" && glasses && (
          <g transform={`translate(${headCx - 44}, ${headCy - 44})`}>
            <circle cx="22" cy="8" r="14" fill="none" stroke={INK} strokeWidth="3" />
            <circle cx="42" cy="8" r="14" fill="none" stroke={INK} strokeWidth="3" />
            <rect x="26" y="2" width="16" height="4" fill={INK} />
          </g>
        )}

        {/* Skin slot: headGear (helmet, hood, crown, etc.) centered on the head (cx, cy) */}
        {headGear && (
          <g transform={`translate(${headCx - 44}, ${headCy - 44})`}>
            {headGear}
          </g>
        )}

        {/* Iron Man helmet (crimson/gold) */}
        {persona === "iron_man" && (
          <path
            d={`M${headCx - 34} ${headCy - 26} Q${headCx} ${headCy - 44} ${headCx + 34} ${headCy - 26} Q${headCx + 34} ${headCy + 32} ${headCx} ${headCy + 26} Q${headCx - 34} ${headCy + 32} ${headCx - 34} ${headCy - 26} Z`}
            fill="#DC2626"
            stroke={INK}
            strokeWidth="4"
          />
        )}

        {/* Dr Doom headGear (hood + centered face mask) is provided by the skin in charCast.tsx.
             The StickmanRig dr_doom block no longer draws a duplicate hood/mask here. */}
        {persona === "dr_doom" && null}

        {/* Eyes */}
        <g transform={`translate(${headCx - 220}, ${headCy - 120})`}>
          {eyeShape(expression, glasses, 192, 108, blinking)}
          {eyeShape(expression, glasses, 248, 108, blinking)}
        </g>

        {/* Eyebrows */}
        {eyebrowShape(expression, "left", headCx, headCy)}
        {eyebrowShape(expression, "right", headCx, headCy)}

        {/* Nose */}
        <path d={`M${headCx} ${headCy + 4} Q${headCx + 3} ${headCy + 12} ${headCx} ${headCy + 18}`} stroke={INK} strokeWidth="4" fill="none" />

        {/* Mouth */}
        {mouthShape(expression, headCx, headCy + 32, talking)}

        {/* Uncle Sam goatee */}
        {persona === "uncle_sam" && (
          <g transform={`translate(${headCx - 8}, ${headCy + 40})`}>
            <path d="M0 0 Q4 -6 8 0 T16 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Sweat drop for stressed */}
        {expression === "stressed" && (
          <ellipse cx={headCx + 30} cy={headCy + 52} rx="6" ry="10" fill="#38BDF8" stroke={INK} strokeWidth="3" />
        )}

        {/* Props with floating/bobbing animation */}
        {prop === "cash" && (
          <g transform={`translate(${rEndX - 28}, ${rEndY + floatY - 26})`}>
            <rect x="0" y="0" width="52" height="40" fill="#FBBF24" stroke={INK} strokeWidth="5" />
            <text x="26" y="28" fontSize="26" fill={INK} fontWeight="bold" fontFamily="monospace" textAnchor="middle">$</text>
          </g>
        )}
        {prop === "card" && (
          <g transform={`translate(${rEndX - 26}, ${rEndY + floatY - 22})`}>
            <rect x="0" y="0" width="44" height="36" fill="#3B82F6" stroke={INK} strokeWidth="5" />
          </g>
        )}
        {prop === "house" && (
          <g transform={`translate(${rEndX - 28}, ${rEndY + floatY - 24})`}>
            <rect x="0" y="8" width="52" height="32" fill="#FBBF24" stroke={INK} strokeWidth="4" />
            <path d={`M0 8 L26 -8 L52 8 Z`} fill="#EF4444" stroke={INK} strokeWidth="4" />
          </g>
        )}
        {prop === "magnifier" && (
          <g transform={`translate(${rEndX - 20}, ${rEndY + floatY - 20})`}>
            <circle cx="26" cy="26" r="20" fill="none" stroke={INK} strokeWidth="5" />
            <path d="M36 36 L48 48" stroke={INK} strokeWidth="5" />
          </g>
        )}
        {prop === "warning" && (
          <g transform={`translate(${rEndX - 26}, ${rEndY + floatY - 22})`}>
            <path d={`M26 0 L40 36 L12 36 Z`} fill="#EF4444" stroke={INK} strokeWidth="5" />
          </g>
        )}
        {prop === "scale" && (
          <g transform={`translate(${rEndX - 30}, ${rEndY + floatY - 16})`}>
            <rect x="0" y="0" width="60" height="16" fill={INK} />
            <line x1="8" y1="0" x2="8" y2="-16" stroke={INK} strokeWidth="4" />
            <line x1="10" y1="-16" x2="34" y2="-16" stroke={INK} strokeWidth="4" />
          </g>
        )}
        {prop === "briefcase" && (
          <g transform={`translate(${lEndX - 24}, ${lEndY + floatY - 18})`}>
            <rect x="0" y="0" width="46" height="32" fill={INK} stroke={INK} strokeWidth="4" />
            <rect x="12" y="8" width="22" height="5" fill="#FACC15" />
          </g>
        )}
        {prop === "crown" && (
          <g transform={`translate(${headCx - 20}, ${headCy - headR - 18})`}>
            <path d="M0 18 L8 0 L16 8 L24 0 L32 18 Z" fill="#FACC15" stroke={INK} strokeWidth="4" />
          </g>
        )}
      </svg>
    </div>
  );
};

export default StickmanRig;

