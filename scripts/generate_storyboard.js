const { execSync } = require("child_process");
const { createCanvas, loadImage } = require("canvas");
const fs = require("fs");
const path = require("path");

const COMPOSITION_ID = "MainVideo";
const ENTRY_POINT = path.resolve(__dirname, "../src/index.tsx");
const OUTPUT_DIR = path.resolve(__dirname, "../out");
const STORYBOARD_PATH = path.resolve(OUTPUT_DIR, "storyboard.jpg");

const SCALE = 0.35;
const FRAME_WIDTH = Math.round(1920 * SCALE);
const FRAME_HEIGHT = Math.round(1080 * SCALE);
const GRID_COLS = 6;
const GRID_ROWS = 3;
const CANVAS_WIDTH = FRAME_WIDTH * GRID_COLS;
const CANVAS_HEIGHT = FRAME_HEIGHT * GRID_ROWS;

const SCENES = [
  { id: "scene-1", startFrame: 0, durationInFrames: 210 },
  { id: "scene-2", startFrame: 210, durationInFrames: 120 },
  { id: "scene-3", startFrame: 330, durationInFrames: 240 },
  { id: "scene-4", startFrame: 570, durationInFrames: 150 },
  { id: "scene-5", startFrame: 720, durationInFrames: 270 },
  { id: "scene-6", startFrame: 990, durationInFrames: 270 },
  { id: "scene-7", startFrame: 1260, durationInFrames: 270 },
  { id: "scene-8", startFrame: 1530, durationInFrames: 210 },
  { id: "scene-9", startFrame: 1740, durationInFrames: 300 },
  { id: "scene-10", startFrame: 2040, durationInFrames: 300 },
  { id: "scene-11", startFrame: 2340, durationInFrames: 240 },
  { id: "scene-12", startFrame: 2580, durationInFrames: 180 },
  { id: "scene-13", startFrame: 2760, durationInFrames: 330 },
  { id: "scene-14", startFrame: 3090, durationInFrames: 360 },
  { id: "scene-15", startFrame: 3450, durationInFrames: 330 },
  { id: "scene-16", startFrame: 3780, durationInFrames: 300 },
  { id: "scene-17", startFrame: 4080, durationInFrames: 210 },
  { id: "scene-18", startFrame: 4290, durationInFrames: 210 },
];

function renderFrame(scene, frame) {
  const outputPath = path.resolve(OUTPUT_DIR, `storyboard_${scene.id}.png`);
  const cmd = [
    "npx remotion still",
    `"${ENTRY_POINT}"`,
    COMPOSITION_ID,
    `"${outputPath}"`,
    `--frame=${frame}`,
    `--scale=${SCALE}`,
    `--image-format=png`,
    `--log=warn`,
    `--overwrite`,
  ].join(" ");
  execSync(cmd, { stdio: "inherit", cwd: path.resolve(__dirname, "..") });
  return outputPath;
}

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log("Rendering 18 storyboard frames...");
  const framePaths = [];

  for (let i = 0; i < SCENES.length; i++) {
    const scene = SCENES[i];
    const midpointFrame = scene.startFrame + Math.floor(scene.durationInFrames / 2);
    console.log(`  [${i + 1}/18] ${scene.id} @ frame ${midpointFrame}`);
    const framePath = renderFrame(scene, midpointFrame);
    framePaths.push(framePath);
  }

  console.log("Stitching contact sheet...");
  const canvas = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
  const ctx = canvas.getContext("2d");

  // White background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  for (let i = 0; i < framePaths.length; i++) {
    const img = await loadImage(framePaths[i]);
    const col = i % GRID_COLS;
    const row = Math.floor(i / GRID_COLS);
    const x = col * FRAME_WIDTH;
    const y = row * FRAME_HEIGHT;
    ctx.drawImage(img, x, y, FRAME_WIDTH, FRAME_HEIGHT);

    // Scene number label
    ctx.fillStyle = "#18181B";
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText(`${i + 1}`, x + 10, y + 30);
  }

  const buffer = canvas.toBuffer("image/jpeg", { quality: 0.9 });
  fs.writeFileSync(STORYBOARD_PATH, buffer);
  console.log(`Storyboard saved to ${STORYBOARD_PATH}`);

  // Cleanup temp frames
  for (const fp of framePaths) {
    fs.unlinkSync(fp);
  }
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});