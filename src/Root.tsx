import React from "react";
import { Composition, getInputProps } from "remotion";
import ShowcaseVideo from "./ShowcaseVideo";
import showcaseManifest from "../project/showcase_manifest.json";

export type Theme = {
  paperTint?: string;
  accentPrimary?: string;
  accentDanger?: string;
  accentHighlight?: string;
  bgProp?: "none" | "skyline" | "crowd" | "ticker" | "vault";
};

export type Scene = {
  id: string;
  sentence: string;
  audioFile: string;
  startFrame: number;
  durationInFrames: number;
  chartPeakFrame?: number;
  template: string;
  shot?: string;
  persona?: string;
  stickmanPose?: string;
  expression?: string;
  prop?: string;
  environment?: string;
  variant?: string;
  lighting?: string;
  sfx?: string;
  voice?: string;
  pattern_interrupt?: string;
  characters?: Array<{
    persona?: string;
    pose?: string;
    expression?: string;
    prop?: string;
    anchor?: "left" | "center" | "right" | "crowd";
    x?: number;
    y?: number;
    rigScale?: number;
    darkBg?: boolean;
  }>;
  [key: string]: any;
};

const Root = ({ theme: themeProp }: { theme?: Theme }) => {
  // Read render_mode / theme from CI input props (--props build/synced_manifest.json).
  // Falls back to draft mode + showcase theme when running outside a render.
  let renderMode: "draft" | "final" = "draft";
  let theme = themeProp;
  try {
    const input = getInputProps();
    if (input && typeof input === "object") {
      renderMode = (input.render_mode ?? input.renderMode ?? "draft") as "draft" | "final";
      theme = input.theme ?? themeProp;
    }
  } catch {
    // Input props unavailable (e.g. outside a render); fall back to defaults.
  }

  // The ShowcaseVideo composition renders project/showcase_manifest.json:
  // 10 scenes x 180 frames = 1800 frames = 60s at 30fps, 1920x1080.
  // Composition id is "MainVideo" so the CI `remotion render ... MainVideo` step resolves it.
  const totalFrames = 1800;

  return (
    <Composition
      id="MainVideo"
      component={ShowcaseVideo}
      width={1920}
      height={1080}
      durationInFrames={totalFrames}
      fps={30}
    />
  );
};

export default Root;
