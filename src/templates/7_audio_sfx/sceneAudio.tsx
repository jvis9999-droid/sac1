// 7_audio_sfx — Audio triggers and SFX map.
// Maps scene.sfx strings to audio files and provides a configurable <SceneAudio> wrapper.
import React from "react";
import { Audio } from "remotion";

const INK = "#18181B";

// SFX sound effect mapping: scene.sfx key -> audio file path
export const SFX_MAP: Record<string, string> = {
  pop: "public/assets/sfx-pop.mp3",
  whoosh: "public/assets/sfx-whoosh.mp3",
  ding: "public/assets/sfx-ding.mp3",
  pen_draw: "public/assets/sfx-pen-draw.mp3",
  thud: "public/assets/sfx-thud.mp3",
} as const;

export type SFXName = keyof typeof SFX_MAP;

// SceneAudio wrapper: plays the scene's main audio file with optional SFX layer
export type SceneAudioProps = {
  audioFile: string;
  sfx?: SFXName;
  sfxDelayFrames?: number;
  volume?: number;
};

export const SceneAudio = ({
  audioFile,
  sfx,
  sfxDelayFrames = 0,
  volume = 1,
}: SceneAudioProps) => (
  <>
    <Audio src={audioFile} volume={volume} />
    {sfx && sfxDelayFrames === 0 && <Audio src={SFX_MAP[sfx]} volume={volume} />}
  </>
);
