/**
 * Type of media that can be played by the application.
 */
export type MediaType = "audio" | "video";

/**
 * Where the media comes from.
 *
 * local    → File stored on the device
 * network  → HTTP/HTTPS/HLS/RTSP/etc.
 * download → File downloaded by the application
 */
export type MediaSourceType =
  | "local"
  | "network"
  | "download";

/**
 * Basic media playback state.
 */
export type MediaPlaybackState =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "buffering"
  | "ended"
  | "error";

/**
 * Repeat behaviour for the player.
 */
export type RepeatMode =
  | "off"
  | "one"
  | "all";

/**
 * Audio track embedded inside a video/media file.
 */
export interface AudioTrack {
  id: string;

  language?: string;

  title?: string;

  codec?: string;

  channels?: number;

  sampleRate?: number;

  bitrate?: number;

  isDefault?: boolean;

  isForced?: boolean;
}

/**
 * Subtitle track available for a video.
 */
export interface SubtitleTrack {
  id: string;

  language?: string;

  title?: string;

  uri?: string;

  format?:
    | "srt"
    | "vtt"
    | "ass"
    | "ssa"
    | "unknown";

  isDefault?: boolean;

  isForced?: boolean;
}

/**
 * Video-specific information.
 */
export interface VideoMetadata {
  width?: number;

  height?: number;

  fps?: number;

  codec?: string;

  bitrate?: number;

  aspectRatio?: number;
}

/**
 * Audio-specific information.
 */
export interface AudioMetadata {
  codec?: string;

  bitrate?: number;

  sampleRate?: number;

  channels?: number;

  bitsPerSample?: number;
}

/**
 * Main media model.
 *
 * This is the central object used throughout the application.
 *
 * It represents both audio and video.
 */
export interface MediaItem {
  /**
   * Application-generated unique identifier.
   */
  id: string;

  /**
   * Type of media.
   */
  type: MediaType;

  /**
   * Where the media comes from.
   */
  sourceType: MediaSourceType;

  /**
   * Actual media URI.
   *
   * Examples:
   *
   * file:///storage/music/song.mp3
   * https://example.com/song.mp3
   * https://example.com/video.m3u8
   */
  uri: string;

  /**
   * Display title.
   */
  title: string;

  /**
   * Artist / performer.
   *
   * Mostly useful for audio.
   */
  artist?: string;

  /**
   * Album name.
   */
  album?: string;

  /**
   * Album artist.
   */
  albumArtist?: string;

  /**
   * Genre.
   */
  genre?: string;

  /**
   * Release year.
   */
  year?: number;

  /**
   * Track number within an album.
   */
  trackNumber?: number;

  /**
   * Disc number.
   */
  discNumber?: number;

  /**
   * Duration in milliseconds.
   */
  duration?: number;

  /**
   * Album artwork for audio.
   */
  artworkUri?: string;

  /**
   * Video thumbnail.
   */
  thumbnailUri?: string;

  /**
   * Original file name.
   */
  fileName?: string;

  /**
   * MIME type.
   *
   * Examples:
   *
   * audio/mpeg
   * audio/flac
   * video/mp4
   * video/x-matroska
   */
  mimeType?: string;

  /**
   * File size in bytes.
   */
  fileSize?: number;

  /**
   * Original folder/location.
   */
  folder?: string;

  /**
   * File creation/addition timestamp.
   */
  dateAdded?: number;

  /**
   * File modification timestamp.
   */
  dateModified?: number;

  /**
   * Audio-specific metadata.
   */
  audio?: AudioMetadata;

  /**
   * Video-specific metadata.
   */
  video?: VideoMetadata;

  /**
   * Embedded audio tracks.
   *
   * Particularly important for VLC-like video playback.
   */
  audioTracks?: AudioTrack[];

  /**
   * Available subtitle tracks.
   */
  subtitleTracks?: SubtitleTrack[];

  /**
   * Whether this media has embedded/available subtitles.
   */
  hasSubtitles?: boolean;

  /**
   * Whether this media is marked as favourite.
   */
  isFavorite?: boolean;

  /**
   * Whether the media has been downloaded by the application.
   */
  isDownloaded?: boolean;

  /**
   * Whether this item is currently available.
   *
   * Useful when a database record exists but the
   * original local file has been deleted.
   */
  isAvailable?: boolean;
}