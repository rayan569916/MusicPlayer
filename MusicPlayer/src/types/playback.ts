import type {
  MediaItem,
  RepeatMode,
} from "@/types/media";
import type {
  QueueItem,
} from "@/types/queue";

export type PlaybackStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "buffering"
  | "ended"
  | "error";

interface PlaybackStore {
  // Playback state
  currentItem: MediaItem | null;
  position: number;
  duration: number;
  status: PlaybackStatus;

  // Playback actions
  play: (item?: MediaItem) => Promise<void>;
  pause: () => Promise<void>;
  togglePlayPause: () => Promise<void>;
  stop: () => Promise<void>;
  seek: (position: number) => Promise<void>;

  // Queue state
  queue: QueueItem[];
  currentIndex: number;
  shuffle: boolean;
  repeatMode: RepeatMode;

  // Queue actions
  setQueue: (
    items: MediaItem[],
    startIndex?: number
  ) => void;

  addToQueue: (
    item: MediaItem
  ) => void;

  addNext: (
    item: MediaItem
  ) => void;

  removeFromQueue: (
    queueId: string
  ) => void;

  clearQueue: () => void;

  moveInQueue: (
    fromIndex: number,
    toIndex: number
  ) => void;

  playFromQueue: (
    index: number
  ) => Promise<void>;

  next: () => Promise<void>;

  previous: () => Promise<void>;

  setShuffle: (
    enabled: boolean
  ) => void;

  setRepeatMode: (
    mode: RepeatMode
  ) => void;

  cycleRepeatMode: () => void;
}

