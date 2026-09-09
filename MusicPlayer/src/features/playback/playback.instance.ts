import {
  PlaybackService,
} from "@/features/playback/playback.service";

import {
  MediaEngineManager,
} from "@/services/media/media-engine-manager";

const engineManager =
  new MediaEngineManager();

export const playbackService =
  new PlaybackService(
    engineManager,
  );