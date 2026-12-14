import { useRef, useState } from 'react';
import { Music, Pause, Play, Square, Volume2 } from 'lucide-react';
import melodyMp3Url from '../assets/media/melody_ambient.mp3';
import albumCoverUrl from '../assets/media/melody_album_cover.jpg';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MelodyPlayerPreview() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<'Ready to play' | 'Playing' | 'Paused' | 'Stopped'>('Ready to play');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(24);
  const [volume, setVolume] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const handlePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(null);
    audio.muted = false;
    audio.volume = volume;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setStatus('Playing');
        })
        .catch(() => {
          setStatus('Ready to play');
          setAudioError('Audio playback was blocked. Tap Play again or check device volume.');
        });
    } else {
      setStatus('Playing');
    }
  };

  const handlePause = () => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    audio.pause();
    setStatus('Paused');
  };

  const handleStop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setCurrentTime(0);
    setStatus('Stopped');
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    if (audioRef.current) {
      audioRef.current.volume = nextVolume;
      audioRef.current.muted = nextVolume === 0;
    }
  };

  const isPlaying = status === 'Playing';
  const canStop = status === 'Playing' || status === 'Paused';
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="w-full max-w-[420px]" aria-label="Melody Player">
      <audio
        ref={audioRef}
        src={melodyMp3Url}
        preload="auto"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setStatus('Playing')}
        onPause={(e) => {
          if (!e.currentTarget.ended && e.currentTarget.currentTime > 0) {
            setStatus((prev) => (prev === 'Stopped' ? 'Stopped' : 'Paused'));
          }
        }}
        onEnded={() => {
          setStatus('Ready to play');
          setCurrentTime(0);
          if (audioRef.current) audioRef.current.currentTime = 0;
        }}
        onError={() => {
          setAudioError('Unable to load audio file.');
          setStatus('Ready to play');
        }}
      />

      {/* App Header Row */}
      <div className="mb-4 flex items-center justify-between px-1 text-xs">
        <div className="flex items-center gap-2 text-[#6E5A8A]">
          <Music className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <span className="font-medium tracking-wider uppercase">Melody Player</span>
        </div>
        <span className="font-medium text-[#3B146E]">{status}</span>
      </div>

      {/* Main White Player Card */}
      <div className="rounded-[28px] border border-[#E3D8F5] bg-white p-6 shadow-[0_18px_40px_-18px_rgba(59,20,110,0.22)]">
        {/* Square Album Cover */}
        <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-[#EDE7FA] via-[#DDD1F4] to-[#6D28D9]/20 shadow-sm">
          {!imgError ? (
            <img
              src={albumCoverUrl}
              alt="Lavender Twilight album cover artwork"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <Music className="h-12 w-12 text-[#6D28D9]" aria-hidden="true" />
              <span className="mt-2 text-xs font-medium text-[#3B146E]">Lavender Twilight</span>
            </div>
          )}
        </div>

        {/* Track Metadata */}
        <div className="mt-6 text-center">
          <h1 className="font-display truncate text-2xl font-bold text-[#240A47]">
            Lavender Twilight
          </h1>
          <p className="mt-1 truncate text-sm font-medium text-[#6D28D9]">
            Melody Studio Ensemble
          </p>
          <p className="mt-0.5 truncate text-xs text-[#6E5A8A]">
            Velvet Nocturnes · Instrumental
          </p>
        </div>

        {audioError && (
          <p role="alert" className="mt-3 text-center text-xs font-medium text-red-600">
            {audioError}
          </p>
        )}

        {/* SeekBar & Duration */}
        <div className="mt-6">
          <input
            type="range"
            min={0}
            max={duration || 24}
            step={0.1}
            value={currentTime}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            aria-label="Audio playback progress"
            className="lavender-slider w-full"
            style={{
              background: `linear-gradient(to right, #6D28D9 0%, #3B146E ${pct}%, #D8CEF0 ${pct}%, #D8CEF0 100%)`,
            }}
          />
          <div className="mt-2 flex items-center justify-between font-mono text-xs tabular-nums">
            <span className="text-[#3B146E]">{formatTime(currentTime)}</span>
            <span className="text-[#6E5A8A]">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Transport Controls: Pause, Play, Stop */}
        <div className="mt-6 flex items-center justify-center gap-7">
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handlePause}
              disabled={!isPlaying}
              aria-label="Pause audio"
              className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E3D8F5] bg-[#EAE2F8] text-[#3B146E] transition-all hover:bg-[#DDD1F4] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
            </button>
            <span className="mt-1.5 text-[11px] text-[#6E5A8A]">Pause</span>
          </div>

          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handlePlay}
              disabled={isPlaying}
              aria-label="Play audio"
              className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-br from-[#6D28D9] to-[#240A47] text-white shadow-[0_10px_22px_rgba(59,20,110,0.35)] transition-all hover:opacity-95 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-65"
            >
              <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden="true" />
            </button>
            <span className="mt-1.5 text-xs font-medium text-[#3B146E]">Play</span>
          </div>

          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handleStop}
              disabled={!canStop}
              aria-label="Stop audio"
              className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E3D8F5] bg-[#EAE2F8] text-[#3B146E] transition-all hover:bg-[#DDD1F4] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
            </button>
            <span className="mt-1.5 text-[11px] text-[#6E5A8A]">Stop</span>
          </div>
        </div>

        {/* Volume Slider */}
        <div className="mt-6 flex items-center gap-3 border-t border-[#F0E9FC] pt-4">
          <Volume2 className="h-4 w-4 shrink-0 text-[#6E5A8A]" aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
            aria-label="Volume"
            className="lavender-slider w-full"
            style={{
              background: `linear-gradient(to right, #6D28D9 0%, #3B146E ${volume * 100}%, #D8CEF0 ${volume * 100}%, #D8CEF0 100%)`,
            }}
          />
          <span className="w-8 text-right font-mono text-[11px] text-[#6E5A8A] tabular-nums">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}
