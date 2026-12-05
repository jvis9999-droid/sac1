import React from "react";
import { useCurrentFrame } from "remotion";
import { QRCodeCanvas } from "qrcode.react";
import { StickmanRig } from "./templates/2_characters";
import { QRCard } from "./templates/4_icons_badges";

const DARK = "#0F172A";
const GRID = "#1E293B";

type Props = {
  scene: {
    id: string;
    template: string;
    sentence?: string;
    [key: string]: unknown;
  };
  renderMode: "draft" | "final";
};

const QRCodeOverlay = ({ scene, renderMode }: Props) => {
  const currentFrame = useCurrentFrame();
  // Remotion: useCurrentFrame() inside a <Sequence> is already relative to
  // sequence start (scene.startFrame). Do not subtract sceneStart again.
  const t = currentFrame;
  const isMidroll = scene.template === "qr_midroll";
  const isEndcard = scene.template === "qr_endcard";
  const showProgress = Math.min(1, Math.max(0, t / 24)); // fade in over 24 frames

  const headline = isMidroll ? "Get the free 1-page checklist" : "Thanks for watching";
  const cta = "SCAN FOR FREE CHECKLIST";

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        background: DARK,
        overflow: "hidden",
        opacity: showProgress,
      }}
    >
      {/* Subtle grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(${GRID} 0.6px, transparent 0.6px), radial-gradient(${GRID} 0.6px, transparent 0.6px)`,
          backgroundSize: "32px 32px",
          backgroundPosition: "0 0, 16px 16px",
          opacity: 0.15,
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      {/* Radial spotlight */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle, rgba(16,185,129,0.12) 0%, rgba(0,0,0,0) 55%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      {/* Content: character left, QR card right */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: 1920,
          height: 1080,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 60,
        }}
      >
        {/* Character on the left, feet on floor, gesturing toward QR card */}
        <div
          style={{
            position: "absolute",
            left: 220,
            top: 470,
            transformOrigin: "bottom center",
            zIndex: 5,
          }}
        >
          <StickmanRig
            persona="default"
            pose="pointing"
            expression="hopeful"
            prop="briefcase"
            frame={currentFrame}
            sceneStart={0}
            chartPeakFrame={0}
            x={0}
            y={0}
            rigScale={1}
            darkBg={true}
          />
        </div>
        {/* Thick-bordered white QR card on the right (from templates/4_icons_badges) */}
        <QRCard
          headline={headline}
          cta={cta}
          cardLeft={960}
          cardTop={240}
        >
          <QRCodeCanvas value="https://gumroad.com/stickman-animate-cloud" size={260} />
        </QRCard>
      </div>
    </div>
  );
};

export default QRCodeOverlay;
