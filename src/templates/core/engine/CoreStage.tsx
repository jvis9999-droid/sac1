// templates/core/engine/CoreStage.tsx
// Core Channel Template System — Core Engine.
// Provides: camera transitions, safe-margin badges, typewriter subtitles.
// Designed to be composed with Theme Packs (background depth + environmental props).
// Never renders viewport-offset content: background always starts at x = 0,
// and all top-left badges carry >= 32px safe padding with zero clipping.
import React from "react";
import { useCurrentFrame } from "remotion";
import {
  cameraDriftStyle,
  sceneTransitionStyle,
  crashZoom,
  whipPan,
  screenShake,
} from "../../../templates/6_cameras_motion";
import { BlackoutTypewriter } from "../../../templates/5_infographics_text";
import {
  PriceTagBadge,
  RubberStamp,
  UniversalIconBadge,
} from "../../../templates/4_icons_badges";
import { DEFAULT_SAFE_ZONE, type SafeZone } from "./types";

const INK = "#18181B";
const ELECTRIC_PINK = "#FF2E93";

// ---- Camera transition (slide + scale punch) ----
export const useCameraTransition = ({
  t,
  durationInFrames,
  transitionFrames = 8,
  slideDistance = 1920,
}: {
  t: number;
  durationInFrames: number;
  transitionFrames?: number;
  slideDistance?: number;
}) => {
  const { slideX, scalePunch, isEntering, isExiting } = sceneTransitionStyle({
    t,
    durationInFrames,
    transitionFrames,
    slideDistance,
  });
  const cameraStyle = cameraDriftStyle({ sceneProgress: Math.min(1, Math.max(0, t / durationInFrames)) });
  return { slideX, scalePunch, isEntering, isExiting, cameraStyle };
};

// ---- Crash zoom transform ----
export const useCrashZoom = ({
  t,
  durationInFrames,
  startFrame = 6,
  zoomStart = 1.0,
  zoomEnd = 2.2,
  durationFrames = 14,
}: {
  t: number;
  durationInFrames: number;
  startFrame?: number;
  zoomStart?: number;
  zoomEnd?: number;
  durationFrames?: number;
}) => {
  return crashZoom({ t, durationInFrames, startFrame, zoomStart, zoomEnd, durationFrames });
};

// ---- Whip pan transform ----
export const useWhipPan = ({
  t,
  durationInFrames,
  startFrame = 0,
  distance = 1920,
  durationFrames = 10,
}: {
  t: number;
  durationInFrames: number;
  startFrame?: number;
  distance?: number;
  durationFrames?: number;
}) => {
  return whipPan({ t, durationInFrames, startFrame, distance, durationFrames });
};

// ---- Screen shake transform ----
export const useScreenShake = ({
  t,
  startFrame = 0,
  durationFrames = 30,
  intensity = 14,
  type = "directional",
}: {
  t: number;
  startFrame?: number;
  durationFrames?: number;
  intensity?: number;
  type?: "directional" | "rotational";
}) => {
  return screenShake({ t, startFrame, durationFrames, intensity, type });
};

// ---- Safe-margin badge wrapper (PriceTagBadge) ----
// Renders at safe-zone top-left (default 32px+) so nothing clips at viewport edge.
export const SafePriceTagBadge = ({
  text,
  color = ELECTRIC_PINK,
  textColor = "#FFFFFF",
  rotate = -4,
  size = 340,
  safeZone = DEFAULT_SAFE_ZONE,
}: {
  text: string;
  color?: string;
  textColor?: string;
  rotate?: number;
  size?: number;
  safeZone?: SafeZone;
}) => {
  // Auto-scale font so long strings (e.g. "SUBSCRIBE FOR PART 2") stay inside
  // the badge width instead of clipping the right edge. Badge inner width is
  // ~85% of `size`; estimate char width as ~0.55px per fontSize unit.
  const innerWidth = size * 0.82;
  const estCharWidth = size * 0.13;
  const fitScale = Math.min(1, innerWidth / Math.max(1, text.length * estCharWidth));
  const fontSize = size * 0.22 * fitScale;

  return (
    <PriceTagBadge
      left={safeZone.left}
      top={safeZone.top}
      text={text}
      color={color}
      textColor={textColor}
      rotate={rotate}
      size={size}
      fontSize={fontSize}
    />
  );
};

// ---- Safe-margin rubber stamp ----
export const SafeRubberStamp = ({
  text,
  color = "#EF4444",
  textColor = "#FFFFFF",
  rotate = -6,
  size = 300,
  safeZone = DEFAULT_SAFE_ZONE,
}: {
  text: string;
  color?: string;
  textColor?: string;
  rotate?: number;
  size?: number;
  safeZone?: SafeZone;
}) => (
  <RubberStamp
    left={safeZone.left}
    top={safeZone.top}
    text={text}
    color={color}
    textColor={textColor}
    rotate={rotate}
    size={size}
  />
);

// ---- Typewriter subtitle (Electric Pink headline with ink outline) ----
export const CoreTypewriter = ({
  x = 120,
  y = 720,
  text,
  fontSize = 56,
  textColor = ELECTRIC_PINK,
  highlightColor = "transparent",
  width = 1680,
  lineHeight = 64,
}: {
  x?: number;
  y?: number;
  text: string;
  fontSize?: number;
  textColor?: string;
  highlightColor?: string;
  width?: number;
  lineHeight?: number;
}) => (
  <BlackoutTypewriter
    x={x}
    y={y}
    text={text}
    fontSize={fontSize}
    textColor={textColor}
    highlightColor={highlightColor}
    redactionColor="transparent"
    width={width}
    lineHeight={lineHeight}
  />
);
