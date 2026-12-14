import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  getPlaybackQuality?: () => string;
  setPlaybackQuality?: (suggestedQuality: string) => void;
  getAvailableQualityLevels?: () => string[];
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onPlaybackQualityChange?: (event: { data: string; target: YTPlayerInstance }) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const QUALITY_LABELS: Record<string, string> = {
  auto: 'Auto',
  highres: '4K+',
  hd2160: '2160p',
  hd1440: '1440p',
  hd1080: '1080p',
  hd720: '720p',
  large: '480p',
  medium: '360p',
  small: '240p',
  tiny: '144p',
};

const DEFAULT_QUALITY_LEVELS = ['auto', 'hd1080', 'hd720', 'large', 'medium', 'small'];
const SKIP_SECONDS = 10;

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      if (window.YT) {
        resolve(window.YT);
      }
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface MinimalYouTubePlayerProps {
  videoId: string;
  title?: string;
}

export default function MinimalYouTubePlayer({ videoId, title }: MinimalYouTubePlayerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [availableQualities, setAvailableQualities] = useState<string[]>(DEFAULT_QUALITY_LEVELS);
  const [selectedQuality, setSelectedQuality] = useState<string>('auto');
  const [isQualityOpen, setIsQualityOpen] = useState(false);

  const syncAvailableQualities = useCallback((player: YTPlayerInstance) => {
    const levels = player.getAvailableQualityLevels?.() ?? [];
    if (levels.length > 0) {
      const unique = levels.includes('auto') ? levels : [...levels, 'auto'];
      setAvailableQualities(unique);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let player: YTPlayerInstance | null = null;

    void loadYouTubeIframeApi().then((YT) => {
      if (!active || !hostRef.current) return;

      hostRef.current.innerHTML = '';
      const mountNode = document.createElement('div');
      mountNode.className = 'w-full h-full';
      hostRef.current.appendChild(mountNode);

      player = new YT.Player(mountNode, {
        videoId,
        playerVars: {
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          cc_load_policy: 0,
          fs: 0,
          disablekb: 1,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            if (!active) return;
            playerRef.current = event.target;
            setIsReady(true);
            const videoDuration = event.target.getDuration();
            if (videoDuration > 0) setDuration(videoDuration);
            syncAvailableQualities(event.target);
          },
          onStateChange: (event) => {
            if (!active) return;
            const playing = event.data === YT.PlayerState.PLAYING;
            setIsPlaying(playing);
            if (playing) {
              setHasStarted(true);
              syncAvailableQualities(event.target);
            }
            if (event.data === YT.PlayerState.ENDED) {
              setIsPlaying(false);
              const total = event.target.getDuration();
              if (total > 0) setCurrentTime(total);
            }
            const total = event.target.getDuration();
            if (total > 0) setDuration(total);
          },
          onPlaybackQualityChange: (event) => {
            if (!active) return;
            if (event.data) {
              setSelectedQuality(event.data);
            }
            syncAvailableQualities(event.target);
          },
        },
      });
      playerRef.current = player;
    });

    return () => {
      active = false;
      playerRef.current = null;
      player?.destroy();
    };
  }, [videoId, syncAvailableQualities]);

  useEffect(() => {
    if (!isPlaying) return;

    const intervalId = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const time = player.getCurrentTime();
      const total = player.getDuration();
      if (Number.isFinite(time)) setCurrentTime(time);
      if (Number.isFinite(total) && total > 0) setDuration(total);
    }, 200);

    return () => window.clearInterval(intervalId);
  }, [isPlaying]);

  const togglePlay = useCallback(() => {
    setIsQualityOpen(false);
    const player = playerRef.current;
    if (!player || !isReady) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      setHasStarted(true);
      player.playVideo();
    }
  }, [isPlaying, isReady]);

  const skipBy = useCallback(
    (deltaSeconds: number, event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      setIsQualityOpen(false);
      const player = playerRef.current;
      if (!player || !isReady) return;

      const current = player.getCurrentTime();
      const total = duration > 0 ? duration : player.getDuration();
      const target = total > 0
        ? Math.min(total, Math.max(0, current + deltaSeconds))
        : Math.max(0, current + deltaSeconds);

      setCurrentTime(target);
      setHasStarted(true);
      player.seekTo(target, true);
    },
    [duration, isReady],
  );

  const handleSelectQuality = (quality: string, event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setSelectedQuality(quality);
    setIsQualityOpen(false);
    playerRef.current?.setPlaybackQuality?.(quality);
  };

  const handleSeek = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    setIsQualityOpen(false);
    const player = playerRef.current;
    const bar = progressBarRef.current;
    if (!player || !bar || !isReady) return;

    const total = duration > 0 ? duration : player.getDuration();
    if (!total || total <= 0) return;

    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const targetTime = ratio * total;
    setCurrentTime(targetTime);
    setHasStarted(true);
    player.seekTo(targetTime, true);
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const controlsVisibleClass = !isPlaying || isQualityOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100';
  const youtubeWatchUrl = `https://www.youtube.com/watch?v=${videoId}${currentTime > 1 ? `&t=${Math.floor(currentTime)}s` : ''}`;

  return (
    <div
      className="group relative w-full aspect-video overflow-hidden bg-black rounded-card border border-outline-variant shadow-sm select-none"
      aria-label={title ?? 'Video player'}
    >
      {/* Keep pointer events off the YouTube iframe so native hover/overlay clutter never appears */}
      <div ref={hostRef} className="w-full h-full pointer-events-none" />

      {/* Cover initial YouTube title/channel chrome before playback starts */}
      {!hasStarted && (
        <img
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt={title ?? 'Video thumbnail'}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      {/* Click-to-play/pause backdrop */}
      <div
        onClick={togglePlay}
        className="absolute inset-0 flex items-center justify-center cursor-pointer"
      >
        {/* Center transport controls: Skip back, Play/Pause, Skip forward */}
        <div
          className={`flex items-center gap-5 transition-opacity duration-200 ${controlsVisibleClass}`}
        >
          <button
            type="button"
            onClick={(e) => skipBy(-SKIP_SECONDS, e)}
            aria-label={`Skip back ${SKIP_SECONDS} seconds`}
            title={`Back ${SKIP_SECONDS}s`}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs transition hover:bg-black/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-xs transition hover:bg-black/85 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
          >
            {isPlaying ? (
              <svg className="h-7 w-7 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg className="h-7 w-7 translate-x-0.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => skipBy(SKIP_SECONDS, e)}
            aria-label={`Skip forward ${SKIP_SECONDS} seconds`}
            title={`Forward ${SKIP_SECONDS}s`}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs transition hover:bg-black/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
              <path d="M21 3v5h-5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Top-right utility controls: Quality settings & Open in YouTube */}
      <div
        className={`absolute top-3 right-3 z-20 flex items-center gap-2 transition-opacity duration-200 ${controlsVisibleClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (playerRef.current) syncAvailableQualities(playerRef.current);
              setIsQualityOpen((open) => !open);
            }}
            aria-label="Video quality settings"
            aria-expanded={isQualityOpen}
            title="Quality"
            className="flex h-9 items-center gap-1.5 rounded-full bg-black/65 px-3 text-xs font-medium text-white backdrop-blur-xs transition hover:bg-black/85 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>{QUALITY_LABELS[selectedQuality] ?? selectedQuality}</span>
          </button>

          {isQualityOpen && (
            <div
              role="menu"
              aria-label="Select video quality"
              className="absolute right-0 mt-1.5 min-w-28 overflow-hidden rounded-xl bg-black/85 py-1 text-xs text-white shadow-lg backdrop-blur-sm border border-white/15"
            >
              {availableQualities.map((quality) => {
                const isSelected = selectedQuality === quality;
                return (
                  <button
                    key={quality}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={(e) => handleSelectQuality(quality, e)}
                    className={`flex w-full items-center justify-between px-3 py-1.5 text-left transition hover:bg-white/15 cursor-pointer ${
                      isSelected ? 'font-semibold text-red-400' : 'text-white/90'
                    }`}
                  >
                    <span>{QUALITY_LABELS[quality] ?? quality}</span>
                    {isSelected && <span aria-hidden="true">✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <a
          href={youtubeWatchUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            setIsQualityOpen(false);
            if (isPlaying) playerRef.current?.pauseVideo();
          }}
          aria-label="Open in YouTube"
          title="Open in YouTube"
          className="flex h-9 items-center gap-1.5 rounded-full bg-black/65 px-3 text-xs font-medium text-white backdrop-blur-xs transition hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          <span className="hidden sm:inline">YouTube</span>
        </a>
      </div>

      {/* Red progress line at the bottom of the video */}
      <div
        ref={progressBarRef}
        role="slider"
        tabIndex={0}
        aria-label="Video progress"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(currentTime)}
        onClick={handleSeek}
        className="absolute inset-x-0 bottom-0 z-10 h-3 flex items-end cursor-pointer"
      >
        <div className="w-full h-1 group-hover:h-1.5 bg-white/30 transition-all duration-150">
          <div
            className="h-full bg-red-600 transition-[width] duration-150 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
