import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioStatus,
} from "expo-audio";

import type { MediaItem } from "@/types/media";
import type {
  MediaEngine,
  MediaEngineEvents,
  MediaEngineState,
} from "@/services/media/media-engine";

export class AudioEngine implements MediaEngine {
  private player: AudioPlayer | null = null;

  private currentItem: MediaItem | null = null;

  private state: MediaEngineState = {
    status: "idle",
    position: 0,
    duration: 0,
    bufferedPosition: 0,
    error: null,
  };

  private events: MediaEngineEvents = {};

  private volume = 1;

  private playbackRate = 1;

  private statusSubscription:
    | { remove: () => void }
    | null = null;

  // ============================================================
  // INITIALIZATION
  // ============================================================

  private async ensurePlayer(): Promise<AudioPlayer> {
    if (this.player) {
      return this.player;
    }

    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "duckOthers",
    });

    this.player = createAudioPlayer(null);

    this.statusSubscription =
      this.player.addListener(
        "playbackStatusUpdate",
        (status) => {
          this.handleStatusUpdate(status);
        },
      );

    return this.player;
  }

  // ============================================================
  // LOAD
  // ============================================================

  async load(item: MediaItem): Promise<void> {
    if (item.type !== "audio") {
      throw new Error(
        `AudioEngine cannot play media type "${item.type}"`,
      );
    }

    this.currentItem = item;

    this.updateState({
      status: "loading",
      position: 0,
      duration: item.duration ?? 0,
      bufferedPosition: 0,
      error: null,
    });

    try {
      const player = await this.ensurePlayer();

      player.replace({
        uri: item.uri,
      });

      await player.setVolume(this.volume);

      await player.setPlaybackRate(
        this.playbackRate,
      );

      this.updateState({
        status: "paused",
        position: 0,
        duration: item.duration ?? 0,
        bufferedPosition: 0,
        error: null,
      });
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // ============================================================
  // PLAY
  // ============================================================

  async play(): Promise<void> {
    if (!this.player) {
      if (!this.currentItem) {
        throw new Error(
          "Cannot play because no audio is loaded.",
        );
      }

      await this.load(this.currentItem);
    }

    if (!this.player) {
      return;
    }

    try {
      this.player.play();
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // ============================================================
  // PAUSE
  // ============================================================

  async pause(): Promise<void> {
    if (!this.player) {
      return;
    }

    try {
      this.player.pause();
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // ============================================================
  // STOP
  // ============================================================

  async stop(): Promise<void> {
    if (!this.player) {
      return;
    }

    try {
      this.player.pause();

      await this.player.seekTo(0);

      this.updateState({
        status: "idle",
        position: 0,
      });
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // ============================================================
  // SEEK
  // ============================================================

  async seek(position: number): Promise<void> {
    if (!this.player) {
      return;
    }

    const duration =
      this.state.duration ||
      this.currentItem?.duration ||
      0;

    const safePosition = Math.max(
      0,
      duration > 0
        ? Math.min(position, duration)
        : position,
    );

    try {
      await this.player.seekTo(
        safePosition / 1000,
      );
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // ============================================================
  // VOLUME
  // ============================================================

  async setVolume(volume: number): Promise<void> {
    const safeVolume = Math.max(
      0,
      Math.min(volume, 1),
    );

    this.volume = safeVolume;

    if (!this.player) {
      return;
    }

    try {
      await this.player.setVolume(
        safeVolume,
      );
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // ============================================================
  // PLAYBACK RATE
  // ============================================================

  async setPlaybackRate(
    rate: number,
  ): Promise<void> {
    if (rate <= 0) {
      throw new Error(
        "Playback rate must be greater than zero.",
      );
    }

    this.playbackRate = rate;

    if (!this.player) {
      return;
    }

    try {
      await this.player.setPlaybackRate(rate);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  // ============================================================
  // EVENTS
  // ============================================================

  setEvents(
    events: MediaEngineEvents,
  ): void {
    this.events = events;
  }

  // ============================================================
  // STATE
  // ============================================================

  getState(): MediaEngineState {
    return {
      ...this.state,
    };
  }

  // ============================================================
  // STATUS HANDLING
  // ============================================================

  private handleStatusUpdate(
    status: AudioStatus,
  ): void {
    const duration =
      status.duration > 0
        ? status.duration * 1000
        : this.state.duration;

    const position =
      status.currentTime * 1000;

    const bufferedPosition =
      status.playbackState === "buffering"
        ? position
        : duration;

    let playbackStatus:
      | "idle"
      | "loading"
      | "playing"
      | "paused"
      | "buffering"
      | "ended"
      | "error";

    switch (status.playbackState) {
      case "loading":
        playbackStatus = "loading";
        break;

      case "buffering":
        playbackStatus = "buffering";
        break;

      case "playing":
        playbackStatus = "playing";
        break;

      case "paused":
        playbackStatus = "paused";
        break;

      default:
        playbackStatus = "idle";
    }

    this.updateState({
      status: playbackStatus,
      position,
      duration,
      bufferedPosition,
    });

    if (
      status.didJustFinish &&
      !status.isLooping
    ) {
      this.handleEnded();
    }
  }

  // ============================================================
  // ENDED
  // ============================================================

  private handleEnded(): void {
    this.updateState({
      status: "ended",
    });

    this.events.onEnded?.();
  }

  // ============================================================
  // ERROR
  // ============================================================

  private handleError(
    error: unknown,
  ): void {
    const normalizedError =
      error instanceof Error
        ? error
        : new Error(String(error));

    this.updateState({
      status: "error",
      error: normalizedError.message,
    });

    this.events.onError?.(
      normalizedError,
    );
  }

  // ============================================================
  // STATE UPDATE
  // ============================================================

  private updateState(
    partial: Partial<MediaEngineState>,
  ): void {
    this.state = {
      ...this.state,
      ...partial,
    };

    this.events.onStateChange?.(
      this.getState(),
    );
  }

  // ============================================================
  // RELEASE
  // ============================================================

  async release(): Promise<void> {
    this.statusSubscription?.remove();

    this.statusSubscription = null;

    if (this.player) {
      this.player.remove();

      this.player = null;
    }

    this.currentItem = null;

    this.state = {
      status: "idle",
      position: 0,
      duration: 0,
      bufferedPosition: 0,
      error: null,
    };
  }
}