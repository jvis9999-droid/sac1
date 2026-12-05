// 3_props_objects — Prop rendering for StickmanRig.
// Each prop is a pure function returning SVG elements, configurable via skin/ink colors
// and position. Easy to theme (comic/lore skins) without touching animation logic.
import React from "react";

const INK = "#18181B";
const SKIN = "#F1C9A5";

export type PropRenderProps = {
  x: number;
  y: number;
  skin?: string;
  ink?: string;
};

// Cash bundle: amber bill with $ sign
export const CashProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 28}, ${y - 26})`}>
    <rect x="0" y="0" width="52" height="40" fill="#FBBF24" stroke={ink} strokeWidth="5" />
    <text x="26" y="28" fontSize="26" fill={ink} fontWeight="bold" fontFamily="monospace" textAnchor="middle">
      $
    </text>
  </g>
);

// Credit card: blue card
export const CardProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 26}, ${y - 22})`}>
    <rect x="0" y="0" width="44" height="36" fill="#3B82F6" stroke={ink} strokeWidth="5" />
  </g>
);

// House: yellow building with red roof
export const HouseProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 28}, ${y - 24})`}>
    <rect x="0" y="8" width="52" height="32" fill="#FBBF24" stroke={ink} strokeWidth="4" />
    <path d={`M0 8 L26 -8 L52 8 Z`} fill="#EF4444" stroke={ink} strokeWidth="4" />
  </g>
);

// Magnifier: circle with handle
export const MagnifierProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 20}, ${y - 20})`}>
    <circle cx="26" cy="26" r="20" fill="none" stroke={ink} strokeWidth="5" />
    <path d="M36 36 L48 48" stroke={ink} strokeWidth="5" />
  </g>
);

// Warning: red triangle
export const WarningProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x}, ${y})`}>
    <path d="M26 0 L40 36 L12 36 Z" fill="#EF4444" stroke={ink} strokeWidth="5" />
  </g>
);

// Scale: black scale with lines
export const ScaleProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 30}, ${y - 16})`}>
    <rect x="0" y="0" width="60" height="16" fill={ink} />
    <line x1="8" y1="0" x2="8" y2="-16" stroke={ink} strokeWidth="4" />
    <line x1="10" y1="-16" x2="34" y2="-16" stroke={ink} strokeWidth="4" />
  </g>
);

// Briefcase: black case with amber latch
export const BriefcaseProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 24}, ${y - 18})`}>
    <rect x="0" y="0" width="46" height="32" fill={ink} stroke={ink} strokeWidth="4" />
    <rect x="12" y="8" width="22" height="5" fill="#FACC15" />
  </g>
);

// Crown: gold crown
export const CrownProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 20}, ${y - 18})`}>
    <path d="M0 18 L8 0 L16 8 L24 0 L32 18 Z" fill="#FACC15" stroke={ink} strokeWidth="4" />
  </g>
);

// ThroneOrChair: ornate seat (throne, office chair, or high-backed chair)
export const ThroneOrChairProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 40}, ${y - 20})`}>
    {/* Backrest */}
    <rect x="0" y="0" width="80" height="60" fill={ink} stroke={ink} strokeWidth="4" />
    {/* Seat */}
    <rect x="10" y="50" width="60" height="20" fill={skin} stroke={ink} strokeWidth="3" />
    {/* Legs */}
    <rect x="15" y="60" width="6" height="30" fill={ink} />
    <rect x="59" y="60" width="6" height="30" fill={ink} />
    {/* Armrests */}
    <rect x="0" y="40" width="15" height="12" fill={ink} />
    <rect x="65" y="40" width="15" height="12" fill={ink} />
    {/* Jewel accent */}
    <circle cx={40} cy={15} r="6" fill="#FACC15" stroke={ink} strokeWidth="2" />
  </g>
);

// TechConsole: futuristic control panel with glowing buttons
export const TechConsoleProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 50}, ${y - 15})`}>
    {/* Console base */}
    <rect x="0" y="0" width="100" height="30" fill="#0F172A" stroke={ink} strokeWidth="4" />
    <rect x="5" y="5" width="90" height="20" fill="#1E293B" />
    {/* Glowing buttons */}
    <circle cx="20" cy="15" r="5" fill="#22D3EE" opacity="0.9" />
    <circle cx="50" cy="15" r="5" fill="#10B981" opacity="0.9" />
    <circle cx="80" cy="15" r="5" fill="#EF4444" opacity="0.9" />
    {/* Screen strip */}
    <rect x="15" y="25" width="70" height="8" fill="#064E3B" />
  </g>
);

// FloatingScrollOrFile: parchment/digital scroll with seal or text lines
export const FloatingScrollOrFileProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 28}, ${y - 26})`}>
    {/* Scroll parchment */}
    <rect x="0" y="0" width="56" height="52" fill="#F5F5DC" stroke={ink} strokeWidth="4" />
    <path d={`M0 0 Q28 -8 56 0 L56 52 Q28 60 0 52 Z`} fill="#F5F5DC" stroke={ink} strokeWidth="4" />
    {/* Text lines */}
    <rect x="8" y="12" width="40" height="4" fill={ink} />
    <rect x="8" y="20" width="32" height="4" fill={ink} />
    <rect x="8" y="28" width="24" height="4" fill={ink} />
    {/* Wax seal */}
    <circle cx="46" cy="44" r="6" fill="#DC2626" stroke={ink} strokeWidth="2" />
  </g>
);

// EnergyPortal: swirling portal with inner glow
export const EnergyPortalProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => {
  const currentFrame = typeof window !== "undefined" ? 0 : 0; // pulse handled by parent or static
  return (
    <g transform={`translate(${x - 30}, ${y - 30})`}>
      {/* Outer ring */}
      <circle cx="30" cy="30" r="28" fill="none" stroke="#22D3EE" strokeWidth="6" opacity="0.6" />
      <circle cx="30" cy="30" r="20" fill="none" stroke="#38BDF8" strokeWidth="4" opacity="0.8" />
      {/* Inner core */}
      <circle cx="30" cy="30" r="10" fill="#FACC15" />
      <circle cx="30" cy="30" r="6" fill="#FFFFFF" />
      {/* Swirl lines */}
      <path d="M20 30 Q25 20 30 25 Q35 30 30 35" fill="none" stroke="#22D3EE" strokeWidth="2" opacity="0.4" />
      <path d="M40 30 Q35 40 30 35 Q25 30 30 25" fill="none" stroke="#38BDF8" strokeWidth="2" opacity="0.4" />
    </g>
  );
};

// SpotlightPodium: lectern with spotlight beam above
export const SpotlightPodiumProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 30}, ${y - 20})`}>
    {/* Podium base */}
    <rect x="0" y="30" width="60" height="20" fill={ink} />
    {/* Podium top */}
    <rect x="5" y="20" width="50" height="10" fill={skin} stroke={ink} strokeWidth="2" />
    {/* Microphone */}
    <rect x="27" y="10" width="6" height="12" fill={ink} />
    <circle cx={30} cy="10" r="4" fill={skin} stroke={ink} strokeWidth="2" />
    {/* Spotlight beam (cone) */}
    <path d="M25 0 Q30 -40 35 0 Z" fill="#FACC15" opacity="0.3" />
    <path d="M28 0 Q30 -20 32 0 Z" fill="#FACC15" opacity="0.6" />
  </g>
);

// GlowingArtifactOrOrb: mystical glowing orb with energy swirls
export const GlowingArtifactOrOrbProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 26}, ${y - 26})`}>
    {/* Outer energy ring */}
    <circle cx="26" cy="26" r="24" fill="none" stroke="#FBBF24" strokeWidth="4" opacity="0.6" />
    <circle cx="26" cy="26" r="18" fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0.8" />
    {/* Orb core */}
    <circle cx="26" cy="26" r="10" fill="#FACC15" />
    <circle cx="26" cy="26" r="6" fill="#FFFFFF" />
    {/* Energy particles */}
    <circle cx="14" cy="14" r="3" fill="#FBBF24" opacity="0.8" />
    <circle cx="38" cy="38" r="3" fill="#38BDF8" opacity="0.8" />
    <circle cx="14" cy="38" r="2" fill="#EF4444" opacity="0.6" />
  </g>
);

// HologramProjector: projector with holographic beam
export const HologramProjectorProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 30}, ${y - 26})`}>
    {/* Base */}
    <rect x="8" y="34" width="44" height="18" fill={ink} stroke={ink} strokeWidth="3" />
    {/* Projector body */}
    <rect x="4" y="14" width="52" height="20" fill="#1E293B" stroke={ink} strokeWidth="4" />
    {/* Lens */}
    <circle cx="30" cy="24" r="8" fill="#22D3EE" opacity="0.9" />
    {/* Hologram beam */}
    <path d="M30 14 Q30 -26 50 14 M30 14 Q30 -26 10 14" fill="none" stroke="#38BDF8" strokeWidth="2" opacity="0.5" />
    {/* Hologram cube */}
    <rect x="22" y="-10" width="16" height="16" fill="#22D3EE" opacity="0.4" stroke={ink} strokeWidth="2" />
  </g>
);

// PodiumMicrophone: standalone microphone on a podium stand
export const PodiumMicrophoneProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 28}, ${y - 26})`}>
    {/* Stand base */}
    <rect x="6" y="36" width="44" height="10" fill={ink} />
    {/* Stand pole */}
    <rect x="26" y="16" width="4" height="20" fill={ink} />
    {/* Mic head */}
    <rect x="22" y="6" width="12" height="12" fill={skin} stroke={ink} strokeWidth="3" />
    <circle cx="28" cy="10" r="4" fill={ink} />
    {/* Top band */}
    <rect x="20" y="4" width="16" height="4" fill={ink} />
  </g>
);

// TreasureOrMysteryCrate: wooden crate with gold trim and mystery glow
export const TreasureOrMysteryCrateProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 30}, ${y - 26})`}>
    {/* Crate body */}
    <rect x="0" y="0" width="60" height="52" fill="#8B5A2B" stroke={ink} strokeWidth="5" />
    {/* Crate planks */}
    <line x1="0" y1="26" x2="60" y2="26" stroke={ink} strokeWidth="3" />
    <line x1="30" y1="0" x2="30" y2="52" stroke={ink} strokeWidth="3" />
    {/* Gold trim */}
    <rect x="2" y="2" width="56" height="6" fill="#FACC15" stroke={ink} strokeWidth="2" />
    <rect x="2" y="44" width="56" height="6" fill="#FACC15" stroke={ink} strokeWidth="2" />
    <rect x="2" y="8" width="6" height="36" fill="#FACC15" stroke={ink} strokeWidth="2" />
    <rect x="52" y="8" width="6" height="36" fill="#FACC15" stroke={ink} strokeWidth="2" />
    {/* Mystery glow */}
    <circle cx="30" cy="26" r="10" fill="#FACC15" opacity="0.5" />
  </g>
);

// ContractDocument: legal document with seal and text lines
export const ContractDocumentProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 28}, ${y - 26})`}>
    {/* Paper */}
    <rect x="0" y="0" width="56" height="52" fill="#FFFFFF" stroke={ink} strokeWidth="4" />
    {/* Folded corner */}
    <path d="M56 0 L46 0 L56 10 Z" fill="#F5F5DC" stroke={ink} strokeWidth="3" />
    {/* Text lines */}
    <rect x="8" y="12" width="40" height="4" fill={ink} />
    <rect x="8" y="20" width="32" height="4" fill={ink} />
    <rect x="8" y="28" width="24" height="4" fill={ink} />
    <rect x="8" y="36" width="36" height="4" fill={ink} />
    <rect x="8" y="44" width="28" height="4" fill={ink} />
    {/* Wax seal */}
    <circle cx="44" cy="44" r="7" fill="#DC2626" stroke={ink} strokeWidth="3" />
    <circle cx="44" cy="44" r="3" fill="#FFFFFF" />
  </g>
);

// LaptopOrMonitor: laptop with screen and keyboard
export const LaptopOrMonitorProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 30}, ${y - 26})`}>
    {/* Base/keyboard */}
    <rect x="2" y="26" width="56" height="26" fill="#1E293B" stroke={ink} strokeWidth="4" />
    {/* Keys */}
    <rect x="8" y="32" width="6" height="4" fill="#0F172A" />
    <rect x="16" y="32" width="6" height="4" fill="#0F172A" />
    <rect x="24" y="32" width="6" height="4" fill="#0F172A" />
    <rect x="32" y="32" width="6" height="4" fill="#0F172A" />
    <rect x="40" y="32" width="6" height="4" fill="#0F172A" />
    <rect x="8" y="38" width="6" height="4" fill="#0F172A" />
    <rect x="16" y="38" width="6" height="4" fill="#0F172A" />
    <rect x="24" y="38" width="6" height="4" fill="#0F172A" />
    {/* Screen */}
    <rect x="4" y="2" width="52" height="24" fill="#0B0C10" stroke={ink} strokeWidth="4" />
    <rect x="8" y="6" width="44" height="16" fill="#38BDF8" opacity="0.9" />
    {/* Screen content line */}
    <rect x="12" y="12" width="8" height="3" fill="#1E293B" />
    <rect x="22" y="12" width="8" height="3" fill="#1E293B" />
  </g>
);

// SmartphoneScreen: smartphone with app icons
export const SmartphoneScreenProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 22}, ${y - 30})`}>
    {/* Phone body */}
    <rect x="0" y="0" width="44" height="60" fill="#0F172A" stroke={ink} strokeWidth="5" rx="6" />
    {/* Screen */}
    <rect x="4" y="4" width="36" height="52" fill="#1E293B" />
    {/* App icons */}
    <rect x="10" y="12" width="8" height="8" rx="2" fill="#38BDF8" />
    <rect x="26" y="12" width="8" height="8" rx="2" fill="#EF4444" />
    <rect x="10" y="24" width="8" height="8" rx="2" fill="#10B981" />
    <rect x="26" y="24" width="8" height="8" rx="2" fill="#FBBF24" />
    <rect x="10" y="36" width="8" height="8" rx="2" fill="#8B5CF6" />
    <rect x="26" y="36" width="8" height="8" rx="2" fill="#EC4899" />
    {/* Home button */}
    <circle cx="22" cy="56" r="4" fill="#1E293B" stroke={ink} strokeWidth="2" />
  </g>
);

// TelevisionSet: retro TV with screen and antenna
export const TelevisionSetProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 30}, ${y - 26})`}>
    {/* TV body */}
    <rect x="0" y="4" width="60" height="48" fill="#1E293B" stroke={ink} strokeWidth="5" />
    {/* Screen */}
    <rect x="8" y="12" width="44" height="32" fill="#0B0C10" />
    {/* Screen static */}
    <rect x="12" y="16" width="6" height="4" fill="#38BDF8" />
    <rect x="22" y="16" width="6" height="4" fill="#FBBF24" />
    <rect x="32" y="16" width="6" height="4" fill="#EF4444" />
    {/* Antenna base */}
    <rect x="28" y="0" width="4" height="4" fill={ink} />
    {/* Antenna rods */}
    <path d="M28 0 L20 -10" stroke={ink} strokeWidth="2" />
    <path d="M32 0 L40 -10" stroke={ink} strokeWidth="2" />
    {/* Stand */}
    <rect x="24" y="50" width="12" height="6" fill={ink} />
  </g>
);

// ClockOrStopwatch: analog clock or stopwatch face
export const ClockOrStopwatchProp = ({ x, y, skin = SKIN, ink = INK }: PropRenderProps) => (
  <g transform={`translate(${x - 26}, ${y - 26})`}>
    {/* Clock body */}
    <circle cx="26" cy="26" r="24" fill="#FFFFFF" stroke={ink} strokeWidth="5" />
    {/* Clock face ticks */}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
      const angle = (i * 30) * (Math.PI / 180);
      const x1 = 26 + Math.sin(angle) * 19;
      const y1 = 26 - Math.cos(angle) * 19;
      const x2 = 26 + Math.sin(angle) * 24;
      const y2 = 26 - Math.cos(angle) * 24;
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink} strokeWidth="2" />;
    })}
    {/* Hands */}
    <line x1="26" y1="26" x2="26" y2="10" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <line x1="26" y1="26" x2="36" y2="26" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    {/* Center pin */}
    <circle cx="26" cy="26" r="3" fill={ink} />
    {/* Stopwatch buttons */}
    <rect x="44" y="14" width="6" height="10" fill={ink} />
    <rect x="44" y="28" width="6" height="10" fill={ink} />
  </g>
);

// Prop registry: maps prop name to renderer
export const PROP_RENDERERS: Record<string, React.FC<PropRenderProps>> = {
  cash: CashProp,
  card: CardProp,
  house: HouseProp,
  magnifier: MagnifierProp,
  warning: WarningProp,
  scale: ScaleProp,
  briefcase: BriefcaseProp,
  crown: CrownProp,
  throne: ThroneOrChairProp,
  techConsole: TechConsoleProp,
  floatingScroll: FloatingScrollOrFileProp,
  energyPortal: EnergyPortalProp,
  spotlightPodium: SpotlightPodiumProp,
  glowingArtifact: GlowingArtifactOrOrbProp,
  hologramProjector: HologramProjectorProp,
  podiumMicrophone: PodiumMicrophoneProp,
  treasureCrate: TreasureOrMysteryCrateProp,
  contractDocument: ContractDocumentProp,
  laptop: LaptopOrMonitorProp,
  smartphone: SmartphoneScreenProp,
  television: TelevisionSetProp,
  clock: ClockOrStopwatchProp,
};

export type PropName = keyof typeof PROP_RENDERERS;
