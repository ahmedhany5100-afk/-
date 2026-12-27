import React, { useMemo, useState } from 'react';
import { Pause, Play, Radio, Search } from 'lucide-react';
import {
  QURAN_RADIO_STATIONS,
  RECITERS,
  getCleanReciterName,
  getReciterAudioUrl,
  type RadioStation,
  type Reciter,
} from '../data/reciters';
import { SURAHS_META } from '../lib/quranService';
import type { SavedAudioPosition } from '../lib/storage';
import { ReciterAvatar } from '../components/ReciterAvatar';

interface RecitersPageProps {
  currentTrack: SavedAudioPosition | null;
  isPlaying: boolean;
  onPlayTrack: (track: SavedAudioPosition, restart?: boolean) => void;
  onTogglePlay: () => void;
  mode?: 'all' | 'radio';
}

export const RecitersPage: React.FC<RecitersPageProps> = ({
  currentTrack,
  isPlaying,
  onPlayTrack,
  onTogglePlay,
  mode = 'all',
}) => {
  const [search, setSearch] = useState('');
  const [selectedSurah, setSelectedSurah] = useState(1);

  const filteredReciters = useMemo(() => {
    const q = search.trim();
    if (!q) return RECITERS;
    return RECITERS.filter(
      (r) =>
        r.name.includes(q) ||
        getCleanReciterName(r.name).includes(q) ||
        r.country.includes(q)
    );
  }, [search]);

  const activeSurahMeta = SURAHS_META[selectedSurah - 1] || SURAHS_META[0];

  const handleReciterClick = (reciter: Reciter) => {
    const trackSurahNum = reciter.directAudioUrl ? 0 : selectedSurah;
    const cleanName = getCleanReciterName(reciter.name);
    if (
      currentTrack?.type === 'reciter' &&
      currentTrack.reciterId === reciter.id &&
      currentTrack.surahNumber === trackSurahNum
    ) {
      onTogglePlay();
      return;
    }
    onPlayTrack(
      {
        type: 'reciter',
        reciterId: reciter.id,
        reciterName: cleanName,
        surahNumber: trackSurahNum,
        surahName: reciter.directAudioLabel || activeSurahMeta.name,
        url: getReciterAudioUrl(reciter, selectedSurah),
        currentTime: 0,
        duration: 0,
        updatedAt: Date.now(),
      },
      true
    );
  };

  const handleRadioClick = (station: RadioStation) => {
    if (currentTrack?.type === 'radio' && currentTrack.reciterId === station.id) {
      onTogglePlay();
      return;
    }
    onPlayTrack(
      {
        type: 'radio',
        reciterId: station.id,
        reciterName: station.name,
        surahNumber: 0,
        surahName: 'بث مباشر',
        url: station.url,
        currentTime: 0,
        duration: 0,
        updatedAt: Date.now(),
      },
      true
    );
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Live Quran Radio Section */}
      <section className="luminous-emerald rounded-[30px] p-5 sm:p-6 text-[#FFFDF9] border-2 border-[#E6C77A]/55">
        <div className="flex items-center gap-2.5">
          <Radio className="h-5 w-5 text-[#FCE6AA]" />
          <div>
            <h1 className="gold-embossed-text font-display text-2xl sm:text-3xl font-bold">
              إذاعة القرآن الكريم
            </h1>
            <p className="text-xs text-[#E2ECE7]">بث مباشر متواصل على مدار الساعة</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QURAN_RADIO_STATIONS.map((station) => {
            const active =
              currentTrack?.type === 'radio' && currentTrack.reciterId === station.id;
            return (
              <button
                key={station.id}
                onClick={() => handleRadioClick(station)}
                className={`flex items-center gap-3 rounded-2xl p-3.5 text-right transition cursor-pointer border ${
                  active
                    ? 'bg-gradient-to-l from-[#F6E09E] to-[#D9B155] text-[#0B3326] border-[#FFF3C4] shadow-lg'
                    : 'bg-white/10 text-white border-[#E6C77A]/20 hover:bg-white/16'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    active ? 'bg-[#0B4A38] text-[#FCE6AA]' : 'bg-white/15 text-[#FCE6AA]'
                  }`}
                >
                  {active && isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 fill-current translate-x-[-1px]" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold leading-snug">{station.name}</p>
                  <p
                    className={`truncate text-[11px] ${
                      active ? 'text-[#0B3326]/80' : 'text-white/75'
                    }`}
                  >
                    {station.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clean Reciters Directory with Search Bar & Ornate Medallion Avatars */}
      {mode === 'all' && (
        <section className="rounded-[30px] bg-white p-5 sm:p-6 shadow-md border-2 border-[#C59B43]/35">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="font-display text-2xl font-bold text-[#0B4A38] tabular-nums">
              القراء ({RECITERS.length})
            </h2>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center flex-1 md:max-w-lg">
              {/* Prominent Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0B4A38]/60" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث باسم القارئ..."
                  className="min-h-[44px] w-full rounded-2xl bg-[#FAF4E5] border-2 border-[#C59B43]/40 pr-10 pl-3 text-sm font-bold text-[#0B4A38] focus:outline-none focus:ring-2 focus:ring-[#0B4A38]/25"
                />
              </div>

              {/* Clean Surah Selector */}
              <select
                aria-label="اختيار السورة"
                value={selectedSurah}
                onChange={(e) => setSelectedSurah(Number(e.target.value))}
                className="min-h-[44px] rounded-2xl bg-[#FAF4E5] border-2 border-[#C59B43]/40 px-3 text-sm font-bold text-[#0B4A38] focus:outline-none focus:ring-2 focus:ring-[#0B4A38]/25"
              >
                {SURAHS_META.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {currentTrack && currentTrack.type === 'reciter' && !isPlaying && currentTrack.currentTime > 5 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#E8F4EE] border border-[#0B4A38]/20 px-4 py-3">
              <p className="text-xs font-bold text-[#0B4A38]">
                متابعة: {currentTrack.reciterName} — {currentTrack.surahName}
              </p>
              <button
                onClick={onTogglePlay}
                className="emerald-raised-btn flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-[#FCE8B2] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                استكمال
              </button>
            </div>
          )}

          {/* Reciters Grid: Clean Name ONLY beside sculpted portrait avatar */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredReciters.map((reciter) => {
              const trackSurahNum = reciter.directAudioUrl ? 0 : selectedSurah;
              const isCurrent =
                currentTrack?.type === 'reciter' &&
                currentTrack.reciterId === reciter.id &&
                currentTrack.surahNumber === trackSurahNum;
              const cleanName = getCleanReciterName(reciter.name);
              return (
                <button
                  key={reciter.id}
                  type="button"
                  onClick={() => handleReciterClick(reciter)}
                  className={`flex items-center justify-between gap-3 rounded-2xl p-3 border-2 transition cursor-pointer text-right ${
                    isCurrent
                      ? 'bg-gradient-to-l from-[#0B4A38] to-[#136E52] border-[#E6C77A] text-[#FCE8B2] shadow-lg'
                      : 'bg-[#FAF5E9]/85 border-[#C59B43]/25 hover:border-[#C59B43]/70 hover:bg-[#FFFDF8] text-[#0B4A38]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ReciterAvatar name={reciter.name} color={reciter.color} size="md" />
                    <p className="truncate text-base font-bold">{cleanName}</p>
                  </div>

                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                      isCurrent && isPlaying
                        ? 'gold-metallic-btn text-[#0B3326]'
                        : isCurrent
                        ? 'bg-white/15 text-[#FCE8B2]'
                        : 'bg-[#0B4A38] text-[#FCE8B2]'
                    }`}
                  >
                    {isCurrent && isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current translate-x-[-1px]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredReciters.length === 0 && (
            <p className="py-10 text-center text-sm text-[#4C5F57]">
              لم يتم العثور على قارئ مطابق لبحثك.
            </p>
          )}
        </section>
      )}
    </div>
  );
};
