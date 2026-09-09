import type { MediaItem } from "@/types/media";
import type {
  QueueItem,
  QueueState,
} from "@/types/queue";

type QueueListener = (
  state: QueueState,
) => void;

function createQueueId(): string {
  return `queue-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

export class QueueManager {
  private items: QueueItem[] = [];

  private currentIndex = -1;

  private shuffle = false;

  private repeatMode:
    | "off"
    | "one"
    | "all" = "off";

  private listeners =
    new Set<QueueListener>();

  // ============================================================
  // SUBSCRIPTION
  // ============================================================

  subscribe(
    listener: QueueListener,
  ): () => void {
    this.listeners.add(listener);

    listener(this.getState());

    return () => {
      this.listeners.delete(
        listener,
      );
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

  // ============================================================
  // STATE
  // ============================================================

  getState(): QueueState {
    return {
      items: [...this.items],

      currentIndex:
        this.currentIndex,

      shuffle:
        this.shuffle,

      repeatMode:
        this.repeatMode,
    };
  }

  getItems(): QueueItem[] {
    return [...this.items];
  }

  getCurrentItem(): QueueItem | null {
    if (
      this.currentIndex < 0 ||
      this.currentIndex >=
        this.items.length
    ) {
      return null;
    }

    return (
      this.items[
        this.currentIndex
      ] ?? null
    );
  }

  // ============================================================
  // SET QUEUE
  // ============================================================

  setQueue(
    mediaItems: MediaItem[],
    startIndex = 0,
  ): void {
    this.items =
      mediaItems.map(
        (media, index) => ({
          queueId:
            createQueueId(),

          media,

          position: index,
        }),
      );

    if (this.items.length === 0) {
      this.currentIndex = -1;
    } else {
      this.currentIndex =
        Math.max(
          0,
          Math.min(
            startIndex,
            this.items.length - 1,
          ),
        );
    }

    this.notify();
  }

  // ============================================================
  // ADD
  // ============================================================

  add(
    media: MediaItem,
  ): QueueItem {
    const item: QueueItem = {
      queueId:
        createQueueId(),

      media,

      position:
        this.items.length,
    };

    this.items.push(item);

    if (this.currentIndex === -1) {
      this.currentIndex = 0;
    }

    this.recalculatePositions();

    this.notify();

    return item;
  }

  // ============================================================
  // ADD NEXT
  // ============================================================

  addNext(
    media: MediaItem,
  ): QueueItem {
    const item: QueueItem = {
      queueId:
        createQueueId(),

      media,

      position: 0,
    };

    const insertIndex =
      this.currentIndex >= 0
        ? this.currentIndex + 1
        : this.items.length;

    this.items.splice(
      insertIndex,
      0,
      item,
    );

    if (this.currentIndex === -1) {
      this.currentIndex = 0;
    }

    this.recalculatePositions();

    this.notify();

    return item;
  }

  // ============================================================
  // REMOVE
  // ============================================================

  remove(
    queueId: string,
  ): void {
    const index =
      this.items.findIndex(
        (item) =>
          item.queueId === queueId,
      );

    if (index === -1) {
      return;
    }

    this.items.splice(index, 1);

    if (
      this.items.length === 0
    ) {
      this.currentIndex = -1;

      this.notify();

      return;
    }

    if (index < this.currentIndex) {
      this.currentIndex -= 1;
    } else if (
      index === this.currentIndex
    ) {
      if (
        this.currentIndex >=
        this.items.length
      ) {
        this.currentIndex =
          this.items.length - 1;
      }
    }

    this.recalculatePositions();

    this.notify();
  }

  // ============================================================
  // CLEAR
  // ============================================================

  clear(): void {
    this.items = [];

    this.currentIndex = -1;

    this.notify();
  }

  // ============================================================
  // MOVE
  // ============================================================

move(
  fromIndex: number,
  toIndex: number,
): void {
  if (
    fromIndex < 0 ||
    fromIndex >= this.items.length ||
    toIndex < 0 ||
    toIndex >= this.items.length
  ) {
    return;
  }

  if (
    fromIndex === toIndex
  ) {
    return;
  }

  const currentQueueId =
    this.getCurrentItem()
      ?.queueId ?? null;

  const [
    movedItem,
  ] = this.items.splice(
    fromIndex,
    1,
  );

  if (!movedItem) {
    return;
  }

  this.items.splice(
    toIndex,
    0,
    movedItem,
  );

  if (currentQueueId) {
    const newCurrentIndex =
      this.items.findIndex(
        (item) =>
          item.queueId ===
          currentQueueId,
      );

    if (
      newCurrentIndex !== -1
    ) {
      this.currentIndex =
        newCurrentIndex;
    }
  }

  this.recalculatePositions();

  this.notify();
}

  // ============================================================
  // PLAY INDEX
  // ============================================================

  setCurrentIndex(
    index: number,
  ): QueueItem | null {
    if (
      index < 0 ||
      index >= this.items.length
    ) {
      return null;
    }

    this.currentIndex = index;

    this.notify();

    return this.items[index] ?? null;
  }

  // ============================================================
  // NEXT INDEX
  // ============================================================

  getNextIndex(): number | null {
    if (
      this.items.length === 0
    ) {
      return null;
    }

    // ----------------------------------------------------------
    // Repeat ONE
    // ----------------------------------------------------------

    if (
      this.repeatMode === "one"
    ) {
      return this.currentIndex;
    }

    // ----------------------------------------------------------
    // Shuffle
    // ----------------------------------------------------------

    if (this.shuffle) {
      return this.getRandomIndex();
    }

    // ----------------------------------------------------------
    // Normal next
    // ----------------------------------------------------------

    const nextIndex =
      this.currentIndex + 1;

    if (
      nextIndex <
      this.items.length
    ) {
      return nextIndex;
    }

    // ----------------------------------------------------------
    // Repeat ALL
    // ----------------------------------------------------------

    if (
      this.repeatMode === "all"
    ) {
      return 0;
    }

    return null;
  }

  // ============================================================
  // PREVIOUS INDEX
  // ============================================================

  getPreviousIndex(): number | null {
    if (
      this.items.length === 0
    ) {
      return null;
    }

    if (this.shuffle) {
      return this.getRandomIndex();
    }

    const previousIndex =
      this.currentIndex - 1;

    if (
      previousIndex >= 0
    ) {
      return previousIndex;
    }

    if (
      this.repeatMode === "all"
    ) {
      return (
        this.items.length - 1
      );
    }

    return null;
  }

  // ============================================================
  // SHUFFLE
  // ============================================================

  setShuffle(
    enabled: boolean,
  ): void {
    this.shuffle = enabled;

    this.notify();
  }

  isShuffleEnabled(): boolean {
    return this.shuffle;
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
    this.repeatMode = mode;

    this.notify();
  }

  getRepeatMode():
    | "off"
    | "one"
    | "all" {
    return this.repeatMode;
  }

  cycleRepeatMode():
    | "off"
    | "one"
    | "all" {
    switch (
      this.repeatMode
    ) {
      case "off":
        this.repeatMode =
          "all";
        break;

      case "all":
        this.repeatMode =
          "one";
        break;

      case "one":
        this.repeatMode =
          "off";
        break;
    }

    this.notify();

    return this.repeatMode;
  }

  // ============================================================
  // RANDOM
  // ============================================================

  private getRandomIndex(): number {
    if (
      this.items.length <= 1
    ) {
      return this.currentIndex;
    }

    let index =
      this.currentIndex;

    while (
      index ===
      this.currentIndex
    ) {
      index = Math.floor(
        Math.random() *
          this.items.length,
      );
    }

    return index;
  }

  // ============================================================
  // POSITIONS
  // ============================================================

  private recalculatePositions(): void {
    this.items =
      this.items.map(
        (item, index) => ({
          ...item,
          position: index,
        }),
      );
  }
}