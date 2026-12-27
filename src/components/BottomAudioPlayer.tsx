import React from 'react';
import { Pause, Play, Radio, RotateCcw, RotateCw, X, Volume2 } from 'lucide-react';
import type { SavedAudioPosition } from '../lib/storage';

interface BottomAudioPlayerProps {
  track: SavedAudioPosition | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isBuffering: boolean;
  errorMsg: string;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onClose: () => void;
}

function fmt(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const BottomAudioPlayer: React.FC<BottomAudioPlayerProps> = ({
  track,
  isPlaying,
  currentTime,
  duration,
  isBuffering,
  errorMsg,
  onTogglePlay,
  onSeek,
  onClose,
}) => {
  if (!track) return null;

  const isLive = track.type === 'radio';
  const pct = !isLive && duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="fixed bottom-[68px] left-0 right-0 z-40 px-3 md:bottom-4 md:left-auto md:right-6 md:w-[440px]">
      <div className="rounded-2xl bg-[#0F4C3A] text-[#FFFDF9] shadow-2xl border border-[#C9A255]/35 p-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C9A255] text-[#0F4C3A] hover:bg-[#DFC07A] transition active:scale-95"
          >
            {isBuffering ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0F4C3A] border-t-transparent" />
            ) : isPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current translate-x-[-1px]" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              {isLive ? (
                <Radio className="h-3.5 w-3.5 shrink-0 text-[#E8D097]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#E8D097]" />
              )}
              <p className="truncate text-sm font-bold leading-tight">{track.reciterName}</p>
            </div>
            <p className="truncate text-xs text-[#E8D097]/90 mt-0.5">
              {errorMsg || (isLive ? 'بث مباشر متواصل' : `سورة ${track.surahName}`)}
            </p>
          </div>

          {!isLive && (
            <div className="hidden sm:flex items-center gap-1">
              <button
                onClick={() => onSeek(Math.max(0, currentTime - 15))}
                aria-label="رجوع 15 ثانية"
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/10 transition"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                onClick={() => onSeek(Math.min(duration || currentTime + 15, currentTime + 15))}
                aria-label="تقديم 15 ثانية"
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/10 transition"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            onClick={onClose}
            aria-label="إغلاق المشغل"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isLive && (
          <div className="mt-2.5 flex items-center gap-2 text-[11px] text-white/80 tabular-nums">
            <span>{fmt(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-[#C9A255]"
              aria-label="موضع التشغيل"
              style={{
                background: `linear-gradient(to left, #C9A255 ${pct}%, rgba(255,255,255,0.2) ${pct}%)`,
              }}
            />
            <span>{fmt(duration)}</span>
          </div>
        )}
      </div>
    </div>
  );
};
