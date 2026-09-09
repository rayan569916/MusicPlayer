import type { MediaItem } from "@/types/media";

export interface MediaEngineState {
  status:
    | "idle"
    | "loading"
    | "playing"
    | "paused"
    | "buffering"
    | "ended"
    | "error";

  position: number;

  duration: number;

  bufferedPosition: number;

  error: string | null;
}

export interface MediaEngineEvents {
  onStateChange?: (
    state: MediaEngineState,
  ) => void;

  onEnded?: () => void;

  onError?: (
    error: Error,
  ) => void;
}

export interface MediaEngine {
  load(
    item: MediaItem,
  ): Promise<void>;

  play(): Promise<void>;

  pause(): Promise<void>;

  stop(): Promise<void>;

  seek(
    position: number,
  ): Promise<void>;

  setVolume(
    volume: number,
  ): Promise<void>;

  setPlaybackRate(
    rate: number,
  ): Promise<void>;

  setEvents(
    events: MediaEngineEvents,
  ): void;

  getState(): MediaEngineState;

  release(): Promise<void>;
}