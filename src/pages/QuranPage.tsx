import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Headphones,
  List,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  Share2,
  X,
  Check,
} from 'lucide-react';
import {
  type CachedSurah,
  type QuranAyah,
  JUZ_START_SURAH,
  SURAHS_META,
  downloadFullQuranOffline,
  fetchSurah,
  getCachedSurahCount,
} from '../lib/quranService';
import { RECITERS, getCleanReciterName, getReciterAudioUrl } from '../data/reciters';
import { ReciterAvatar } from '../components/ReciterAvatar';
import type { AppSettings, SavedAudioPosition, SavedBookmark } from '../lib/storage';
import type { ShareCardPayload } from '../lib/cardGenerator';

interface QuranPageProps {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  onShareCard: (payload: ShareCardPayload) => void;
  currentTrack: SavedAudioPosition | null;
  isPlaying: boolean;
  onPlayTrack: (track: SavedAudioPosition, restart?: boolean) => void;
  onTogglePlay: () => void;
}

export const QuranPage: React.FC<QuranPageProps> = ({
  settings,
  updateSettings,
  onShareCard,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onTogglePlay,
}) => {
  const [surahNum, setSurahNum] = useState(settings.lastSurah || 1);
  const [surahData, setSurahData] = useState<CachedSurah | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAyah, setSelectedAyah] = useState<QuranAyah | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'surahs' | 'juz' | 'bookmarks'>('surahs');
  const [search, setSearch] = useState('');
  const [cachedCount, setCachedCount] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [dlProgress, setDlProgress] = useState('');
  const [selectedReciterId, setSelectedReciterId] = useState(RECITERS[0].id);
  const [reciterPickerOpen, setReciterPickerOpen] = useState(false);
  const [reciterSearch, setReciterSearch] = useState('');

  useEffect(() => {
    getCachedSurahCount().then(setCachedCount);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSelectedAyah(null);
    updateSettings({ lastSurah: surahNum });

    fetchSurah(surahNum)
      .then((data) => {
        if (!active) return;
        setSurahData(data);
        getCachedSurahCount().then(setCachedCount);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'تعذر تحميل السورة');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [surahNum]);

  const meta = useMemo(
    () => SURAHS_META.find((s) => s.number === surahNum) || SURAHS_META[0],
    [surahNum]
  );

  const activeReciter = useMemo(
    () => RECITERS.find((r) => r.id === selectedReciterId) || RECITERS[0],
    [selectedReciterId]
  );

  const trackSurahNum = activeReciter.directAudioUrl ? 0 : surahNum;
  const isThisSurahPlaying =
    currentTrack?.type === 'reciter' &&
    currentTrack.reciterId === activeReciter.id &&
    currentTrack.surahNumber === trackSurahNum;

  const handlePlayCurrentSurah = () => {
    if (isThisSurahPlaying) {
      onTogglePlay();
      return;
    }
    onPlayTrack(
      {
        type: 'reciter',
        reciterId: activeReciter.id,
        reciterName: activeReciter.name,
        surahNumber: trackSurahNum,
        surahName: activeReciter.directAudioLabel || meta.name,
        url: getReciterAudioUrl(activeReciter, surahNum),
        currentTime: 0,
        duration: 0,
        updatedAt: Date.now(),
      },
      true
    );
  };

  const filteredSurahs = useMemo(() => {
    const q = search.trim();
    if (!q) return SURAHS_META;
    return SURAHS_META.filter((s) => s.name.includes(q) || String(s.number) === q);
  }, [search]);

  const filteredReciters = useMemo(() => {
    const q = reciterSearch.trim();
    if (!q) return RECITERS;
    return RECITERS.filter((r) => r.name.includes(q) || getCleanReciterName(r.name).includes(q));
  }, [reciterSearch]);

  const handleDownloadAll = async () => {
    if (downloading) return;
    setDownloading(true);
    setDlProgress('جارٍ بدء تحميل المصحف الشريف والتفسير...');
    const ok = await downloadFullQuranOffline((step, total) => {
      const labels = [
        'جارٍ الاتصال بخادم المصحف...',
        'تم جلب نص المصحف العثماني والتفسير الميسر...',
        'جارٍ الحفظ في ذاكرة الهاتف (أوفلاين)...',
        'اكتمل الحفظ — المصحف يعمل الآن بدون إنترنت بالكامل!',
      ];
      setDlProgress(labels[Math.min(step, total) - 1] || '');
    });
    setDownloading(false);
    if (ok) setCachedCount(114);
    else setDlProgress('تعذر التحميل الكامل. تحقق من الاتصال وحاول مرة أخرى.');
  };

  const handleToggleBookmark = (ayah: QuranAyah) => {
    const exists = settings.bookmarks.some(
      (b) => b.surahNumber === surahNum && b.ayahNumber === ayah.numberInSurah
    );
    let next: SavedBookmark[];
    if (exists) {
      next = settings.bookmarks.filter(
        (b) => !(b.surahNumber === surahNum && b.ayahNumber === ayah.numberInSurah)
      );
    } else {
      next = [
        {
          surahNumber: surahNum,
          surahName: meta.name,
          ayahNumber: ayah.numberInSurah,
          textSnippet: ayah.text.slice(0, 80),
          savedAt: new Date().toLocaleDateString('en-GB'),
        },
        ...settings.bookmarks,
      ];
    }
    updateSettings({ bookmarks: next });
  };

  const isSelectedBookmarked = selectedAyah
    ? settings.bookmarks.some(
        (b) => b.surahNumber === surahNum && b.ayahNumber === selectedAyah.numberInSurah
      )
    : false;

  const stripBasmala = (ayah: QuranAyah, index: number) => {
    if (index === 0 && surahNum !== 1 && surahNum !== 9) {
      return ayah.text.replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\s*/, '');
    }
    return ayah.text;
  };

  return (
    <div className="space-y-4 pb-16">
      {/* Mushaf Top Toolbar + Inline Reciter Player Strip */}
      <div className="rounded-3xl bg-[#FFFDF8] p-3.5 sm:p-4 shadow-sm border-2 border-[#C59B43]/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setDrawerOpen(true)}
              className="emerald-raised-btn flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold text-[#FCE8B2] whitespace-nowrap cursor-pointer"
            >
              <List className="h-4 w-4" />
              الفهرس
            </button>
            <div>
              <p className="font-display text-lg font-bold text-[#0B4A38] leading-tight">
                سورة {meta.name}
              </p>
              <p className="text-[11px] text-[#4C5F57]">
                الجزء {meta.juz} · {meta.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {meta.ayahCount} آية
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Font zoom */}
            <div className="flex items-center rounded-xl bg-[#F2E9D6] p-1">
              <button
                onClick={() =>
                  updateSettings({ quranFontSize: Math.max(18, settings.quranFontSize - 2) })
                }
                aria-label="تصغير الخط"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0B4A38] hover:bg-white transition"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-2 text-xs font-bold text-[#0B4A38] tabular-nums">
                {settings.quranFontSize}
              </span>
              <button
                onClick={() =>
                  updateSettings({ quranFontSize: Math.min(42, settings.quranFontSize + 2) })
                }
                aria-label="تكبير الخط"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0B4A38] hover:bg-white transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Offline Download Button */}
            {cachedCount < 114 ? (
              <button
                onClick={handleDownloadAll}
                disabled={downloading}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C59B43]/50 bg-[#FAF4E5] px-3 text-xs font-bold text-[#0B4A38] hover:bg-[#EFE3C8] transition disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                {downloading ? 'جارٍ الحفظ...' : `أوفلاين (${cachedCount}/114)`}
              </button>
            ) : (
              <span className="flex items-center gap-1 text-xs font-bold text-[#0B4A38] px-2">
                <Check className="h-4 w-4" />
                محفوظ كاملاً
              </span>
            )}
          </div>
        </div>

        {/* Inline Reciter Playback Strip with Clean Name + Avatar + Search Picker! */}
        <div className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-l from-[#0B4A38] via-[#105F48] to-[#08382B] px-3 py-2.5 text-white border border-[#E6C77A]/40">
          <button
            onClick={handlePlayCurrentSurah}
            aria-label={isThisSurahPlaying && isPlaying ? 'إيقاف التلاوة' : 'تشغيل السورة بصوت القارئ'}
            className="gold-metallic-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#0B3326] hover:brightness-105 transition cursor-pointer"
          >
            {isThisSurahPlaying && isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current translate-x-[-1px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setReciterSearch('');
              setReciterPickerOpen(true);
            }}
            className="flex flex-1 min-w-0 items-center gap-2.5 rounded-xl bg-white/10 hover:bg-white/15 px-2.5 py-1.5 border border-[#E6C77A]/35 transition cursor-pointer text-right"
          >
            <ReciterAvatar name={activeReciter.name} color={activeReciter.color} size="sm" />
            <span className="truncate text-sm font-bold text-[#FFFDF9] flex-1">
              {getCleanReciterName(activeReciter.name)}
            </span>
            <Search className="h-4 w-4 text-[#FCE6AA] shrink-0" />
          </button>

          <Headphones className="h-4 w-4 text-[#FCE6AA] shrink-0 hidden sm:block" />
        </div>
      </div>

      {dlProgress && (
        <div className="rounded-xl bg-[#E6F0EC] px-4 py-2 text-xs font-medium text-[#0B4A38] text-center">
          {dlProgress}
        </div>
      )}

      {/* Authentic Ornate Parchment Mushaf Page (Matches Reference!) */}
      <article className="mushaf-parchment mx-auto max-w-4xl rounded-[28px] border-[5px] border-[#C59B43]/75 p-2 sm:p-4 relative">
        <div className="rounded-[20px] border-2 border-[#B3872E]/65 p-5 sm:p-10 relative">
          {/* Corner geometric gold squares */}
          <span aria-hidden="true" className="absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-[#9E721D]" />
          <span aria-hidden="true" className="absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-[#9E721D]" />
          <span aria-hidden="true" className="absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-[#9E721D]" />
          <span aria-hidden="true" className="absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-[#9E721D]" />

          {/* Ornate Surah Cartouche Banner */}
          <header className="relative mb-6 flex flex-col items-center text-center">
            <div className="relative w-full max-w-lg rounded-2xl border-2 border-[#B3872E] bg-gradient-to-l from-[#E8D092]/35 via-[#FFF8E4] to-[#E8D092]/35 py-3 px-8 shadow-inner">
              <span aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B3872E] text-sm">
                ✦
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B4A38]">
                سُورَةُ {meta.name}
              </h1>
              <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B3872E] text-sm">
                ✦
              </span>
            </div>

            {surahNum !== 1 && surahNum !== 9 && (
              <div className="mt-4 rounded-full border border-[#B3872E]/55 bg-[#FFF8E6]/85 px-7 py-2 shadow-sm">
                <p className="font-quran text-2xl sm:text-3xl text-[#14251E]">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              </div>
            )}
          </header>

          {/* Quran Uthmani Text Body */}
          {loading ? (
            <div className="py-16 text-center text-sm text-[#4C5F57]">
              جارٍ فتح سورة {meta.name}...
            </div>
          ) : error ? (
            <div className="py-14 text-center space-y-3">
              <p className="text-sm font-medium text-[#7C3A21]">{error}</p>
              <button
                onClick={() => setSurahNum(1)}
                className="rounded-xl bg-[#0B4A38] px-4 py-2 text-xs font-bold text-white"
              >
                العودة لسورة الفاتحة (متوفرة أوفلاين)
              </button>
            </div>
          ) : (
            <div
              className="relative font-quran text-center sm:text-justify text-[#14231D] leading-[2.55]"
              style={{ fontSize: `${settings.quranFontSize}px` }}
              dir="rtl"
            >
              {surahData?.ayahs.map((ayah, idx) => {
                const isSelected = selectedAyah?.number === ayah.number;
                const isBookmarked = settings.bookmarks.some(
                  (b) => b.surahNumber === surahNum && b.ayahNumber === ayah.numberInSurah
                );
                return (
                  <button
                    key={ayah.number}
                    type="button"
                    onClick={() => setSelectedAyah(isSelected ? null : ayah)}
                    className={`inline text-right rounded-lg px-0.5 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B4A38]/14 text-[#0B4A38]'
                        : isBookmarked
                        ? 'bg-[#C59B43]/22'
                        : 'hover:bg-[#C59B43]/14'
                    }`}
                  >
                    <span>{stripBasmala(ayah, idx)}</span>{' '}
                    <span
                      className="inline-flex items-center justify-center font-sans text-[0.48em] font-extrabold text-[#5E4110] mx-1 min-w-[1.65em] h-[1.65em] px-1 rounded-full border-2 border-[#B88B30] bg-gradient-to-b from-[#FFF7DC] to-[#EAD193] align-middle shadow-sm"
                      aria-label={`آية ${ayah.numberInSurah}`}
                    >
                      {ayah.numberInSurah}
                    </span>{' '}
                  </button>
                );
              })}
            </div>
          )}

          <p className="relative mt-6 text-center text-xs text-[#5B4D35]">
            اضغط على أي آية لعرض تفسيرها الميسر فوراً أو مشاركتها ككارت ذهبي أنيق
          </p>

          {/* Prev / Next Surah Footer */}
          <footer className="relative mt-6 flex items-center justify-between border-t border-[#B3872E]/35 pt-4">
            <button
              disabled={surahNum <= 1}
              onClick={() => setSurahNum((n) => Math.max(1, n - 1))}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#EFE2C6] px-4 py-2 text-xs font-bold text-[#0B4A38] disabled:opacity-40 hover:bg-[#E4D1AA] transition"
            >
              <ChevronRight className="h-4 w-4" />
              السورة السابقة
            </button>
            <span className="text-xs font-bold text-[#5E4110] tabular-nums">
              صفحة {meta.page} · {surahNum} / 114
            </span>
            <button
              disabled={surahNum >= 114}
              onClick={() => setSurahNum((n) => Math.min(114, n + 1))}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#EFE2C6] px-4 py-2 text-xs font-bold text-[#0B4A38] disabled:opacity-40 hover:bg-[#E4D1AA] transition"
            >
              السورة التالية
              <ChevronLeft className="h-4 w-4" />
            </button>
          </footer>
        </div>
      </article>

      {/* Instant Tafseer Bottom Panel */}
      {selectedAyah && (
        <div className="fixed bottom-[72px] left-3 right-3 z-40 mx-auto max-w-3xl rounded-3xl bg-[#FFFDF8] p-5 shadow-2xl border-2 border-[#C59B43] md:bottom-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#9A6F20]">
                التفسير الميسر · سورة {meta.name} — الآية {selectedAyah.numberInSurah}
              </p>
              <p className="mt-1.5 font-quran text-xl leading-relaxed text-[#0B4A38]">
                ﴿{selectedAyah.text}﴾
              </p>
            </div>
            <button
              onClick={() => setSelectedAyah(null)}
              aria-label="إغلاق التفسير"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-[#F2E9D6]"
            >
              <X className="h-5 w-5 text-[#4C5F57]" />
            </button>
          </div>
          <p className="mt-2.5 text-sm leading-7 text-[#14251E] max-h-28 overflow-y-auto">
            {selectedAyah.tafseer}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() =>
                onShareCard({
                  kicker: `سورة ${meta.name} · آية ${selectedAyah.numberInSurah}`,
                  mainText: `﴿${selectedAyah.text}﴾`,
                  subText: selectedAyah.tafseer,
                  isQuran: true,
                  theme: 'emerald',
                })
              }
              className="emerald-raised-btn flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold text-[#FCE8B2]"
            >
              <Share2 className="h-4 w-4" />
              مشاركة الآية والتفسير ككارت فاخر
            </button>
            <button
              onClick={() => handleToggleBookmark(selectedAyah)}
              className={`flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition ${
                isSelectedBookmarked
                  ? 'bg-[#C59B43]/30 text-[#0B4A38]'
                  : 'bg-[#F2E9D6] text-[#4C5F57] hover:text-[#0B4A38]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSelectedBookmarked ? 'fill-current' : ''}`} />
              {isSelectedBookmarked ? 'إزالة العلامة' : 'حفظ العلامة'}
            </button>
          </div>
        </div>
      )}

      {/* Side Index Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="h-full w-full max-w-sm bg-[#FFFDF8] p-5 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#0B4A38]/10 pb-3">
              <h3 className="font-display text-xl font-bold text-[#0B4A38]">فهرس المصحف</h3>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق الفهرس"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#F2E9D6]"
              >
                <X className="h-5 w-5 text-[#4C5F57]" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-[#F2E9D6] p-1">
              <button
                onClick={() => setDrawerTab('surahs')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  drawerTab === 'surahs' ? 'bg-[#0B4A38] text-[#FCE6AA]' : 'text-[#4C5F57]'
                }`}
              >
                السور (114)
              </button>
              <button
                onClick={() => setDrawerTab('juz')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  drawerTab === 'juz' ? 'bg-[#0B4A38] text-[#FCE6AA]' : 'text-[#4C5F57]'
                }`}
              >
                الأجزاء (30)
              </button>
              <button
                onClick={() => setDrawerTab('bookmarks')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  drawerTab === 'bookmarks' ? 'bg-[#0B4A38] text-[#FCE6AA]' : 'text-[#4C5F57]'
                }`}
              >
                العلامات ({settings.bookmarks.length})
              </button>
            </div>

            {drawerTab === 'surahs' && (
              <div className="relative mt-3">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4C5F57]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث باسم السورة أو رقمها..."
                  className="w-full rounded-xl bg-[#FAF4E5] border border-[#C59B43]/35 py-2.5 pr-9 pl-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4A38]/25"
                />
              </div>
            )}

            <div className="mt-3 flex-1 overflow-y-auto space-y-1.5 pl-1">
              {drawerTab === 'surahs' &&
                filteredSurahs.map((s) => (
                  <button
                    key={s.number}
                    onClick={() => {
                      setSurahNum(s.number);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-right transition ${
                      s.number === surahNum
                        ? 'bg-[#0B4A38] text-white'
                        : 'bg-[#FAF4E5] hover:bg-[#E6F0EC] text-[#14251E]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                          s.number === surahNum
                            ? 'bg-white/15 text-[#FCE6AA]'
                            : 'bg-[#EFE3C8] text-[#0B4A38]'
                        }`}
                      >
                        {s.number}
                      </span>
                      <div>
                        <p className="font-display text-base font-bold leading-tight">{s.name}</p>
                        <p className={`text-[11px] ${s.number === surahNum ? 'text-white/75' : 'text-[#4C5F57]'}`}>
                          {s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {s.ayahCount} آية
                        </p>
                      </div>
                    </div>
                    <span className={`text-[11px] tabular-nums ${s.number === surahNum ? 'text-[#FCE6AA]' : 'text-[#4C5F57]'}`}>
                      ص {s.page}
                    </span>
                  </button>
                ))}

              {drawerTab === 'juz' &&
                JUZ_START_SURAH.map((j) => (
                  <button
                    key={j.juz}
                    onClick={() => {
                      setSurahNum(j.surah);
                      setDrawerOpen(false);
                    }}
                    className="w-full flex items-center justify-between rounded-xl bg-[#FAF4E5] hover:bg-[#E6F0EC] px-3.5 py-3 text-right transition"
                  >
                    <span className="text-sm font-bold text-[#0B4A38]">{j.name}</span>
                    <span className="text-xs text-[#4C5F57]">
                      {SURAHS_META[j.surah - 1]?.name}
                    </span>
                  </button>
                ))}

              {drawerTab === 'bookmarks' && (
                <>
                  {settings.bookmarks.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#4C5F57]">
                      لا توجد علامات محفوظة بعد. اضغط على أي آية واضغط «حفظ العلامة».
                    </p>
                  ) : (
                    settings.bookmarks.map((b, i) => (
                      <button
                        key={`${b.surahNumber}-${b.ayahNumber}-${i}`}
                        onClick={() => {
                          setSurahNum(b.surahNumber);
                          setDrawerOpen(false);
                        }}
                        className="w-full rounded-xl bg-[#FAF4E5] hover:bg-[#E6F0EC] p-3 text-right transition"
                      >
                        <p className="text-xs font-bold text-[#0B4A38]">
                          سورة {b.surahName} · آية {b.ayahNumber}
                        </p>
                        <p className="mt-1 truncate font-quran text-base text-[#14251E]">
                          {b.textSnippet}
                        </p>
                      </button>
                    ))
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Searchable Clean Reciter Picker Sheet (Avatar + Clean Name ONLY, zero extras!) */}
      {reciterPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setReciterPickerOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[82vh] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF8] p-5 shadow-2xl border-2 border-[#C59B43]/45 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-2xl font-bold text-[#0B4A38]">
                اختر القارئ
              </h3>
              <button
                onClick={() => setReciterPickerOpen(false)}
                aria-label="إغلاق"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F2E9D6]"
              >
                <X className="h-5 w-5 text-[#4C5F57]" />
              </button>
            </div>

            <div className="relative mb-3">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0B4A38]/60" />
              <input
                type="text"
                autoFocus
                value={reciterSearch}
                onChange={(e) => setReciterSearch(e.target.value)}
                placeholder="ابحث باسم القارئ..."
                className="w-full min-h-[46px] rounded-2xl bg-[#FAF4E5] border-2 border-[#C59B43]/40 pr-10 pl-4 text-sm font-bold text-[#0B4A38] focus:outline-none focus:ring-2 focus:ring-[#0B4A38]/25"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pl-1">
              {filteredReciters.map((r) => {
                const selected = r.id === selectedReciterId;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setSelectedReciterId(r.id);
                      setReciterPickerOpen(false);
                      onPlayTrack(
                        {
                          type: 'reciter',
                          reciterId: r.id,
                          reciterName: getCleanReciterName(r.name),
                          surahNumber: r.directAudioUrl ? 0 : surahNum,
                          surahName: r.directAudioLabel || meta.name,
                          url: getReciterAudioUrl(r, surahNum),
                          currentTime: 0,
                          duration: 0,
                          updatedAt: Date.now(),
                        },
                        true
                      );
                    }}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-right transition cursor-pointer ${
                      selected
                        ? 'bg-gradient-to-l from-[#0B4A38] to-[#136E52] text-[#FCE8B2] shadow'
                        : 'bg-[#FAF4E5]/80 hover:bg-[#E6F0EC] text-[#0B4A38]'
                    }`}
                  >
                    <ReciterAvatar name={r.name} color={r.color} size="sm" />
                    <span className="truncate text-base font-bold flex-1">
                      {getCleanReciterName(r.name)}
                    </span>
                    {selected && <Check className="h-4 w-4 text-[#FCE8B2] shrink-0" />}
                  </button>
                );
              })}

              {filteredReciters.length === 0 && (
                <p className="py-10 text-center text-sm text-[#4C5F57]">
                  لم يتم العثور على قارئ بهذا الاسم.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
