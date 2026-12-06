import React from "react";
import { Composition, getInputProps } from "remotion";
import MainVideo from "./MainVideo";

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

type Manifest = {
  totalFrames?: number;
  fps?: number;
  render_mode?: "draft" | "final";
  theme?: Theme;
  [key: string]: any;
};

// Read project/manifest.json at runtime so the composition duration/fps always
// match the authoritative manifest (zero blank frames, no hardcoded 1800).
// `project/manifest.json` is gitignored and restored in CI from manifest_gz_b64,
// so it exists at render time. Falls back to hardcoded defaults for local dev.
let manifestTotalFrames = 1800;
let manifestFps = 30;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const manifest = require("../project/manifest.json") as Manifest;
  if (manifest && typeof manifest.totalFrames === "number") manifestTotalFrames = manifest.totalFrames;
  if (manifest && typeof manifest.fps === "number") manifestFps = manifest.fps;
} catch {
  // manifest.json unavailable (e.g. local dev without a restored manifest);
  // keep the 1800-frame / 30fps fallback so bundle/still still work.
}

const Root = ({ theme: themeProp }: { theme?: Theme }) => {
  // Read render_mode / theme from CI input props (--props build/synced_manifest.json).
  // Falls back to manifest values, then to draft + showcase theme.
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

  return (
    <Composition
      id="MainVideo"
      component={MainVideo}
      width={1920}
      height={1080}
      durationInFrames={manifestTotalFrames}
      fps={manifestFps}
    />
  );
};

export default Root;
