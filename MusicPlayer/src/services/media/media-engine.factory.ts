import type {
  MediaItem,
} from "@/types/media";

import type {
  MediaEngine,
} from "@/services/media/media-engine";

import {
  AudioEngine,
} from "@/services/media/audio-engine";

import {
  VideoEngine,
} from "@/services/media/video-engine";

export function createMediaEngine(
  item: MediaItem,
): MediaEngine {
  switch (item.type) {
    case "audio":
      return new AudioEngine();

    case "video":
      return new VideoEngine();

    default:
      throw new Error(
        `Unsupported media type: ${item.type}`,
      );
  }
}