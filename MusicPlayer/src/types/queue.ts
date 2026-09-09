import type { MediaItem } from "@/types/media";

export interface QueueItem {
  /**
   * Unique queue entry ID.
   *
   * This is deliberately different from MediaItem.id.
   *
   * The same song can appear multiple times in a queue.
   */
  queueId: string;

  /**
   * Actual media item.
   */
  media: MediaItem;

  /**
   * Position in the queue.
   */
  position: number;
}

export interface QueueState {
  /**
   * Items currently in the queue.
   */
  items: QueueItem[];

  /**
   * Index of currently playing item.
   */
  currentIndex: number;

  /**
   * Whether shuffle is enabled.
   */
  shuffle: boolean;

  /**
   * Repeat behavior.
   */
  repeatMode: "off" | "one" | "all";
}