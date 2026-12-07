// templates/core/engine — Core Channel Template System (Core Engine)
// Shared types for camera transitions, safe-margin badges, typewriter subtitles,
// and the modular StickmanRig with skin slots + custom transparent PNG overlays.

export type SafeZone = {
  left: number;
  top: number;
  right?: number;
  bottom?: number;
};

// Default safe margins so badges/overlays never clip at the viewport edge.
export const DEFAULT_SAFE_ZONE: SafeZone = {
  left: 32,
  top: 32,
  right: 32,
  bottom: 32,
};

// Camera transition style (slide + scale punch) for scene entry/exit.
export type CameraTransitionProps = {
  t: number; // current frame relative to sequence start
  durationInFrames: number;
  transitionFrames?: number;
  slideDistance?: number;
};

// Typewriter subtitle config.
export type TypewriterSubtitleProps = {
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  textColor?: string;
  highlightColor?: string;
  width?: number;
  lineHeight?: number;
};

// StickmanRig skin slot for swappable business figures.
export type StickmanSkinSlot = {
  headGear?: React.ReactNode;      // SVG overlay on head (helmet, hood, crown, etc.)
  torsoOverlay?: React.ReactNode;  // SVG overlay on torso (armor, robe, badge, etc.)
  handAura?: {
    color?: string;
    glowSize?: number;
    pulse?: boolean;
  };
};

// Custom transparent PNG overlay for special characters (e.g. lore figures).
export type PngOverlayProps = {
  src: string; // public/staticFile path to a transparent PNG
  x: number;
  y: number;
  width?: number;
  height?: number;
  opacity?: number;
  rotate?: number;
};
