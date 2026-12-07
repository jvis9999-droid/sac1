// templates/core/engine/CoreStickmanRig.tsx
// Core Channel Template System — Core Engine.
// Modular StickmanRig with swappable hair/outfits for business figures
// AND optional custom transparent PNG overlays for special characters.
// Wraps the canonical StickmanRig (src/templates/2_characters/StickmanRig) and
// adds a transparent PNG overlay slot for lore/special characters.
import React from "react";
import StickmanRig, { type StickmanRigProps } from "../../../src/templates/2_characters/StickmanRig";
import { type PngOverlayProps } from "./types";

export type CoreStickmanRigProps = StickmanRigProps & {
  /** Optional transparent PNG overlay (special/lore characters) — rendered atop the rig. */
  pngOverlay?: PngOverlayProps;
};

const CoreStickmanRig = (props: CoreStickmanRigProps) => {
  const { pngOverlay, ...rigProps } = props;

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <StickmanRig {...rigProps} />
      {pngOverlay && (
        <img
          src={pngOverlay.src}
          alt=""
          style={{
            position: "absolute",
            left: pngOverlay.x,
            top: pngOverlay.y,
            width: pngOverlay.width,
            height: pngOverlay.height,
            opacity: pngOverlay.opacity ?? 1,
            transform: pngOverlay.rotate ? `rotate(${pngOverlay.rotate}deg)` : undefined,
            pointerEvents: "none",
            userSelect: "none",
          }}
        />
      )}
    </div>
  );
};

export default CoreStickmanRig;
