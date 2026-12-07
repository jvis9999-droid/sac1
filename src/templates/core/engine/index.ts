// templates/core/engine — Core Channel Template System (Core Engine)
// Barrel export: camera transitions, safe-margin badges, typewriter subtitles,
// StickmanRig with skin slots + custom transparent PNG overlays.
export { useCameraTransition, useCrashZoom, useWhipPan, useScreenShake } from "./CoreStage";
export { SafePriceTagBadge, SafeRubberStamp, CoreTypewriter } from "./CoreStage";
export { default as CoreStickmanRig } from "./CoreStickmanRig";
export type { StickmanSkinSlot, PngOverlayProps, SafeZone, DEFAULT_SAFE_ZONE } from "./types";
