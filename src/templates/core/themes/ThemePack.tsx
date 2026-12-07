// templates/core/themes/ThemePack.tsx
// Core Channel Template System — Theme Packs.
// Background depth layers (radial vignettes, faint technical grids, floor shadows,
// soft spotlights) + environmental storytelling props (desks, wall monitors/charts,
// city/map silhouettes). Composes with the Core Engine; never offsets the viewport.
// All background content starts at x = 0 (no beige strip / left-edge shift).
import React from "react";
import { useCurrentFrame } from "remotion";

const INK = "#18181B";
const CREAM = "#FAF7F0";

export type ThemeDepthProps = {
  /** Background base tint (paper tint). */
  paperTint?: string;
  /** Dot-grid overlay opacity (0-1). */
  dotGridOpacity?: number;
  /** Radial vignette strength (0-1). */
  vignetteStrength?: number;
  /** Show faint technical grid lines. */
  technicalGrid?: boolean;
  /** Show floor shadow beneath content. */
  floorShadow?: boolean;
  /** Show soft spotlight (desk_wide style). */
  softSpotlight?: boolean;
  /** Environmental prop: none | desk | wall_monitors | city_silhouette | map_silhouette | vault */
  envProp?: "none" | "desk" | "wall_monitors" | "city_silhouette" | "map_silhouette" | "vault";
  /** Which layer to render: "base" (paper tint + shadows/spotlight), "overlay" (dot-grid + vignette on top), or "full" (everything). */
  layer?: "base" | "overlay" | "full";
};

const dotGrid = (opacity: number) => (
  <svg
    width="1920"
    height="1080"
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      zIndex: 1,
      display: "block",
    }}
  >
    <defs>
      <pattern id="coreDotGrid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
        <circle cx="16" cy="16" r="1" fill={INK} opacity={opacity} />
      </pattern>
    </defs>
    <rect width="1920" height="1080" fill="url(#coreDotGrid)" />
  </svg>
);

const radialVignette = (strength: number) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(circle, rgba(0,0,0,0) 50%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
      zIndex: 3,
    }}
  />
);

const renderTechnicalGrid = () => (
  <svg
    width="1920"
    height="1080"
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      zIndex: 2,
      display: "block",
      opacity: 0.06,
    }}
  >
    <defs>
      <pattern id="coreTechGrid" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
        <path d="M160 0 L0 0 0 160" fill="none" stroke={INK} strokeWidth="1" />
      </pattern>
    </defs>
    <rect width="1920" height="1080" fill="url(#coreTechGrid)" />
  </svg>
);

const renderFloorShadow = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 860,
      width: 1920,
      height: 220,
      background: "linear-gradient(to bottom, rgba(0,0,0,0.10) 0%, transparent 100%)",
      pointerEvents: "none",
      zIndex: 4,
    }}
  />
);

const renderSoftSpotlight = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.35) 100%)",
      pointerEvents: "none",
      zIndex: 5,
    }}
  />
);

// Environmental storytelling props (all drawn from x = 0, full canvas width).
const envPropDesk = () => (
  <svg width="1920" height="160" style={{ position: "absolute", left: 0, top: 920, display: "block", zIndex: 6 }}>
    <rect x="0" y="0" width="1920" height="160" fill="#A67C52" stroke={INK} strokeWidth="6" />
    <rect x="0" y="0" width="1920" height="10" fill={INK} />
    {/* Desk surface detail */}
    <rect x="400" y="20" width="300" height="6" fill={INK} opacity="0.5" />
    <rect x="1200" y="20" width="280" height="6" fill={INK} opacity="0.5" />
  </svg>
);

const envPropWallMonitors = () => (
  <g>
    {/* Left wall monitor */}
    <rect x="120" y="140" width="340" height="220" fill="#0B0C10" stroke={INK} strokeWidth="5" />
    <rect x="150" y="170" width="280" height="160" fill="#1E293B" />
    <rect x="180" y="200" width="60" height="40" fill="#22D3EE" opacity="0.9" />
    <rect x="260" y="200" width="60" height="40" fill="#EF4444" opacity="0.9" />
    {/* Right wall monitor */}
    <rect x="1460" y="140" width="340" height="220" fill="#0B0C10" stroke={INK} strokeWidth="5" />
    <rect x="1490" y="170" width="280" height="160" fill="#1E293B" />
    <rect x="1520" y="200" width="60" height="40" fill="#10B981" opacity="0.9" />
    <rect x="1600" y="200" width="60" height="40" fill="#38BDF8" opacity="0.9" />
  </g>
);

const envPropCitySilhouette = () => (
  <svg width="1920" height="260" style={{ position: "absolute", left: 0, top: 0, display: "block", zIndex: 6 }}>
    <path
      d="M0 260 L180 150 L240 200 L300 110 L420 180 L520 100 L620 150 L720 90 L840 140 L940 100 L1060 160 L1160 110 L1280 180 L1380 120 L1500 170 L1620 100 L1740 150 L1860 110 L1920 260 Z"
      fill={INK}
      opacity="0.25"
    />
  </svg>
);

const envPropMapSilhouette = () => (
  <svg width="1920" height="300" style={{ position: "absolute", left: 0, top: 780, display: "block", zIndex: 6 }}>
    <path
      d="M200 300 Q400 200 600 300 Q800 250 1000 350 Q1200 400 1400 450 Q1600 500 1700 600 Q1650 700 1400 700 Q1100 750 800 700 Q500 720 300 650 Q150 550 200 300 Z"
      fill={INK}
      opacity="0.2"
    />
    <line x1="0" y1="150" x2="1920" y2="150" stroke={INK} strokeWidth="1" opacity="0.15" />
    <line x1="480" y1="0" x2="480" y2="300" stroke={INK} strokeWidth="1" opacity="0.15" />
    <line x1="960" y1="0" x2="960" y2="300" stroke={INK} strokeWidth="1" opacity="0.15" />
  </svg>
);

const envPropVault = () => (
  <g>
    <rect x="560" y="200" width="800" height="620" fill="#6B7280" stroke={INK} strokeWidth="6" />
    <rect x="590" y="230" width="740" height="560" fill="#4B5563" stroke={INK} strokeWidth="4" />
    <circle cx="960" cy="510" r="45" fill="#9CA3AF" stroke={INK} strokeWidth="5" />
    <circle cx="960" cy="510" r="18" fill="#6B7280" stroke={INK} strokeWidth="3" />
  </g>
);

export const ThemeDepth = (props: ThemeDepthProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const {
    paperTint = CREAM,
    dotGridOpacity = 0.12,
    vignetteStrength = 0.3,
    technicalGrid = false,
    floorShadow = false,
    softSpotlight = false,
    envProp = "none",
    layer = "full",
  } = props;

  const isBase = layer === "base" || layer === "full";
  const isOverlay = layer === "overlay" || layer === "full";

  const envLayer = () => {
    switch (envProp) {
      case "desk": return envPropDesk();
      case "wall_monitors": return envPropWallMonitors();
      case "city_silhouette": return envPropCitySilhouette();
      case "map_silhouette": return envPropMapSilhouette();
      case "vault": return envPropVault();
      default: return null;
    }
  };

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0 }}>
      {/* Base paper tint + shadows/spotlight — full canvas starting at x = 0 */}
      {isBase && (
        <>
          <div style={{ position: "absolute", inset: 0, background: paperTint, zIndex: 0 }} />
          {softSpotlight && renderSoftSpotlight()}
          {floorShadow && renderFloorShadow()}
        </>
      )}
      {/* Environment art (desk, wall monitors, city/map silhouette, vault) */}
      {isBase && envLayer() && (
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
          {envLayer()}
        </svg>
      )}
      {/* Top depth overlay: dot-grid + radial vignette visible over everything */}
      {isOverlay && (
        <>
          {dotGrid(dotGridOpacity)}
          {technicalGrid && renderTechnicalGrid()}
          {radialVignette(vignetteStrength)}
        </>
      )}
    </div>
  );
};

export default ThemeDepth;
