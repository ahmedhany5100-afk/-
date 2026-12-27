import React, { useEffect, useMemo, useState } from 'react';
import {
  BellOff,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Compass,
  Heart,
  LocateFixed,
  Moon,
  Radio,
  Share2,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  computePrayerTimes,
  getHijriAndGregorianDates,
} from '../lib/prayerTimes';
import {
  PRESET_CITIES,
  type AppSettings,
  type LocationPref,
} from '../lib/storage';
import {
  ADHAN_VOICES,
  SALAWAT_VOICES,
  playAdhan,
  playSalawat,
  stopAdhan,
  stopSalawat,
  subscribeAdhanState,
  subscribeSalawatState,
  triggerBrowserNotification,
  type AdhanVoiceId,
  type SalawatVoiceId,
} from '../lib/audio';
import { PROPHETS_DUAS } from '../data/prophetsDuas';
import { QURAN_RADIO_STATIONS } from '../data/reciters';
import type { ShareCardPayload } from '../lib/cardGenerator';
import { PWAInstallButton } from '../components/PWAInstallButton';

export type HomeQuickTarget = 'qibla' | 'wird' | 'duas' | 'radio' | 'tasbeeh' | 'quran';

interface HomePageProps {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  onShareCard: (payload: ShareCardPayload) => void;
  onNavigate: (target: HomeQuickTarget) => void;
}

const SALAWAT_INTERVALS = [
  { mins: 60, label: 'كل 1 ساعة' },
  { mins: 120, label: 'كل 2 ساعة' },
  { mins: 180, label: 'كل 3 ساعات' },
  { mins: 360, label: 'كل 6 ساعات' },
];

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  updateSettings,
  onShareCard,
  onNavigate,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [gpsStatus, setGpsStatus] = useState('');
  const [adhanPlaying, setAdhanPlaying] = useState(false);
  const [salawatPlaying, setSalawatPlaying] = useState(false);
  const [adhanStatus, setAdhanStatus] = useState('');
  const [salawatToast, setSalawatToast] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    const unsubAdhan = subscribeAdhanState(setAdhanPlaying);
    const unsubSalawat = subscribeSalawatState(setSalawatPlaying);
    return () => {
      clearInterval(id);
      unsubAdhan();
      unsubSalawat();
    };
  }, []);

  const dates = useMemo(() => getHijriAndGregorianDates(now), [now.getDate()]);
  const prayers = useMemo(
    () => computePrayerTimes(settings.location, now),
    [settings.location, now]
  );

  const fivePrayers = useMemo(
    () => prayers.items.filter((p) => p.key !== 'sunrise'),
    [prayers.items]
  );

  const wirdPct = Math.min(100, Math.round((settings.wirdPlan.currentPage / 604) * 100));

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('المتصفح لا يدعم تحديد الموقع التلقائي.');
      return;
    }
    setGpsStatus('جارٍ تحديد موقعك...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: LocationPref = {
          name: 'موقعك الحالي',
          country: 'تحديد تلقائي',
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          method: settings.location.method,
        };
        updateSettings({ location: loc });
        setGpsStatus('تم التحديث حسب موقعك.');
        setTimeout(() => setGpsStatus(''), 3000);
      },
      () => {
        setGpsStatus('اختر المحافظة من القائمة.');
        setTimeout(() => setGpsStatus(''), 3000);
      },
      { timeout: 8000 }
    );
  };

  const handlePlayAdhan = async (voice: AdhanVoiceId = settings.adhanVoice) => {
    stopSalawat();
    updateSettings({ adhanEnabled: true, adhanVoice: voice });
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    setAdhanStatus('جارٍ تشغيل الأذان...');
    const mode = await playAdhan(voice);
    setAdhanStatus(
      mode === 'mp3' ? 'يُرفع الآن صوت الأذان' : 'تم تشغيل نغمة تنبيه الأذان (أوفلاين)'
    );
    setTimeout(() => setAdhanStatus(''), 5000);
  };

  const handleStopAdhan = () => {
    stopAdhan();
    updateSettings({ adhanEnabled: false });
    setAdhanStatus('تم إيقاف الأذان');
    setTimeout(() => setAdhanStatus(''), 2500);
  };

  const handleEnableSalawat = async (voice: SalawatVoiceId = settings.salawatVoice || 'voice') => {
    stopAdhan();
    updateSettings({
      salawatEnabled: true,
      salawatVoice: voice,
      lastSalawatSentAt: Date.now(),
    });
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission().catch(() => {});
    }
    setSalawatToast('جارٍ تشغيل الصلاة على النبي ﷺ...');
    const mode = await playSalawat(voice);
    triggerBrowserNotification('آفاق السيرة', 'اللهم صلِّ وسلّم وبارك على نبينا محمد ﷺ');
    setSalawatToast(
      mode === 'mp3' || mode === 'speech'
        ? 'تم التفعيل — اللهم صلِّ على محمد ﷺ'
        : 'تم التفعيل بنغمة التذكير'
    );
    setTimeout(() => setSalawatToast(''), 4000);
  };

  const handleDisableSalawat = () => {
    stopSalawat();
    updateSettings({ salawatEnabled: false });
    setSalawatToast('تم إيقاف التذكير');
    setTimeout(() => setSalawatToast(''), 2500);
  };

  const currentSalawatVoice: SalawatVoiceId = settings.salawatVoice || 'voice';

  return (
    <div className="space-y-4 pb-6">
      {/* Luminous Emerald-Gold Hero Prayer Times Card */}
      <section className="overflow-hidden rounded-[28px] bg-white/95 shadow-[0_14px_40px_rgba(6,52,38,0.16)] border-2 border-[#D9B155]/55">
        <div className="luminous-emerald relative px-4 pt-4 pb-5 text-center sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <p className="text-[11px] sm:text-xs font-semibold text-[#FFF1C2] tabular-nums">
              {dates.hijri} هـ · {dates.weekday} {dates.gregorian}
            </p>
            <PWAInstallButton compact />
          </div>

          <div className="flex items-center justify-center gap-2">
            <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" aria-hidden="true">
              <path
                d="M14 42V28c0-6 5-11 10-14 5 3 10 8 10 14v14H14Z"
                fill="rgba(255,235,168,0.18)"
                stroke="#F5DC93"
                strokeWidth="2.4"
              />
              <path d="M24 14V8" stroke="#F5DC93" strokeWidth="2" />
              <circle cx="24" cy="6.5" r="2.2" fill="#F5DC93" />
              <path
                d="M20 42v-8a4 4 0 0 1 8 0v8"
                fill="rgba(245,220,147,0.32)"
                stroke="#F5DC93"
                strokeWidth="1.8"
              />
              <rect x="6" y="16" width="4" height="26" rx="1.5" fill="#F5DC93" />
              <path d="M8 10l2.5 6h-5L8 10Z" fill="#F5DC93" />
            </svg>
            <h1 className="gold-embossed-text font-display text-3xl sm:text-4xl font-bold leading-tight">
              مواقيت الصلاة
            </h1>
          </div>

          <div className="mt-2.5 inline-flex items-center gap-2.5 rounded-full bg-white/14 px-4 py-1.5 backdrop-blur-sm border border-[#F5DC93]/45 text-white">
            <span className="text-xs font-bold text-[#FFF0BE]">
              الصلاة القادمة: {prayers.nextPrayer.nameAr}
            </span>
            <span dir="ltr" className="font-sans text-sm font-extrabold tabular-nums text-white">
              {prayers.countdownLabel}
            </span>
          </div>
        </div>

        {/* Clean Inner Prayer Controls */}
        <div className="p-3.5 sm:p-5 space-y-3.5">
          {/* City Picker (Starts with حلوان, no prefix) + GPS */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <select
                aria-label="اختيار المحافظة أو المدينة"
                value={PRESET_CITIES.find((c) => c.name === settings.location.name)?.name || 'حلوان'}
                onChange={(e) => {
                  const found = PRESET_CITIES.find((c) => c.name === e.target.value);
                  if (found) updateSettings({ location: found });
                }}
                className="w-full min-h-[44px] appearance-none rounded-2xl border-2 border-[#0F694D]/40 bg-[#F7FAF8] pr-4 pl-10 text-base font-extrabold text-[#0B4A38] focus:outline-none focus:ring-2 focus:ring-[#D9B155]/60 cursor-pointer"
              >
                {PRESET_CITIES.map((city) => (
                  <option key={city.name} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#0F694D]" />
            </div>

            <button
              onClick={handleUseGPS}
              title="تحديد الموقع تلقائياً"
              aria-label="تحديد الموقع تلقائياً"
              className="flex h-[44px] shrink-0 items-center gap-1.5 rounded-2xl bg-[#E4F2EC] border border-[#0F694D]/25 px-3.5 text-xs font-bold text-[#0B4A38] hover:bg-[#D2EAE0] transition cursor-pointer"
            >
              <LocateFixed className="h-4 w-4" />
              <span className="hidden sm:inline">موقعي</span>
            </button>
          </div>

          {gpsStatus && (
            <p className="text-center text-xs font-semibold text-[#0F694D]">{gpsStatus}</p>
          )}

          {/* 5 Sleek Vertical Prayer Cards */}
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {fivePrayers.map((item) => {
              const isNight = item.key === 'fajr' || item.key === 'isha';
              return (
                <div
                  key={item.key}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 py-2.5 px-0.5 sm:py-3.5 transition-all ${
                    item.isNext
                      ? 'luminous-emerald border-[#F2CE74] text-white shadow-lg -translate-y-0.5'
                      : 'bg-[#FFFDF7] border-[#D9B155]/55 text-[#0B4A38]'
                  }`}
                >
                  {isNight ? (
                    <Moon className={`h-3.5 w-3.5 mb-0.5 ${item.isNext ? 'text-[#FFF0BE]' : 'text-[#C59B43]'}`} />
                  ) : (
                    <Star className={`h-3.5 w-3.5 mb-0.5 ${item.isNext ? 'text-[#FFF0BE]' : 'text-[#C59B43]'}`} />
                  )}
                  <span
                    className={`text-[10px] sm:text-xs font-bold ${
                      item.isNext ? 'text-[#FFF0BE]' : 'text-[#4C5F57]'
                    }`}
                  >
                    {item.nameAr}
                  </span>
                  <span
                    dir="ltr"
                    className="mt-0.5 font-sans text-[11px] sm:text-sm font-extrabold tabular-nums text-center leading-tight"
                  >
                    {item.formatted.replace(/\s*(ص|م)/, '')}
                    <span className="block text-[9px] font-bold opacity-80">
                      {item.formatted.includes('م') ? 'م' : 'ص'}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>

          {/* Muezzin Quick Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {ADHAN_VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => updateSettings({ adhanVoice: v.id })}
                className={`min-h-[30px] rounded-full px-3 text-[11px] font-bold transition cursor-pointer ${
                  settings.adhanVoice === v.id
                    ? 'bg-[#0B4A38] text-[#FCE6AA]'
                    : 'bg-[#F3ECE0] text-[#4C5F57] hover:bg-[#E8DEC8]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Play / Stop Adhan */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handlePlayAdhan()}
              className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs sm:text-sm font-extrabold text-white shadow-md transition active:scale-[0.98] cursor-pointer ${
                adhanPlaying
                  ? 'bg-[#0B7A53] ring-2 ring-[#F2CE74]'
                  : 'emerald-raised-btn text-[#FCE8B2]'
              }`}
            >
              <Volume2 className="h-4 w-4" />
              {adhanPlaying ? 'الأذان يعمل...' : 'تشغيل الأذان'}
            </button>
            <button
              onClick={handleStopAdhan}
              className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs sm:text-sm font-extrabold text-white shadow-md transition active:scale-[0.98] cursor-pointer ${
                !adhanPlaying && !settings.adhanEnabled
                  ? 'bg-[#BD2F2F] ring-2 ring-[#F5B7B7]'
                  : 'bg-[#D63F3F] hover:bg-[#B83030]'
              }`}
            >
              <VolumeX className="h-4 w-4" />
              إيقاف الأذان
            </button>
          </div>

          {adhanStatus && (
            <p className="text-center text-xs font-bold text-[#0F694D]">{adhanStatus}</p>
          )}
        </div>
      </section>

      {/* Sleek 2-Column Luminous Emerald-Gold Quick Cards (Uncluttered Home!) */}
      <section aria-label="الأقسام السريعة" className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* 1. القبلة */}
        <button
          onClick={() => onNavigate('qibla')}
          className="emerald-gold-tile group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#E5C167]/50 p-4 text-right text-white transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer min-h-[122px]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5DC93]/20 border border-[#F5DC93]/40 text-[#FCE6AA]">
              <Compass className="h-5 w-5" />
            </span>
            <ChevronLeft className="h-4 w-4 text-[#F5DC93]/75 transition group-hover:-translate-x-0.5" />
          </div>
          <div className="mt-3">
            <h2 className="font-display text-xl font-bold text-[#FFF5CF] leading-tight">
              القبلة
            </h2>
            <p className="mt-0.5 text-[11px] font-semibold text-[#CBE8DC] tabular-nums">
              {settings.location.name} · {Math.round(prayers.qiblaBearing)}°
            </p>
          </div>
        </button>

        {/* 2. الورد اليومي */}
        <button
          onClick={() => onNavigate('wird')}
          className="emerald-gold-tile group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#E5C167]/50 p-4 text-right text-white transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer min-h-[122px]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5DC93]/20 border border-[#F5DC93]/40 text-[#FCE6AA]">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-[#F5DC93]/20 px-2 py-0.5 font-sans text-[10px] font-extrabold text-[#FCE6AA] tabular-nums">
              {wirdPct}%
            </span>
          </div>
          <div className="mt-2.5 w-full">
            <h2 className="font-display text-xl font-bold text-[#FFF5CF] leading-tight">
              الورد اليومي
            </h2>
            <p className="mt-0.5 text-[11px] font-semibold text-[#CBE8DC] tabular-nums">
              صفحة {settings.wirdPlan.currentPage} / 604
            </p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#F6E09E] to-[#C79634]"
                style={{ width: `${Math.max(5, wirdPct)}%` }}
              />
            </div>
          </div>
        </button>

        {/* 3. أدعية الأنبياء */}
        <button
          onClick={() => onNavigate('duas')}
          className="emerald-gold-tile group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#E5C167]/50 p-4 text-right text-white transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer min-h-[122px]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5DC93]/20 border border-[#F5DC93]/40 text-[#FCE6AA]">
              <Heart className="h-5 w-5" />
            </span>
            <ChevronLeft className="h-4 w-4 text-[#F5DC93]/75 transition group-hover:-translate-x-0.5" />
          </div>
          <div className="mt-3">
            <h2 className="font-display text-xl font-bold text-[#FFF5CF] leading-tight">
              أدعية الأنبياء
            </h2>
            <p className="mt-0.5 text-[11px] font-semibold text-[#CBE8DC] tabular-nums">
              {PROPHETS_DUAS.length} دعاء قرآني
            </p>
          </div>
        </button>

        {/* 4. إذاعة القرآن الكريم */}
        <button
          onClick={() => onNavigate('radio')}
          className="emerald-gold-tile group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#E5C167]/50 p-4 text-right text-white transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer min-h-[122px]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5DC93]/20 border border-[#F5DC93]/40 text-[#FCE6AA]">
              <Radio className="h-5 w-5" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-[#B9F6D8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
              مباشر
            </span>
          </div>
          <div className="mt-3">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#FFF5CF] leading-tight">
              إذاعة القرآن
            </h2>
            <p className="mt-0.5 text-[11px] font-semibold text-[#CBE8DC] tabular-nums">
              {QURAN_RADIO_STATIONS.length} إذاعات على مدار الساعة
            </p>
          </div>
        </button>

        {/* 5. السبحة الإلكترونية */}
        <button
          onClick={() => onNavigate('tasbeeh')}
          className="emerald-gold-tile group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#E5C167]/50 p-4 text-right text-white transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer min-h-[122px]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5DC93]/20 border border-[#F5DC93]/40 text-[#FCE6AA]">
              <Sparkles className="h-5 w-5" />
            </span>
            <ChevronLeft className="h-4 w-4 text-[#F5DC93]/75 transition group-hover:-translate-x-0.5" />
          </div>
          <div className="mt-3">
            <h2 className="font-display text-xl font-bold text-[#FFF5CF] leading-tight">
              السبحة والتحدي
            </h2>
            <p className="mt-0.5 text-[11px] font-semibold text-[#CBE8DC] tabular-nums">
              إجمالي: {settings.tasbeehTotal}
            </p>
          </div>
        </button>

        {/* 6. المصحف الشريف */}
        <button
          onClick={() => onNavigate('quran')}
          className="gold-metallic-btn group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#FFF2C2] p-4 text-right text-[#1F2E27] transition-all hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer min-h-[122px]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B4A38] text-[#FCE6AA] shadow-sm">
              <BookOpen className="h-5 w-5" />
            </span>
            <ChevronLeft className="h-4 w-4 text-[#0B4A38] transition group-hover:-translate-x-0.5" />
          </div>
          <div className="mt-3">
            <h2 className="font-display text-xl font-bold text-[#0B3B2D] leading-tight">
              المصحف الشريف
            </h2>
            <p className="mt-0.5 text-[11px] font-bold text-[#3B4B2D]">
              أوفلاين بالتفسير
            </p>
          </div>
        </button>
      </section>

      {/* Real Spoken Salawat Upon the Prophet Reminder Card */}
      <section className="rounded-[26px] border-2 border-[#E2BE67]/75 bg-gradient-to-l from-[#FFF9E8] to-[#F7F1DF] p-4 shadow-[0_8px_28px_rgba(11,74,56,0.09)] text-center space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#0B4A38]">
            الصلاة على النبي ﷺ
          </h2>
          <button
            onClick={() =>
              onShareCard({
                kicker: 'تذكير يومي',
                title: 'الصلاة على النبي ﷺ',
                mainText: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ',
                subText: 'مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْراً — صحيح مسلم',
                theme: 'emerald',
              })
            }
            className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#8A6118] shadow-sm hover:bg-[#FFFDF7] transition cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            مشاركة
          </button>
        </div>

        {/* Real Voice Selector */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {SALAWAT_VOICES.map((v) => (
            <button
              key={v.id}
              onClick={() => updateSettings({ salawatVoice: v.id })}
              className={`min-h-[30px] rounded-full px-3 text-[11px] font-bold transition cursor-pointer ${
                currentSalawatVoice === v.id
                  ? 'bg-[#0B4A38] text-[#FCE6AA] shadow-sm'
                  : 'bg-white text-[#4C5F57] hover:bg-[#EFE7D2]'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Interval Chips */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {SALAWAT_INTERVALS.map((opt) => (
            <button
              key={opt.mins}
              onClick={() => updateSettings({ salawatIntervalMinutes: opt.mins })}
              className={`min-h-[28px] rounded-full px-2.5 text-[10px] font-bold transition cursor-pointer ${
                settings.salawatIntervalMinutes === opt.mins
                  ? 'bg-[#C59B43] text-white'
                  : 'bg-white/80 text-[#5C6962] hover:bg-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => handleEnableSalawat(currentSalawatVoice)}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs sm:text-sm font-bold text-white transition active:scale-[0.98] cursor-pointer ${
              salawatPlaying || settings.salawatEnabled
                ? 'emerald-raised-btn ring-2 ring-[#E2BE67] text-[#FCE8B2]'
                : 'bg-[#107553] hover:bg-[#0B6144]'
            }`}
          >
            <Volume2 className="h-4 w-4" />
            {salawatPlaying ? 'الصلاة تعمل...' : 'تشغيل وتفعيل'}
          </button>
          <button
            onClick={handleDisableSalawat}
            className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl px-3 text-xs sm:text-sm font-bold text-white transition active:scale-[0.98] cursor-pointer ${
              !settings.salawatEnabled && !salawatPlaying
                ? 'bg-[#BD2F2F]'
                : 'bg-[#DC4444] hover:bg-[#BD2F2F]'
            }`}
          >
            <BellOff className="h-4 w-4" />
            إيقاف
          </button>
        </div>

        {salawatToast && (
          <p className="text-xs font-bold text-[#0F694D]">{salawatToast}</p>
        )}
      </section>
    </div>
  );
};
