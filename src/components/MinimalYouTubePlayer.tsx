import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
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
          },
          onStateChange: (event) => {
            if (!active) return;
            const playing = event.data === YT.PlayerState.PLAYING;
            setIsPlaying(playing);
            if (playing) setHasStarted(true);
            if (event.data === YT.PlayerState.ENDED) {
              setIsPlaying(false);
              const total = event.target.getDuration();
              if (total > 0) setCurrentTime(total);
            }
            const total = event.target.getDuration();
            if (total > 0) setDuration(total);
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
  }, [videoId]);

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
    const player = playerRef.current;
    if (!player || !isReady) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      setHasStarted(true);
      player.playVideo();
    }
  }, [isPlaying, isReady]);

  const handleSeek = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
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

      {/* Click-to-play/pause surface + minimal play button */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
        className="absolute inset-0 flex items-center justify-center bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary cursor-pointer"
      >
        <span
          className={`flex h-16 w-16 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-xs transition-opacity duration-200 ${
            isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
          }`}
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
        </span>
      </button>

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
