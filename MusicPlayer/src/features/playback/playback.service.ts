import type {
    MediaItem,
    RepeatMode,
} from "@/types/media";

import type {
    MediaEngine,
} from "@/services/media/media-engine";
import { PlaybackState } from "@/types/playback";
import {
    QueueManager,
} from "@/features/queue/queue.manager";

type PlaybackListener = (
    state: PlaybackState,
) => void;

export class PlaybackService {
    private engine: MediaEngine;

    private currentItem: MediaItem | null = null;

    private queue: MediaItem[] = [];

    private currentIndex = -1;

    private shuffleEnabled = false;

    private repeatMode: RepeatMode = "off";
    private queueManager: QueueManager;

    private volume = 1;

    private playbackRate = 1;

    private listeners =
        new Set<PlaybackListener>();
    constructor(
        engine: MediaEngine,
        queueManager: QueueManager,
    ) {
        this.engine = engine;

        this.queueManager =
            queueManager;

        this.engine.setEvents({
            onStateChange: () => {
                this.notify();
            },

            onEnded: () => {
                void this.handleMediaEnded();
            },

            onError: (error) => {
                console.error(
                    "[PlaybackService]",
                    error,
                );

                this.notify();
            },
        });
    }

    subscribe(
        listener: PlaybackListener,
    ): () => void {
        this.listeners.add(listener);

        listener(this.getState());

        return () => {
            this.listeners.delete(listener);
        };
    }

    private notify(): void {
        const state = this.getState();

        for (
            const listener
            of this.listeners
        ) {
            listener(state);
        }
    }

    private async handleMediaEnded(): Promise<void> {
        if (this.repeatMode === "one") {
            await this.seek(0);
            await this.play();
            return;
        }

        await this.next();
    }

    // ============================================================
    // MEDIA
    // ============================================================

    async load(item: MediaItem): Promise<void> {
        this.currentItem = item;

        await this.engine.load(item);
    }

    async play(item?: MediaItem): Promise<void> {
        if (item) {
            await this.load(item);
        }

        if (!this.currentItem) {
            return;
        }

        await this.engine.play();
    }

    async pause(): Promise<void> {
        await this.engine.pause();
    }

    async stop(): Promise<void> {
        await this.engine.stop();
    }

    async togglePlayPause(): Promise<void> {
        const state = this.engine.getState();

        if (state.status === "playing") {
            await this.pause();
        } else {
            await this.play();
        }
    }

    async seek(position: number): Promise<void> {
        if (!this.currentItem) {
            return;
        }

        const safePosition = Math.max(
            0,
            Math.min(position, this.engine.getState().duration),
        );

        await this.engine.seek(safePosition);
    }

    // ============================================================
    // VOLUME / SPEED
    // ============================================================

    async setVolume(volume: number): Promise<void> {
        const safeVolume = Math.max(
            0,
            Math.min(volume, 1),
        );

        this.volume = safeVolume;

        await this.engine.setVolume(safeVolume);
    }

    async setPlaybackRate(rate: number): Promise<void> {
        if (rate <= 0) {
            return;
        }

        this.playbackRate = rate;

        await this.engine.setPlaybackRate(rate);
    }

    // ============================================================
    // QUEUE
    // ============================================================

    setQueue(
        items: MediaItem[],
        startIndex = 0,
    ): void {
        this.queueManager.setQueue(
            items,
            startIndex,
        );

        const current =
            this.queueManager
                .getCurrentItem();

        if (current) {
            this.currentItem =
                current.media;

            this.currentIndex =
                current.position;
        } else {
            this.currentItem = null;

            this.currentIndex = -1;
        }

        this.notify();
    }

    getQueue(): MediaItem[] {
        return [...this.queue];
    }

    getCurrentIndex(): number {
        return this.currentIndex;
    }

    async playFromQueue(
        index: number,
    ): Promise<void> {
        const queueItem =
            this.queueManager
                .setCurrentIndex(index);

        if (!queueItem) {
            return;
        }

        this.currentItem =
            queueItem.media;

        this.currentIndex =
            index;

        await this.play(
            queueItem.media,
        );
    }

    // ============================================================
    // NEXT / PREVIOUS
    // ============================================================

    async next(): Promise<void> {
        const nextIndex =
            this.queueManager
                .getNextIndex();

        if (
            nextIndex === null
        ) {
            return;
        }

        await this.playFromQueue(
            nextIndex,
        );
    }

    async previous(): Promise<void> {
        const state =
            this.engine.getState();

        const RESTART_THRESHOLD =
            3000;

        if (
            state.position >
            RESTART_THRESHOLD
        ) {
            await this.seek(0);

            return;
        }

        const previousIndex =
            this.queueManager
                .getPreviousIndex();

        if (
            previousIndex === null
        ) {
            await this.seek(0);

            return;
        }

        await this.playFromQueue(
            previousIndex,
        );
    }

    addToQueue(
        item: MediaItem,
    ): void {
        this.queueManager.add(item);

        this.notify();
    }

    playNext(
        item: MediaItem,
    ): void {
        this.queueManager.addNext(
            item,
        );

        this.notify();
    }

    moveQueueItem(
        fromIndex: number,
        toIndex: number,
    ): void {
        this.queueManager.move(
            fromIndex,
            toIndex,
        );

        this.notify();
    }

    removeFromQueue(
        queueId: string,
    ): void {
        this.queueManager.remove(
            queueId,
        );

        this.notify();
    }

    clearQueue(): void {
        this.queueManager.clear();

        this.notify();
    }

    // ============================================================
    // SHUFFLE
    // ============================================================
    setShuffle(
        enabled: boolean,
    ): void {
        this.queueManager.setShuffle(
            enabled,
        );

        this.notify();
    }

    isShuffleEnabled(): boolean {
        return this.shuffleEnabled;
    }

    private getRandomQueueIndex(): number {
        if (this.queue.length <= 1) {
            return this.currentIndex;
        }

        let index = this.currentIndex;

        while (index === this.currentIndex) {
            index = Math.floor(
                Math.random() * this.queue.length,
            );
        }

        return index;
    }

    // ============================================================
    // REPEAT
    // ============================================================
    setRepeatMode(
        mode:
            | "off"
            | "one"
            | "all",
    ): void {
        this.queueManager
            .setRepeatMode(mode);

        this.notify();
    }

    getRepeatMode(): RepeatMode {
        return this.repeatMode;
    }

    cycleRepeatMode():
        | "off"
        | "one"
        | "all" {
        const mode =
            this.queueManager
                .cycleRepeatMode();

        this.notify();

        return mode;
    }

    // ============================================================
    // STATE
    // ============================================================

    getCurrentItem(): MediaItem | null {
        return this.currentItem;
    }

    getState(): PlaybackState {
        const engineState =
            this.engine.getState();

        const queueState =
            this.queueManager
                .getState();

        const current =
            this.queueManager
                .getCurrentItem();

        return {
            currentItem:
                current?.media ??
                this.currentItem,

            position:
                engineState.position,

            duration:
                engineState.duration,

            bufferedPosition:
                engineState.bufferedPosition,

            status:
                engineState.status,

            queue:
                queueState.items.map(
                    (item) =>
                        item.media,
                ),

            currentIndex:
                queueState.currentIndex,

            shuffle:
                queueState.shuffle,

            repeatMode:
                queueState.repeatMode,

            volume:
                this.volume,

            playbackRate:
                this.playbackRate,

            audioTrackId:
                null,

            subtitleTrackId:
                null,

            isFullscreen:
                false,

            isPiP:
                false,

            error:
                engineState.error,
        };
    }

    // ============================================================
    // CLEANUP
    // ============================================================

    async release(): Promise<void> {
        this.currentItem = null;

        this.queue = [];

        this.currentIndex = -1;

        await this.engine.release();
    }


}