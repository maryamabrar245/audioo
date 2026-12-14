import { useEffect, useRef, useState } from 'react';
import { Leaf, Pause, Play, RotateCcw } from 'lucide-react';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function NatureMomentsPreview() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState<'Ready' | 'Playing' | 'Paused' | 'Completed'>('Ready');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(17);
  const [showController, setShowController] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onLoaded = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
      }
    };
    const onTime = () => setCurrentTime(video.currentTime);
    const onPlay = () => {
      setIsPlaying(true);
      setStatus('Playing');
    };
    const onPause = () => {
      setIsPlaying(false);
      if (!video.ended) {
        setStatus(video.currentTime > 0 ? 'Paused' : 'Ready');
      }
    };
    const onEnded = () => {
      setIsPlaying(false);
      setStatus('Completed');
    };

    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('timeupdate', onTime);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);

    return () => {
      video.removeEventListener('loadedmetadata', onLoaded);
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onEnded);
    };
  }, []);

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) video.currentTime = 0;
      void video.play();
    } else {
      video.pause();
    }
  };

  const seekBy = (delta: number) => {
    const video = videoRef.current;
    if (!video) return;
    const next = Math.max(0, Math.min(duration, video.currentTime + delta));
    video.currentTime = next;
    setCurrentTime(next);
  };

  const handleSeek = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value;
    setCurrentTime(value);
  };

  const handleRestart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setCurrentTime(0);
    void video.play();
  };

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="w-full max-w-[720px]" aria-label="Nature Moments Video Player">
      {/* Title & Subtitle */}
      <div>
        <div className="flex items-center gap-2.5">
          <Leaf className="h-5 w-5 text-[#40916C]" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#F5F0E6] sm:text-4xl">
            Nature Moments
          </h1>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[#D5CCB9]">
          Cascading waterfalls, alpine rivers, and sunlit emerald forest streams
        </p>
      </div>

      {/* Responsive 16:9 VideoView + MediaController Overlay */}
      <div
        className="group relative mt-5 aspect-video w-full overflow-hidden rounded-[20px] border border-[#254435] bg-[#050A07] shadow-[0_20px_44px_rgba(0,0,0,0.45)]"
        onMouseEnter={() => setShowController(true)}
        onClick={() => setShowController((prev) => !prev)}
      >
        <video
          ref={videoRef}
          src="/media/nature_moments.mp4"
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />

        {/* MediaController Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-4 pt-6 pb-3 transition-opacity duration-200 ${
            showController || !isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2D6A4F] text-[#F5F0E6] transition-colors hover:bg-[#40916C]"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={duration || 17}
              step={0.1}
              value={currentTime}
              onChange={(e) => handleSeek(parseFloat(e.target.value))}
              aria-label="Video playback progress"
              className="forest-slider w-full"
              style={{
                background: `linear-gradient(to right, #40916C 0%, #40916C ${pct}%, rgba(245,240,230,0.28) ${pct}%, rgba(245,240,230,0.28) 100%)`,
              }}
            />
            <span className="shrink-0 font-mono text-xs text-[#F5F0E6] tabular-nums">
              {formatTime(currentTime)}
            </span>
          </div>
        </div>
      </div>

      {/* Metadata & Quick Controls Card */}
      <div className="mt-4 rounded-[20px] border border-[#254435] bg-[#14261D] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-[#F5F0E6]">
              Emerald Cascade &amp; Valley River
            </h2>
            <p className="mt-0.5 truncate text-xs text-[#9EA89D]">
              1280×720 HD · Stereo Stream Ambience
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs text-[#F5F0E6] tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <p className="mt-2.5 text-xs font-medium text-[#40916C]">{status}</p>

        <p className="mt-2 text-xs leading-relaxed text-[#D5CCB9] sm:text-sm">
          Three seamless woodland scenes featuring a mossy forest waterfall, a mountain river
          valley, and a sunlit cedar stream. Tap the video to toggle controls.
        </p>

        {/* Responsive Quick Controls */}
        <div className="mt-5 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => seekBy(-5)}
            className="h-11 rounded-xl border border-[#254435] bg-[#1A3327] text-xs font-medium text-[#F5F0E6] transition-colors hover:bg-[#234535] active:scale-95 sm:text-sm whitespace-nowrap"
          >
            −5s
          </button>
          <button
            type="button"
            onClick={togglePlayPause}
            className="h-11 rounded-xl bg-[#2D6A4F] text-xs font-medium text-[#F5F0E6] transition-colors hover:bg-[#40916C] active:scale-95 sm:text-sm whitespace-nowrap"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => seekBy(5)}
            className="h-11 rounded-xl border border-[#254435] bg-[#1A3327] text-xs font-medium text-[#F5F0E6] transition-colors hover:bg-[#234535] active:scale-95 sm:text-sm whitespace-nowrap"
          >
            +5s
          </button>
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart video"
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#254435] bg-[#1A3327] text-xs font-medium text-[#D5CCB9] transition-colors hover:bg-[#234535] active:scale-95 sm:text-sm whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restart</span>
          </button>
        </div>
      </div>
    </div>
  );
}
