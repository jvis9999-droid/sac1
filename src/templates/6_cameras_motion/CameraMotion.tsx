// 6_cameras_motion — Camera drift and scene transition helpers.
// Configurable via props so every video can have unique motion style.
import React from "react";

// Camera drift: smooth scale 1.0 -> 1.05 + subtle pan over the scene
export type CameraDriftProps = {
  sceneProgress: number; // 0 to 1
  zoomMin?: number;
  zoomMax?: number;
  panXMax?: number;
  panYMax?: number;
};

export const cameraDriftStyle = ({
  sceneProgress,
  zoomMin = 1.0,
  zoomMax = 1.05,
  panXMax = 12,
  panYMax = 6,
}: CameraDriftProps): {
  transform: string;
  zoom: number;
  panX: number;
  panY: number;
} => {
  const zoom = zoomMin + (zoomMax - zoomMin) * sceneProgress;
  const panX = Math.sin(sceneProgress * Math.PI) * panXMax;
  const panY = Math.cos(sceneProgress * Math.PI) * panYMax;
  return {
    transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
    zoom,
    panX,
    panY,
  };
};

// Scene transition: 8-frame slide-in on entry, slide-out on exit with scale punch
export type SceneTransitionProps = {
  t: number; // current frame relative to sequence start
  durationInFrames: number;
  transitionFrames?: number;
  slideDistance?: number;
};

export const sceneTransitionStyle = ({
  t,
  durationInFrames,
  transitionFrames = 8,
  slideDistance = 1920,
}: SceneTransitionProps): {
  slideX: number;
  scalePunch: number;
  isEntering: boolean;
  isExiting: boolean;
} => {
  const isEntering = t < transitionFrames;
  const isExiting = t > durationInFrames - transitionFrames;

  let slideX = 0;
  let scalePunch = 1.0;

  if (isEntering) {
    const enterProgress = t / transitionFrames;
    slideX = slideDistance * (1 - enterProgress);
    scalePunch = 0.96 + 0.04 * enterProgress;
  } else if (isExiting) {
    const exitProgress = (t - (durationInFrames - transitionFrames)) / transitionFrames;
    slideX = -slideDistance * exitProgress;
    scalePunch = 1.0 - 0.04 * exitProgress;
  }

  return { slideX, scalePunch, isEntering, isExiting };
};

// ---- CrashZoom: rapid punch-in on character face ----
export type CrashZoomProps = {
  t: number;
  durationInFrames: number;
  startFrame?: number; // frame when crash zoom starts
  zoomStart?: number;
  zoomEnd?: number;
  durationFrames?: number; // how long the zoom lasts
};

export const crashZoom = ({
  t,
  durationInFrames,
  startFrame = 0,
  zoomStart = 1.0,
  zoomEnd = 2.5,
  durationFrames = 20,
}: CrashZoomProps): { transform: string; zoom: number } => {
  const elapsed = Math.max(0, t - startFrame);
  const progress = Math.min(1, elapsed / durationFrames);
  // Ease-out: fast start, decelerate
  const easeProgress = 1 - Math.pow(1 - progress, 3);
  const zoom = zoomStart + (zoomEnd - zoomStart) * easeProgress;
  return {
    transform: `scale(${zoom})`,
    zoom,
  };
};

// ---- WhipPan: fast horizontal camera whip between scenes ----
export type WhipPanProps = {
  t: number;
  durationInFrames: number;
  startFrame?: number;
  distance?: number; // pixels to whip
  durationFrames?: number;
};

export const whipPan = ({
  t,
  durationInFrames,
  startFrame = 0,
  distance = 1920,
  durationFrames = 10,
}: WhipPanProps): { transform: string } => {
  const elapsed = Math.max(0, t - startFrame);
  if (elapsed > durationFrames) return { transform: "translate(0, 0)" };
  const progress = elapsed / durationFrames;
  // Ease-in-out: fast whip then settle
  const easeProgress = 0.5 * (1 - Math.cos(progress * Math.PI));
  const x = distance * (1 - easeProgress); // starts off-screen, settles to 0
  return { transform: `translate(${x}px, 0)` };
};

// ---- SplitScreenVS: 2-panel or 3-panel character face-off ----
export type SplitScreenVSProps = {
  panelCount?: 2 | 3;
  width?: number;
  height?: number;
  gap?: number;
  activePanel?: number; // which panel gets highlight border
};

export const splitScreenVS = ({
  panelCount = 2,
  width = 1920,
  height = 1080,
  gap = 12,
  activePanel = 0,
}: SplitScreenVSProps): {
  transform: string;
  panelStyles: React.CSSProperties[];
} => {
  const panelWidth = (width - gap * (panelCount - 1)) / panelCount;
  const panelStyles: React.CSSProperties[] = [];

  for (let i = 0; i < panelCount; i++) {
    const isActive = i === activePanel;
    panelStyles.push({
      position: "absolute" as const,
      left: i * (panelWidth + gap),
      top: 0,
      width: panelWidth,
      height,
      border: isActive ? `8px solid #FACC15` : `4px solid #18181B`,
      borderRadius: 12,
      overflow: "hidden",
      boxShadow: isActive ? "0 0 40px #FACC15" : "none",
      zIndex: isActive ? 10 : 5,
      background: "#0F172A",
    });
  }

  return {
    transform: `translate(0, 0)`,
    panelStyles,
  };
};

// ---- ScreenShake: impact shake (directional or rotational) ----
export type ScreenShakeProps = {
  t: number;
  startFrame?: number;
  durationFrames?: number;
  intensity?: number; // pixels
  type?: "directional" | "rotational";
};

export const screenShake = ({
  t,
  startFrame = 0,
  durationFrames = 30,
  intensity = 12,
  type = "directional",
}: ScreenShakeProps): { transform: string } => {
  const elapsed = Math.max(0, t - startFrame);
  if (elapsed > durationFrames) return { transform: "translate(0, 0)" };

  const progress = elapsed / durationFrames;
  // Decay over time
  const decay = 1 - progress;
  const shakeX = Math.sin(t / 4) * intensity * decay;
  const shakeY = Math.cos(t / 5) * intensity * decay;

  if (type === "rotational") {
    const rotate = Math.sin(t / 3) * 3 * decay; // degrees
    return { transform: `translate(${shakeX}px, ${shakeY}px) rotate(${rotate}deg)` };
  }

  return { transform: `translate(${shakeX}px, ${shakeY}px)` };
};
