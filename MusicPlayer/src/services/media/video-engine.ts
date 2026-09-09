import {
    createVideoPlayer,
    type VideoPlayer,
    type VideoSource,
} from "expo-video";

import type {
    MediaItem,
} from "@/types/media";

import type {
    MediaEngine,
    MediaEngineEvents,
    MediaEngineState,
} from "@/services/media/media-engine";

export class VideoEngine implements MediaEngine {
    private player: VideoPlayer | null = null;

    private currentItem: MediaItem | null = null;

    private events: MediaEngineEvents = {};

    private volume = 1;

    private playbackRate = 1;

    private state: MediaEngineState = {
        status: "idle",
        position: 0,
        duration: 0,
        bufferedPosition: 0,
        error: null,
    };

    private subscriptions: Array<{
        remove: () => void;
    }> = [];

    // ============================================================
    // INITIALIZATION
    // ============================================================

    private ensurePlayer(): VideoPlayer {
        if (this.player) {
            return this.player;
        }

        this.player = createVideoPlayer(null);

        this.player.timeUpdateEventInterval = 0.25;

        this.subscribeToPlayerEvents();

        return this.player;
    }

    // ============================================================
    // LOAD
    // ============================================================

    async load(
        item: MediaItem,
    ): Promise<void> {
        if (item.type !== "video") {
            throw new Error(
                `VideoEngine cannot play media type "${item.type}".`,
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
            const player = this.ensurePlayer();

            const source: VideoSource = {
                uri: item.uri,
                metadata: {
                    title: item.title,
                    artist: item.artist,
                },
            };

            await player.replaceAsync(source);

            player.volume = this.volume;

            player.playbackRate = this.playbackRate;

            this.updateState({
                status: "paused",
                position: 0,
                duration:
                    item.duration ??
                    this.state.duration,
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
                    "Cannot play because no video is loaded.",
                );
            }

            await this.load(
                this.currentItem,
            );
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

            await this.player.seekBy(
                -this.player.currentTime,
            );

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

    async seek(
        position: number,
    ): Promise<void> {
        if (!this.player) {
            return;
        }

        const duration =
            this.state.duration ||
            this.currentItem?.duration ||
            0;

        const safePosition =
            duration > 0
                ? Math.max(
                    0,
                    Math.min(
                        position,
                        duration,
                    ),
                )
                : Math.max(0, position);

        try {
            await this.player.seekBy(
                safePosition / 1000 -
                this.player.currentTime,
            );
        } catch (error) {
            this.handleError(error);

            throw error;
        }
    }

    // ============================================================
    // FORWARD / BACKWARD
    // ============================================================

    async forward(
        seconds = 10,
    ): Promise<void> {
        if (!this.player) {
            return;
        }

        await this.player.seekBy(
            seconds,
        );
    }

    async backward(
        seconds = 10,
    ): Promise<void> {
        if (!this.player) {
            return;
        }

        await this.player.seekBy(
            -seconds,
        );
    }

    // ============================================================
    // VOLUME
    // ============================================================

    async setVolume(
        volume: number,
    ): Promise<void> {
        const safeVolume = Math.max(
            0,
            Math.min(volume, 1),
        );

        this.volume = safeVolume;

        if (!this.player) {
            return;
        }

        this.player.volume =
            safeVolume;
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

        this.player.playbackRate =
            rate;
    }

    // ============================================================
    // PLAYER EVENTS
    // ============================================================

    private subscribeToPlayerEvents(): void {
        if (!this.player) {
            return;
        }

        this.clearSubscriptions();

        this.subscriptions.push(
            this.player.addListener(
                "timeUpdate",
                (event: any) => {
                    this.updateState({
                        position:
                            event.currentTime * 1000,
                        duration:
                            event.duration * 1000,
                    });
                },
            ),
        );

        this.subscriptions.push(
            this.player.addListener(
                "playingChange",
                (event: any) => {
                    this.updateState({
                        status: event.isPlaying
                            ? "playing"
                            : "paused",
                    });
                },
            ),
        );

        this.subscriptions.push(
            this.player.addListener(
                "playToEnd",
                () => {
                    this.handleEnded();
                },
            ),
        );

        this.subscriptions.push(
            this.player.addListener(
                "statusChange",
                (event: any) => {
                    this.handleStatusChange(
                        event.status,
                    );
                },
            ),
        );
    }

    // ============================================================
    // STATUS
    // ============================================================

    private handleStatusChange(
        status: string,
    ): void {
        switch (status) {
            case "loading":
                this.updateState({
                    status: "loading",
                });
                break;

            case "readyToPlay":
                this.updateState({
                    status: "paused",
                });
                break;

            case "error":
                this.updateState({
                    status: "error",
                });
                break;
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
    // STATE
    // ============================================================

    getState(): MediaEngineState {
        return {
            ...this.state,
        };
    }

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
    // EVENTS
    // ============================================================

    setEvents(
        events: MediaEngineEvents,
    ): void {
        this.events = events;
    }

    // ============================================================
    // RELEASE
    // ============================================================

    async release(): Promise<void> {
        this.clearSubscriptions();

        if (this.player) {
            this.player.release();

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

    private clearSubscriptions(): void {
        for (
            const subscription
            of this.subscriptions
        ) {
            subscription.remove();
        }

        this.subscriptions = [];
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
                : new Error(
                    String(error),
                );

        this.updateState({
            status: "error",
            error:
                normalizedError.message,
        });

        this.events.onError?.(
            normalizedError,
        );
    }

    // ============================================================
    // ACCESS TO NATIVE PLAYER
    // ============================================================

    getPlayer(): VideoPlayer | null {
        return this.player;
    }

    getAvailableAudioTracks() {
  return this.player?.availableAudioTracks ?? [];
}

getCurrentAudioTrack() {
  return this.player?.audioTrack ?? null;
}

async selectAudioTrack(
  trackId: string,
): Promise<void> {
  if (!this.player) {
    return;
  }

  const track =
    this.player.availableAudioTracks.find(
      (item) =>
        item.id === trackId,
    );

  if (!track) {
    throw new Error(
      `Audio track "${trackId}" was not found.`,
    );
  }

  this.player.audioTrack =
    track;
}

getAvailableSubtitleTracks() {
  return (
    this.player
      ?.availableSubtitleTracks ?? []
  );
}

async selectSubtitleTrack(
  trackId: string | null,
): Promise<void> {
  if (!this.player) {
    return;
  }

  if (trackId === null) {
    this.player.subtitleTrack =
      null;

    return;
  }

  const track =
    this.player.availableSubtitleTracks.find(
      (item) =>
        item.id === trackId,
    );

  if (!track) {
    throw new Error(
      `Subtitle track "${trackId}" was not found.`,
    );
  }

  this.player.subtitleTrack =
    track;
}
}