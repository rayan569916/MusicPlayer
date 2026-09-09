import { create } from "zustand";

import type {
  MediaItem,
  RepeatMode,
} from "@/types/media";

import type {
  PlaybackState,
} from "@/types/playback";

import {
  playbackService,
} from "@/features/playback/playback.instance";

interface PlaybackStore
  extends PlaybackState {

  play: (
    item?: MediaItem,
  ) => Promise<void>;

  pause: () => Promise<void>;

  togglePlayPause: () => Promise<void>;

  stop: () => Promise<void>;

  seek: (
    position: number,
  ) => Promise<void>;

  setQueue: (
    items: MediaItem[],
    startIndex?: number,
  ) => void;

  playFromQueue: (
    index: number,
  ) => Promise<void>;

  next: () => Promise<void>;

  previous: () => Promise<void>;

  setVolume: (
    volume: number,
  ) => Promise<void>;

  setPlaybackRate: (
    rate: number,
  ) => Promise<void>;

  setShuffle: (
    enabled: boolean,
  ) => void;

  setRepeatMode: (
    mode: RepeatMode,
  ) => void;

  cycleRepeatMode: () => void;

  initialize: () => () => void;
}

const initialState: PlaybackState = {
  currentItem: null,

  position: 0,

  duration: 0,

  bufferedPosition: 0,

  status: "idle",

  queue: [],

  currentIndex: -1,

  shuffle: false,

  repeatMode: "off",

  volume: 1,

  playbackRate: 1,

  audioTrackId: null,

  subtitleTrackId: null,

  isFullscreen: false,

  isPiP: false,

  error: null,
};

export const usePlaybackStore =
  create<PlaybackStore>(
    (set) => ({
      ...initialState,

      // ========================================================
      // PLAYBACK
      // ========================================================

      play: async (
        item,
      ) => {
        await playbackService.play(
          item,
        );

        set(
          playbackService.getState(),
        );
      },

      pause: async () => {
        await playbackService.pause();

        set(
          playbackService.getState(),
        );
      },

      togglePlayPause:
        async () => {
          await playbackService
            .togglePlayPause();

          set(
            playbackService.getState(),
          );
        },

      stop: async () => {
        await playbackService.stop();

        set(
          playbackService.getState(),
        );
      },

      seek: async (
        position,
      ) => {
        await playbackService.seek(
          position,
        );

        set(
          playbackService.getState(),
        );
      },

      // ========================================================
      // QUEUE
      // ========================================================

      setQueue: (
        items,
        startIndex = 0,
      ) => {
        playbackService.setQueue(
          items,
          startIndex,
        );

        set(
          playbackService.getState(),
        );
      },

      playFromQueue:
        async (index) => {
          await playbackService
            .playFromQueue(index);

          set(
            playbackService.getState(),
          );
        },

      next: async () => {
        await playbackService.next();

        set(
          playbackService.getState(),
        );
      },

      previous: async () => {
        await playbackService.previous();

        set(
          playbackService.getState(),
        );
      },


      // ========================================================
      // SETTINGS
      // ========================================================

      setVolume: async (
        volume,
      ) => {
        await playbackService
          .setVolume(volume);

        set({
          volume:
            playbackService
              .getState()
              .volume,
        });
      },

      setPlaybackRate:
        async (rate) => {
          await playbackService
            .setPlaybackRate(rate);

          set({
            playbackRate:
              playbackService
                .getState()
                .playbackRate,
          });
        },

      setShuffle: (
        enabled,
      ) => {
        playbackService.setShuffle(
          enabled,
        );

        set({
          shuffle: enabled,
        });
      },

      setRepeatMode: (
        mode,
      ) => {
        playbackService
          .setRepeatMode(mode);

        set({
          repeatMode: mode,
        });
      },

      cycleRepeatMode: () => {
        const mode =
          playbackService
            .cycleRepeatMode();

        set({
          repeatMode: mode,
        });
      },

      // ========================================================
      // INITIALIZATION
      // ========================================================

      initialize: () => {
        return playbackService.subscribe(
          (state) => {
            set(state);
          },
        );
      },
    }),
  );