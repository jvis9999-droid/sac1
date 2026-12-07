// 2_characters — General cast components (CrowdGroup, ShadowSilhouette, GenericRoles).
// Character-agnostic: works with StickmanRig via props, no animation-code changes needed.
import React from "react";
import { useCurrentFrame } from "remotion";
import StickmanRig from "./StickmanRig";

const INK = "#18181B";
const SKIN = "#F1C9A5";
const DARK = "#0F172A";

// ---- CrowdGroup: 3-5 overlapping background stickmen with synchronized reactions ----
type CrowdGroupProps = {
  x?: number;
  y?: number;
  count?: number; // 3-5
  scale?: number; // 0.5-0.8 typical
  reaction?: "cheering" | "shocked" | "murmuring" | "neutral";
  darkBg?: boolean;
  skin?: string;
  ink?: string;
};

// Crowd mini-stickman using same proportions scaled down
const CrowdStickman = ({
  x = 0,
  y = 0,
  scale = 0.6,
  expression = "neutral",
  darkBg = false,
  skin = SKIN,
  ink = INK,
  offsetX = 0,
  offsetY = 0,
  delay = 0,
}: {
  x: number;
  y: number;
  scale: number;
  expression: string;
  darkBg?: boolean;
  skin?: string;
  ink?: string;
  offsetX?: number;
  offsetY?: number;
  delay?: number;
}) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame + (delay || 0);
  // Sync reaction breathing: cheering = fast nod, shocked = still, murmuring = slow bob
  const nod = Math.sin(t / 10) * 4;
  const bob = expression === "murmuring" ? Math.sin(t / 7) * 3 : 0;
  const pop = Math.min(1, t / 8);

  const strokeOuter = darkBg ? "#F8FAFC" : "none";

  return (
    <div
      style={{
        position: "absolute",
        left: x + offsetX,
        top: y + offsetY,
        transform: `scale(${scale * pop}) translateY(${nod + bob}px)`,
        transformOrigin: "bottom center",
        opacity: pop,
      }}
    >
      <svg width={220} height={290} viewBox="0 0 220 290" style={{ display: "block" }}>
        {/* Ground shadow */}
        <ellipse cx={110} cy={267} rx="50" ry="9" fill={ink} opacity="0.25" />
        {/* Legs */}
        <path d={`M90 180 Q95 220 105 255`} stroke={ink} strokeWidth="2.25" fill="none" strokeLinecap="round" />
        <path d={`M130 180 Q125 220 115 255`} stroke={ink} strokeWidth="2.25" fill="none" strokeLinecap="round" />
        <circle cx={105} cy={255} r="6" fill={skin} stroke={ink} strokeWidth="2" />
        <circle cx={115} cy={255} r="6" fill={skin} stroke={ink} strokeWidth="2" />
        {/* Torso */}
        <rect x={76} y={110} width="44" height="52" rx="22" fill={skin} stroke={ink} strokeWidth="2" />
        {/* Arms */}
        <path d={`M78 130 Q90 160 40 170`} stroke={ink} strokeWidth="2.25" fill="none" strokeLinecap="round" />
        <path d={`M142 130 Q130 160 180 170`} stroke={ink} strokeWidth="2.25" fill="none" strokeLinecap="round" />
        <circle cx={40} cy={170} r="6" fill={skin} stroke={ink} strokeWidth="2" />
        <circle cx={180} cy={170} r="6" fill={skin} stroke={ink} strokeWidth="2" />
        {/* Head */}
        {darkBg && <circle cx={110} cy={60} r="34" fill="none" stroke="#F8FAFC" strokeWidth="4" />}
        <circle cx={110} cy={60} r="34" fill={skin} stroke={ink} strokeWidth="2" />
        <circle cx={96} cy={60} r="6" fill={skin} stroke={ink} strokeWidth="1.5" />
        <circle cx={124} cy={60} r="6" fill={skin} stroke={ink} strokeWidth="1.5" />
        {/* Eyes */}
        <circle cx={94} cy={52} r="2" fill={ink} />
        <circle cx={126} cy={52} r="2" fill={ink} />
        {expression === "shocked" && (
          <path d={`M100 70 Q110 76 120 70`} stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
        {expression === "cheering" && (
          <path d={`M90 68 Q110 60 130 68`} stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
        {/* Hair cap (simple) */}
        <path d={`M74 38 Q110 10 146 38 L142 46 Q110 54 78 46 Z`} fill={ink} stroke={ink} strokeWidth="2" />
      </svg>
    </div>
  );
};

export const CrowdGroup = ({
  x = 300,
  y = 711, // anchor feet at floor/sidewalk line (80% of 1080p)
  count = 4,
  scale = 0.6,
  reaction = "neutral",
  darkBg = false,
  skin = SKIN,
  ink = INK,
}: CrowdGroupProps) => {
  // Staggered positions: overlapping, left-to-right
  const positions = [
    { dx: -30, dy: 0, delay: 0 },
    { dx: 0, dy: -12, delay: 15 },
    { dx: 40, dy: 0, delay: 30 },
    { dx: 80, dy: -8, delay: 45 },
    { dx: 120, dy: 0, delay: 60 },
  ].slice(0, count);

  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none" }}>
      {positions.map((p, i) => (
        <CrowdStickman
          key={i}
          x={p.dx}
          y={p.dy}
          scale={scale}
          expression={reaction}
          darkBg={darkBg}
          skin={skin}
          ink={ink}
          offsetX={p.dx}
          offsetY={p.dy}
          delay={p.delay}
        />
      ))}
    </div>
  );
};

// ---- ShadowSilhouette: dark mysterious figure with glowing eye color ----
type ShadowSilhouetteProps = {
  x?: number;
  y?: number;
  scale?: number;
  eyeColor?: string; // glowing eye color
  pose?: "standing" | "pointing" | "arms_crossed";
};

export const ShadowSilhouette = ({
  x = 500,
  y = 430,
  scale = 1.0,
  eyeColor = "#38BDF8",
  pose = "standing",
}: ShadowSilhouetteProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const breath = Math.sin(t / 12) * 1;
  const glow = Math.sin(t / 15) * 0.3 + 0.7;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale}) translateY(${breath}px)`,
        transformOrigin: "bottom center",
        opacity: 1,
      }}
    >
      <svg width={220} height={340} viewBox="0 0 220 340" style={{ display: "block" }}>
        {/* Cloak: dark silhouette */}
        <path d="M80 140 Q110 100 140 140 L150 300 L70 300 Z" fill="#0B0C10" stroke={INK} strokeWidth="2" />
        {/* Head shadow (deep hood) */}
        <path d="M90 80 Q110 50 130 80 L125 110 L95 110 Z" fill="#0B0C10" stroke={INK} strokeWidth="2" />
        {/* Glowing eyes */}
        <circle cx={100} cy={70} r="6" fill={eyeColor} opacity={glow} />
        <circle cx={120} cy={70} r="6" fill={eyeColor} opacity={glow} />
        <circle cx={100} cy={70} r="2" fill="#FFFFFF" />
        <circle cx={120} cy={70} r="2" fill="#FFFFFF" />
        {/* Glow aura around eyes */}
        <circle cx={100} cy={70} r={10 + glow * 4} fill={eyeColor} opacity={glow * 0.2} />
        <circle cx={120} cy={70} r={10 + glow * 4} fill={eyeColor} opacity={glow * 0.2} />
        {/* Pose-dependent arm hint */}
        {pose === "pointing" && (
          <path d="M85 150 Q60 160 40 170" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        )}
        {pose === "arms_crossed" && (
          <path d="M85 140 Q100 150 115 140" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};

// ---- GenericRoles presets ----
// Preset configurations for StickmanRig: host, agent_suit, civilian
export const GenericRoles: Record<string, Record<string, any>> = {
  host: {
    persona: "default",
    pose: "pointing",
    expression: "hopeful",
    prop: "briefcase",
    rigScale: 1.0,
    darkBg: false,
  },
  agent_suit: {
    persona: "investor_suit",
    pose: "calculating",
    expression: "confident",
    prop: "card",
    rigScale: 1.0,
    darkBg: false,
  },
  civilian: {
    persona: "default",
    pose: "default",
    expression: "neutral",
    prop: undefined,
    rigScale: 0.85,
    darkBg: false,
  },
};

export type GenericRoleName = keyof typeof GenericRoles;

export const getGenericRole = (role: GenericRoleName): Record<string, any> => {
  return GenericRoles[role] ?? GenericRoles.host;
};

// ---- Universal Core character skins (comic/lore) ----
// Snap-on overlays using StickmanRig headGear / torsoOverlay / handAura slots.
// Each skin is a StickmanRig props partial that can be spread onto <StickmanRig />.

const DOOM_CLOAK = "#15803D";   // dark emerald
const DOOM_MASK = "#CBD5E1";    // silver metallic mask
const DOOM_EYES = "#FBBF24";    // glowing eyes
const CRIMSON_HELMET = "#DC2626"; // angular red/gold helmet
const CRIMSON_GOLD = "#FACC15";
const CRIMSON_CORE = "#38BDF8";  // cyan repulsor core
const CRIMSON_AURA = "#22D3EE";  // cyan repulsor hand aura

// Doom Monarch: hooded emerald cloak + angular metallic mask + emerald hand aura
export const doom_monarch_skin = {
  persona: "dr_doom",
  expression: "smug",
  headGear: (
    <g>
      {/* Hood: deep emerald cloak drape over head */}
      <path
        d="M-30 -40 Q0 -70 30 -40 L40 60 Q0 80 -40 60 Z"
        fill={DOOM_CLOAK}
        stroke="none"
      />
      {/* Angular metallic mask */}
      <path
        d="M-26 -22 Q0 -34 26 -22 Q26 10 0 14 Q-26 10 -26 -22 Z"
        fill={DOOM_MASK}
        stroke="#94A3B8"
        strokeWidth="3"
      />
      {/* Glowing eyes (eye slits) */}
      <rect x="-13" y="-8" width="8" height="5" fill={DOOM_EYES} />
      <rect x="5" y="-8" width="8" height="5" fill={DOOM_EYES} />
      <circle cx={-9} cy={-5} r="2" fill="#FFFFFF" />
      <circle cx={9} cy={-5} r="2" fill="#FFFFFF" />
      {/* Eye glow aura */}
      <ellipse cx={-9} cy={-5} rx="10" ry="6" fill={DOOM_EYES} opacity="0.35" />
      <ellipse cx={9} cy={-5} rx="10" ry="6" fill={DOOM_EYES} opacity="0.35" />
    </g>
  ),
  torsoOverlay: (
    <g>
      {/* Emerald cloak body draped over torso */}
      <path
        d="M-44 -4 Q44 -4 Q44 52 0 56 Q-44 52 -44 -4 Z"
        fill={DOOM_CLOAK}
        stroke="#166534"
        strokeWidth="3"
      />
      {/* Cloak clasp */}
      <circle cx={0} cy={18} r="7" fill="#FACC15" stroke="#166534" strokeWidth="2" />
    </g>
  ),
  handAura: { color: "#15803D", glowSize: 30, pulse: true },
};

// Crimson Hero: angular red/gold helmet visor + glowing chest core (torsoOverlay) + cyan repulsor hand aura
export const crimson_hero_skin = {
  persona: "iron_man",
  expression: "hopeful",
  headGear: (
    <g transform="translate(0, -24)">
      {/* Angular red/gold helmet visor */}
      <path
        d="M-30 -26 Q0 -44 30 -26 Q30 18 0 26 Q-30 18 -30 -26 Z"
        fill={CRIMSON_HELMET}
        stroke="#B45309"
        strokeWidth="4"
      />
      {/* Visor slit */}
      <rect x="-20" y="-10" width="40" height="8" rx="2" fill="#1E293B" />
      {/* Gold trim around helmet */}
      <path
        d="M-30 -26 Q0 -44 30 -26"
        fill="none"
        stroke={CRIMSON_GOLD}
        strokeWidth="4"
      />
      {/* Gold cheek details */}
      <path d="M-26 -14 L-22 -6" stroke={CRIMSON_GOLD} strokeWidth="3" strokeLinecap="round" />
      <path d="M26 -14 L22 -6" stroke={CRIMSON_GOLD} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  torsoOverlay: (
    <g>
      {/* Glowing chest core (arc reactor) */}
      <circle cx={0} cy={0} r="20" fill={CRIMSON_GOLD} stroke="#B45309" strokeWidth="3" />
      <circle cx={0} cy={0} r="10" fill={CRIMSON_CORE} />
      <circle cx={0} cy={0} r="4" fill="#FFFFFF" />
      {/* Core pulse rings */}
      <circle cx={0} cy={0} r="24" fill="none" stroke={CRIMSON_CORE} strokeWidth="2" opacity="0.4" />
      <circle cx={0} cy={0} r="28" fill="none" stroke={CRIMSON_CORE} strokeWidth="1" opacity="0.25" />
    </g>
  ),
  handAura: { color: "#22D3EE", glowSize: 28, pulse: true },
};

export const CharacterSkins: Record<string, Record<string, any>> = {
  doom_monarch: doom_monarch_skin,
  crimson_hero: crimson_hero_skin,
};
