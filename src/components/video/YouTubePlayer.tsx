import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Gauge,
  Clock,
  Maximize2,
  RefreshCw,
  ArrowLeftRight
} from 'lucide-react';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl
} from '../../utils/youtube';
import { PromeLogo } from '../common/PromeLogo';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
    __promeYtApiCallbacks?: Array<() => void>;
  }
}

let ytApiLoadPromise: Promise<void> | null = null;

function ensureYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'));
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiLoadPromise) return ytApiLoadPromise;

  ytApiLoadPromise = new Promise<void>((resolve, reject) => {
    window.__promeYtApiCallbacks = window.__promeYtApiCallbacks || [];
    window.__promeYtApiCallbacks.push(resolve);

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) {
        try { prevReady(); } catch {}
      }
      const cbs = window.__promeYtApiCallbacks || [];
      window.__promeYtApiCallbacks = [];
      cbs.forEach(cb => cb());
    };

    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        ytApiLoadPromise = null;
        reject(new Error('Could not load YouTube Player script. Check network/ad-blocker settings.'));
      };
      document.head.appendChild(tag);
    }

    setTimeout(() => {
      if (!(window.YT && window.YT.Player)) {
        ytApiLoadPromise = null;
        reject(new Error('YouTube Player API timed out while loading.'));
      }
    }, 9000);
  });

  return ytApiLoadPromise;
}

function mapYouTubeErrorCode(code: number): string {
  switch (code) {
    case 2:
      return 'Invalid YouTube video ID parameter.';
    case 5:
      return 'The video stream cannot be played by the browser HTML5 player.';
    case 100:
      return 'This YouTube video was removed or marked private.';
    case 101:
    case 150:
      return 'The video owner restricted embedded playback outside YouTube. Switch to the alternative verified tutorial below.';
    default:
      return `YouTube player reported playback error code (${code}).`;
  }
}

interface YouTubePlayerProps {
  videoIdOrUrl: string;
  fallbackVideoIdOrUrl?: string;
  title: string;
  author?: string;
  poster?: string;
  instructions?: string[];
  tips?: string[];
  durationMinutes?: number;
  exerciseId?: string;
  onVideoError?: (error: string) => void;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  videoIdOrUrl,
  fallbackVideoIdOrUrl,
  title,
  author,
  poster,
  instructions = [],
  tips = [],
  durationMinutes = 15,
  exerciseId,
  onVideoError,
}) => {
  const primaryVideoId = extractYouTubeId(videoIdOrUrl);
  const backupVideoId = extractYouTubeId(fallbackVideoIdOrUrl);

  const [usingBackup, setUsingBackup] = useState(false);
  const activeVideoId = usingBackup && backupVideoId ? backupVideoId : primaryVideoId;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [selectedSpeed, setSelectedSpeed] = useState<number>(1);
  const [activeCueIndex, setActiveCueIndex] = useState<number>(0);
  const [playerKey, setPlayerKey] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const ytHostRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);

  const effectivePoster =
    poster || (activeVideoId ? getYouTubeThumbnailUrl(activeVideoId, 'hqdefault') : '');

  // Clean up YT.Player instance safely
  const destroyPlayer = useCallback(() => {
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.destroy();
      } catch {
        // ignore destroy cleanup error
      }
      ytPlayerRef.current = null;
    }
  }, []);

  // Reset player state when drill changes
  useEffect(() => {
    destroyPlayer();
    setUsingBackup(false);
    setIsPlaying(false);
    setIsLoading(false);
    setErrorDetail(null);
    setActiveCueIndex(0);
    setSelectedSpeed(1);
  }, [primaryVideoId, destroyPlayer]);

  useEffect(() => {
    return () => destroyPlayer();
  }, [destroyPlayer]);

  // Mount real YT.Player when active
  useEffect(() => {
    if (!isPlaying || !activeVideoId || !ytHostRef.current) return;

    let cancelled = false;
    setIsLoading(true);
    setErrorDetail(null);

    // Prepare clean inner mount node
    const host = ytHostRef.current;
    host.innerHTML = '';
    const mountEl = document.createElement('div');
    mountEl.id = `prome-yt-${activeVideoId}-${playerKey}`;
    mountEl.style.width = '100%';
    mountEl.style.height = '100%';
    host.appendChild(mountEl);

    let readyTimeout: ReturnType<typeof setTimeout> | null = null;

    ensureYouTubeIframeApi()
      .then(() => {
        if (cancelled) return;

        readyTimeout = setTimeout(() => {
          if (!cancelled) {
            setIsLoading(false);
          }
        }, 7000);

        ytPlayerRef.current = new window.YT.Player(mountEl.id, {
          videoId: activeVideoId,
          width: '100%',
          height: '100%',
          host: 'https://www.youtube.com',
          playerVars: {
            autoplay: 1,
            controls: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: any) => {
              if (cancelled) return;
              if (readyTimeout) clearTimeout(readyTimeout);
              setIsLoading(false);
              try {
                event.target.setPlaybackRate(selectedSpeed);
                event.target.playVideo();
              } catch {
                // autoplay policy may wait for user interaction inside iframe
              }
            },
            onError: (event: any) => {
              if (cancelled) return;
              if (readyTimeout) clearTimeout(readyTimeout);
              setIsLoading(false);
              const msg = mapYouTubeErrorCode(Number(event?.data));
              setErrorDetail(msg);
              if (onVideoError) onVideoError(msg);
            },
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        // Fallback direct standard embed iframe if script blocked
        host.innerHTML = '';
        const iframe = document.createElement('iframe');
        iframe.src = getYouTubeEmbedUrl(activeVideoId, {
          autoplay: true,
          enableJsApi: true,
          controls: true,
          rel: 0,
          privacyMode: false,
        });
        iframe.title = title;
        iframe.className = 'w-full h-full border-0';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.onload = () => setIsLoading(false);
        iframe.onerror = () => {
          setIsLoading(false);
          setErrorDetail('Embedded video frame failed to load in this browser session.');
        };
        host.appendChild(iframe);
      });

    return () => {
      cancelled = true;
      if (readyTimeout) clearTimeout(readyTimeout);
      destroyPlayer();
    };
  }, [isPlaying, activeVideoId, playerKey, destroyPlayer, onVideoError, title, selectedSpeed]);

  const handleStartPlayback = () => {
    setErrorDetail(null);
    setIsPlaying(true);
    setPlayerKey(k => k + 1);
  };

  const handleSpeedChange = (speed: number) => {
    setSelectedSpeed(speed);
    try {
      ytPlayerRef.current?.setPlaybackRate?.(speed);
    } catch {
      // ignore if player not ready yet
    }
  };

  const handleSeekToCue = (index: number, seconds: number) => {
    setActiveCueIndex(index);
    if (!isPlaying) {
      setIsPlaying(true);
      setPlayerKey(k => k + 1);
      setTimeout(() => {
        try {
          ytPlayerRef.current?.seekTo?.(seconds, true);
          ytPlayerRef.current?.playVideo?.();
        } catch {}
      }, 1200);
    } else {
      try {
        ytPlayerRef.current?.seekTo?.(seconds, true);
        ytPlayerRef.current?.playVideo?.();
      } catch {}
    }
  };

  const handleSwitchBackup = () => {
    if (!backupVideoId) return;
    destroyPlayer();
    setUsingBackup(prev => !prev);
    setErrorDetail(null);
    setIsPlaying(true);
    setPlayerKey(k => k + 1);
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const stepCues = instructions.length > 0
    ? instructions.map((text, i) => ({
        step: i + 1,
        timeSeconds: i * 20,
        label: text.length > 60 ? text.slice(0, 57) + '...' : text,
        fullText: text,
      }))
    : [
        { step: 1, timeSeconds: 0, label: 'Preparation & Athletic Stance', fullText: 'Set body posture with low center of mass' },
        { step: 2, timeSeconds: 20, label: 'Primary Mechanical Execution', fullText: 'Strike or cut with explosive locked ankle' },
        { step: 3, timeSeconds: 40, label: 'Match-Speed Repetition Rhythm', fullText: 'Maintain high velocity throughout repetition sets' },
      ];

  if (!activeVideoId) {
    return (
      <div className="w-full aspect-video bg-theme-elevated border border-amber-500/40 rounded-sm flex flex-col items-center justify-center p-6 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-500 mb-2" />
        <h3 className="text-base font-bold text-theme-primary font-display uppercase tracking-wide">
          Video Tutorial Pending Assignment
        </h3>
        <p className="text-xs text-theme-secondary max-w-md mt-1">
          No valid instructional video ID is mapped for {title}. Assign one inside Media Manager.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-theme-card border border-theme rounded-sm overflow-hidden flex flex-col group shadow-sm"
    >
      {/* 1. TOP VIDEO HEADER BAR (No external redirect links) */}
      <div className="bg-theme-elevated border-b border-theme px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-accent-solid font-mono-sport text-[10px] font-black uppercase tracking-wider shrink-0">
            <ShieldCheck className="w-3 h-3" />
            In-App Video Lesson
          </span>
          <span className="text-theme-primary font-display font-semibold truncate">
            {title}
          </span>
          {author && (
            <span className="text-theme-muted text-[11px] shrink-0 hidden sm:inline">
              · {author}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {backupVideoId && backupVideoId !== primaryVideoId && (
            <button
              type="button"
              onClick={handleSwitchBackup}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono-sport font-bold text-theme-primary bg-theme-card border border-theme hover:border-accent rounded-xs transition-colors cursor-pointer"
              title="Switch between primary and backup tutorial video inside PROME"
            >
              <ArrowLeftRight className="w-3 h-3 text-accent" />
              <span>{usingBackup ? 'Use Primary Video' : 'Alt Tutorial'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. 16:9 RESPONSIVE EMBED CONTAINER */}
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        {!isPlaying ? (
          <div
            className="absolute inset-0 flex items-center justify-center cursor-pointer group/poster"
            onClick={handleStartPlayback}
          >
            <img
              src={effectivePoster}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover/poster:scale-[1.02]"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (activeVideoId && !target.src.includes('hqdefault')) {
                  target.src = getYouTubeThumbnailUrl(activeVideoId, 'hqdefault');
                }
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/50" />

            <div className="relative z-10 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartPlayback();
                }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full btn-accent flex items-center justify-center shadow-lg group-hover/poster:scale-110 transition-all duration-200 cursor-pointer"
                aria-label={`Play demonstration video for ${title}`}
              >
                <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current translate-x-0.5" />
              </button>
              <div className="text-center px-4">
                <div className="text-xs sm:text-sm font-bold text-white font-display tracking-wider uppercase drop-shadow-md">
                  Play Tutorial Inside PROME
                </div>
                <div className="text-[11px] font-mono-sport mt-0.5" style={{ color: 'var(--accent)' }}>
                  16:9 Embedded Player · Stay on Page
                </div>
              </div>
            </div>

            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono-sport text-white/85">
              <span className="flex items-center gap-1.5 bg-black/75 px-2.5 py-1 rounded-xs">
                <Clock className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                {durationMinutes} min drill
              </span>
              <span className="bg-black/75 px-2.5 py-1 rounded-xs font-bold" style={{ color: 'var(--accent)' }}>
                PROME Video Engine
              </span>
            </div>
          </div>
        ) : (
          <>
            {isLoading && (
              <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-10 gap-3">
                <PromeLogo size="sm" />
                <div className="w-8 h-8 border-2 border-white/20 border-t-[var(--accent)] rounded-full animate-spin" />
                <span className="text-xs font-mono-sport text-white uppercase tracking-wider">
                  Initializing Embedded Stream...
                </span>
              </div>
            )}

            {errorDetail ? (
              <div className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-center p-6 text-center z-20">
                <AlertTriangle className="w-10 h-10 text-amber-400 mb-2" />
                <h4 className="text-sm font-bold text-white font-display uppercase">
                  Embedded Video Unavailable
                </h4>
                <p className="text-xs text-zinc-300 max-w-md mt-1 mb-4 leading-relaxed">
                  {errorDetail}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleStartPlayback}
                    className="px-4 py-2 btn-accent text-xs font-mono-sport uppercase rounded-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Stream</span>
                  </button>
                  {backupVideoId && backupVideoId !== primaryVideoId && (
                    <button
                      type="button"
                      onClick={handleSwitchBackup}
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 text-xs font-bold font-mono-sport uppercase rounded-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                      <span>{usingBackup ? 'Try Primary Source' : 'Load Backup Video'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      destroyPlayer();
                      setErrorDetail(null);
                      setIsPlaying(false);
                    }}
                    className="px-3 py-2 bg-white/10 text-white text-xs font-mono-sport uppercase rounded-xs hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <div ref={ytHostRef} className="w-full h-full" data-testid="prome-youtube-host" />
            )}
          </>
        )}
      </div>

      {/* 3. TACTICAL CONTROLS & STEP MARKERS */}
      <div className="bg-theme-elevated border-t border-theme p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono-sport uppercase text-theme-muted flex items-center gap-1 mr-1">
              <Gauge className="w-3 h-3 text-accent" />
              Analysis Speed:
            </span>
            {[0.5, 0.75, 1].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => handleSpeedChange(rate)}
                className={`px-2 py-1 text-[11px] font-mono-sport font-bold rounded-xs transition-colors cursor-pointer ${
                  selectedSpeed === rate
                    ? 'bg-accent-solid'
                    : 'bg-theme-card text-theme-secondary border border-theme hover:text-theme-primary'
                }`}
                title={rate === 0.5 ? 'Slow-motion mechanical analysis' : `${rate}x speed`}
              >
                {rate}x {rate === 0.5 && '(Slow-Mo)'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                destroyPlayer();
                setIsPlaying(false);
                setErrorDetail(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono-sport text-theme-secondary hover:text-theme-primary bg-theme-card border border-theme rounded-xs transition-colors cursor-pointer"
              title="Reset player to cover"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono-sport text-theme-secondary hover:text-theme-primary bg-theme-card border border-theme rounded-xs transition-colors cursor-pointer"
              title="Toggle Fullscreen"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        {stepCues.length > 0 && (
          <div className="border-t border-theme-subtle pt-2.5">
            <div className="text-[10px] font-mono-sport uppercase tracking-wider text-theme-muted mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-accent" />
              Drill Execution Milestones
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {stepCues.map((cue, idx) => (
                <button
                  key={cue.step}
                  type="button"
                  onClick={() => handleSeekToCue(idx, cue.timeSeconds)}
                  className={`text-left p-2.5 rounded-xs border transition-all cursor-pointer ${
                    activeCueIndex === idx
                      ? 'border-accent bg-accent-soft text-theme-primary'
                      : 'border-theme bg-theme-card text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono-sport font-bold mb-0.5">
                    <span className="text-accent">PHASE 0{cue.step}</span>
                    <span className="opacity-70">~0:{String(cue.timeSeconds).padStart(2, '0')}</span>
                  </div>
                  <div className="text-[11px] font-medium leading-tight truncate">
                    {cue.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {tips.length > 0 && (
          <div className="bg-theme-card border border-accent rounded-xs px-3 py-2 text-[11px] flex items-start gap-2">
            <span className="text-accent font-bold uppercase font-mono-sport tracking-wider text-[10px] shrink-0 mt-0.5">
              PRO CUE:
            </span>
            <span className="text-theme-secondary">
              {tips[0]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
