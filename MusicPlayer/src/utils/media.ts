import type { MediaItem } from "@/types/media";

export function isAudio(item: MediaItem): boolean {
  return item.type === "audio";
}

export function isVideo(item: MediaItem): boolean {
  return item.type === "video";
}