/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  CheckCircle2,
  Gift,
  Headphones,
  Heart,
  Home,
  MoreHorizontal,
  Radio,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  loadSettings,
  saveSettings,
  type AppSettings,
  type SavedAudioPosition,
} from './lib/storage';
import { computePrayerTimes } from './lib/prayerTimes';
import {
  playAdhanMelody,
  playSalawat,
  triggerBrowserNotification,
} from './lib/audio';
import type { ShareCardPayload } from './lib/cardGenerator';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ShareModal } from './components/ShareModal';
import { BottomAudioPlayer } from './components/BottomAudioPlayer';
import { QiblaCompass3D } from './components/QiblaCompass3D';
import { Tasbeeh3D } from './components/Tasbeeh3D';
import { ChallengeCards } from './components/ChallengeCards';
import { HomePage } from './pages/HomePage';
import { QuranPage } from './pages/QuranPage';
import { RecitersPage } from './pages/RecitersPage';
import { AdhkarPage } from './pages/AdhkarPage';
import { ProphetsDuasPage } from './pages/ProphetsDuasPage';
import { ProphetsStoriesPage } from './pages/ProphetsStoriesPage';
import { GiftAndAboutPage } from './pages/GiftAndAboutPage';

type TabId =
  | 'home'
  | 'quran'
  | 'reciters'
  | 'adhkar'
  | 'duas'
  | 'stories'
  | 'gift'
  | 'qibla'
  | 'wird'
  | 'tasbeeh'
  | 'radio';

const TASBEEH_PHRASES = [
  'سبحان الله وبحمده',
  'سبحان الله العظيم',
  'الحمد لله رب العالمين',
  'الله أكبر',
  'لا إله إلا الله وحده لا شريك له',
  'أستغفر الله العظيم وأتوب إليه',
  'اللهم صلِّ على نبينا محمد',
  'لا حول ولا قوة إلا بالله',
];

const NAV_ITEMS: Array<{ id: TabId; label: string; shortLabel: string; icon: typeof Home }> = [
  { id: 'home', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: Home },
  { id: 'quran', label: 'المصحف', shortLabel: 'المصحف', icon: BookOpen },
  { id: 'reciters', label: 'القراء', shortLabel: 'القراء', icon: Headphones },
  { id: 'adhkar', label: 'الأذكار', shortLabel: 'الأذكار', icon: Sparkles },
  { id: 'radio', label: 'إذاعة القرآن', shortLabel: 'الإذاعة', icon: Radio },
  { id: 'duas', label: 'أدعية الأنبياء', shortLabel: 'الأدعية', icon: Heart },
  { id: 'stories', label: 'القصص', shortLabel: 'القصص', icon: BookText },
  { id: 'gift', label: 'إهداء وعن التطبيق', shortLabel: 'إهداء', icon: Gift },
];

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [sharePayload, setSharePayload] = useState<ShareCardPayload | null>(null);
  const [reminderBanner, setReminderBanner] = useState('');
  const isOnline = useOnlineStatus();

  // Persistent Audio Engine
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<SavedAudioPosition | null>(
    () => settings.lastAudio
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState(settings.lastAudio?.currentTime || 0);
  const [audioDuration, setAudioDuration] = useState(settings.lastAudio?.duration || 0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [audioError, setAudioError] = useState('');
  const lastFiredAdhanRef = useRef<string>('');

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  // Persist audio position helper
  const saveTrackPos = (track: SavedAudioPosition) => {
    setSettings((prev) => {
      const next = { ...prev, lastAudio: track };
      saveSettings(next);
      return next;
    });
  };

  // Initialize Audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTime = () => {
      setAudioTime(audio.currentTime);
    };
    const onMeta = () => {
      setAudioDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
      setAudioError('');
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);
    const onError = () => {
      setIsBuffering(false);
      setIsPlaying(false);
      setAudioError('تعذر تشغيل البث — تحقق من الاتصال بالإنترنت.');
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, []);

  // Save current listening timestamp every 3 seconds while playing
  useEffect(() => {
    if (!isPlaying || !currentTrack || currentTrack.type !== 'reciter') return;
    const id = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;
      saveTrackPos({
        ...currentTrack,
        currentTime: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        updatedAt: Date.now(),
      });
    }, 3000);
    return () => clearInterval(id);
  }, [isPlaying, currentTrack]);

  // Background Adhan & real spoken Salawat reminder scheduler (every 20 seconds)
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();

      // Check Adhan
      if (settings.adhanEnabled) {
        const schedule = computePrayerTimes(settings.location, now);
        const nowKey = `${now.toISOString().slice(0, 10)}_${now.getHours()}_${now.getMinutes()}`;
        const hit = schedule.items.find(
          (p) =>
            p.key !== 'sunrise' &&
            p.time.getHours() === now.getHours() &&
            p.time.getMinutes() === now.getMinutes()
        );
        if (hit && lastFiredAdhanRef.current !== nowKey) {
          lastFiredAdhanRef.current = nowKey;
          playAdhanMelody(settings.adhanVoice);
          triggerBrowserNotification(
            `حان الآن موعد صلاة ${hit.nameAr}`,
            `${settings.location.name} — ${hit.formatted}`
          );
          setReminderBanner(`حان الآن موعد صلاة ${hit.nameAr} (${hit.formatted})`);
          setTimeout(() => setReminderBanner(''), 9000);
        }
      }

      // Check Salawat reminder (plays real spoken voice MP3!)
      if (settings.salawatEnabled) {
        const intervalMs = Math.max(15, settings.salawatIntervalMinutes) * 60 * 1000;
        if (Date.now() - settings.lastSalawatSentAt >= intervalMs) {
          updateSettings({ lastSalawatSentAt: Date.now() });
          void playSalawat(settings.salawatVoice || 'voice');
          triggerBrowserNotification('آفاق السيرة', 'اللهم صلِّ وسلّم على نبينا محمد ﷺ');
          setReminderBanner('اللهم صلِّ وسلّم وبارك على نبينا محمد ﷺ');
          setTimeout(() => setReminderBanner(''), 7000);
        }
      }
    }, 20000);

    return () => clearInterval(id);
  }, [
    settings.adhanEnabled,
    settings.adhanVoice,
    settings.location,
    settings.salawatEnabled,
    settings.salawatVoice,
    settings.salawatIntervalMinutes,
    settings.lastSalawatSentAt,
  ]);

  const handlePlayTrack = (track: SavedAudioPosition, restart = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError('');
    setIsBuffering(true);
    setCurrentTrack(track);
    saveTrackPos(track);

    audio.src = track.url;
    audio.load();
    if (!restart && track.currentTime > 0 && track.type === 'reciter') {
      audio.addEventListener(
        'loadedmetadata',
        () => {
          audio.currentTime = Math.min(track.currentTime, Math.max(0, audio.duration - 2));
        },
        { once: true }
      );
    }
    audio.play().catch(() => {
      setIsBuffering(false);
      setAudioError('اضغط تشغيل مرة أخرى لبدء الاستماع.');
    });
  };

  const handleToggleAudioPlay = () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.pause();
      if (currentTrack.type === 'reciter') {
        saveTrackPos({
          ...currentTrack,
          currentTime: audio.currentTime,
          duration: Number.isFinite(audio.duration) ? audio.duration : 0,
          updatedAt: Date.now(),
        });
      }
    } else {
      if (!audio.src || audio.src !== currentTrack.url) {
        handlePlayTrack(currentTrack, false);
      } else {
        audio.play().catch(() => setAudioError('تعذر التشغيل — تحقق من الإنترنت.'));
      }
    }
  };

  const handleSeekAudio = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setAudioTime(time);
  };

  const handleCloseAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      if (currentTrack?.type === 'reciter') {
        saveTrackPos({
          ...currentTrack,
          currentTime: audio.currentTime,
          duration: Number.isFinite(audio.duration) ? audio.duration : 0,
          updatedAt: Date.now(),
        });
      }
      audio.pause();
      audio.src = '';
    }
    setIsPlaying(false);
    setCurrentTrack(null);
  };

  const navigateTo = (tab: TabId) => {
    setActiveTab(tab);
    setMoreMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWirdCompleteToday = () => {
    const today = new Date().toISOString().slice(0, 10);
    const nextPage = Math.min(604, settings.wirdPlan.currentPage + settings.wirdPlan.dailyPages);
    updateSettings({
      wirdPlan: {
        ...settings.wirdPlan,
        currentPage: nextPage >= 604 ? 1 : nextPage,
        completedDays: settings.wirdPlan.completedDays + 1,
        lastReadDate: today,
      },
    });
  };

  const currentPrayerInfo = computePrayerTimes(settings.location, new Date());
  const wirdPct = Math.min(100, Math.round((settings.wirdPlan.currentPage / 604) * 100));
  const todayStr = new Date().toISOString().slice(0, 10);
  const wirdDoneToday = settings.wirdPlan.lastReadDate === todayStr;

  const isSubView =
    activeTab === 'qibla' || activeTab === 'wird' || activeTab === 'tasbeeh' || activeTab === 'radio';

  // Primary 4 mobile tabs + "More" sheet
  const mobilePrimaryTabs = NAV_ITEMS.slice(0, 4);
  const mobileExtraTabs = NAV_ITEMS.slice(4);
  const isExtraActive = mobileExtraTabs.some((t) => t.id === activeTab);

  return (
    <div className="min-h-screen flex flex-col text-[#14251E]">
      {/* Luminous Emerald-Gold Sticky Header */}
      <header className="sticky top-0 z-30 h-[56px] border-b border-[#D9B155]/35 bg-[#EEF5F1]/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-[#0B4A38] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/icon.svg"
              alt="آفاق السيرة"
              className="h-8 w-8 rounded-lg shadow-sm ring-1 ring-[#D9B155]/45"
            />
            <span className="font-display text-xl font-bold tracking-tight">
              آفاق السيرة
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#4A5E55]">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition border-b-2 cursor-pointer ${
                  activeTab === item.id
                    ? 'border-[#C59B43] text-[#0B4A38] font-bold'
                    : 'border-transparent hover:text-[#0B4A38]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
          </div>
        </div>
      </header>

      {/* Quiet Notification / Reminder Toast */}
      {reminderBanner && (
        <div className="fixed top-[66px] left-1/2 z-50 -translate-x-1/2 w-[92%] max-w-md rounded-2xl luminous-emerald text-[#FFF5CF] px-4 py-3 text-center text-sm font-bold shadow-xl border border-[#E5C167]/60">
          {reminderBanner}
        </div>
      )}

      {/* Main Content Container */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 pt-4 sm:px-6 ${
          currentTrack ? 'pb-40 md:pb-24' : 'pb-24 md:pb-10'
        }`}
      >
        {activeTab === 'home' && (
          <div className="mb-3.5">
            <PWAInstallButton banner />
          </div>
        )}

        {/* Back to Home bar on dedicated sub-views */}
        {isSubView && (
          <div className="mb-4">
            <button
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#D9B155]/50 px-4 py-2 text-xs font-bold text-[#0B4A38] shadow-sm hover:bg-white transition cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              الرئيسية
            </button>
          </div>
        )}

        {activeTab === 'home' && (
          <HomePage
            settings={settings}
            updateSettings={updateSettings}
            onShareCard={setSharePayload}
            onNavigate={(target) => navigateTo(target)}
          />
        )}

        {activeTab === 'qibla' && (
          <div className="mx-auto max-w-lg pb-6">
            <QiblaCompass3D
              qiblaBearing={currentPrayerInfo.qiblaBearing}
              cityName={settings.location.name}
            />
          </div>
        )}

        {activeTab === 'wird' && (
          <section className="mx-auto max-w-2xl rounded-[28px] bg-white/95 p-5 sm:p-7 shadow-[0_12px_36px_rgba(6,52,38,0.14)] border-2 border-[#D9B155]/45 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#0B4A38]">
                  الورد اليومي والختمة
                </h1>
                <p className="text-sm text-[#4C5F57] mt-1 tabular-nums">
                  صفحة <strong className="font-sans text-[#0B4A38]">{settings.wirdPlan.currentPage}</strong> من 604 · {settings.wirdPlan.completedDays} يوم مكتمل
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-[#EEF4F0] p-1 border border-[#D9B155]/30">
                <button
                  onClick={() =>
                    updateSettings({
                      wirdPlan: { ...settings.wirdPlan, mode: 'khatma30', dailyPages: 20 },
                    })
                  }
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    settings.wirdPlan.mode === 'khatma30'
                      ? 'bg-[#0B4A38] text-[#FCE6AA]'
                      : 'text-[#4C5F57]'
                  }`}
                >
                  ختمة شهر
                </button>
                <button
                  onClick={() =>
                    updateSettings({
                      wirdPlan: { ...settings.wirdPlan, mode: 'custom' },
                    })
                  }
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    settings.wirdPlan.mode === 'custom'
                      ? 'bg-[#0B4A38] text-[#FCE6AA]'
                      : 'text-[#4C5F57]'
                  }`}
                >
                  مخصص
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#4C5F57] mb-2">
                <span>نسبة الإنجاز</span>
                <span className="font-sans text-base font-extrabold text-[#0B4A38] tabular-nums">
                  {wirdPct}%
                </span>
              </div>
              <div className="h-4 w-full overflow-hidden rounded-full bg-[#E8EFEA]">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#0E7A56] via-[#21A172] to-[#E2BE67] transition-all duration-300"
                  style={{ width: `${Math.max(4, wirdPct)}%` }}
                />
              </div>
            </div>

            {settings.wirdPlan.mode === 'custom' && (
              <div className="flex flex-wrap items-center gap-3 text-sm rounded-2xl bg-[#F5FAF7] border border-[#D9B155]/30 p-3.5">
                <span className="text-[#4C5F57] font-bold">صفحات يومياً:</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={settings.wirdPlan.dailyPages}
                  onChange={(e) =>
                    updateSettings({
                      wirdPlan: {
                        ...settings.wirdPlan,
                        dailyPages: Math.max(1, Math.min(100, Number(e.target.value) || 4)),
                      },
                    })
                  }
                  className="w-20 rounded-xl border border-[#C59B43]/50 bg-white px-3 py-1.5 text-center font-sans font-bold text-[#0B4A38]"
                />
                <span className="text-xs text-[#4C5F57] tabular-nums font-sans">
                  (ختمة في {Math.ceil(604 / settings.wirdPlan.dailyPages)} يوم)
                </span>
              </div>
            )}

            <div className="luminous-emerald rounded-2xl border border-[#E5C167]/50 p-5 text-center">
              <p className="font-display text-xl font-bold text-[#FFF5CF] leading-relaxed">
                «اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ»
              </p>
              <p className="mt-1.5 text-[11px] text-[#CBE8DC]">صحيح مسلم</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleWirdCompleteToday}
                className="emerald-raised-btn flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold text-[#FCE8B2] transition active:scale-[0.98] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                {wirdDoneToday
                  ? 'إتمام ورد إضافي'
                  : `إتمام ورد اليوم (${settings.wirdPlan.dailyPages} ص)`}
              </button>
              <button
                onClick={() => navigateTo('quran')}
                className="gold-metallic-btn flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-6 text-sm font-extrabold text-[#1F2E27] transition active:scale-[0.98] cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                فتح المصحف
              </button>
            </div>
          </section>
        )}

        {activeTab === 'tasbeeh' && (
          <section className="rounded-[28px] bg-white/95 p-5 sm:p-7 shadow-[0_12px_36px_rgba(6,52,38,0.12)] border-2 border-[#D9B155]/45">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5">
                <Tasbeeh3D
                  sessionCount={settings.tasbeehSession}
                  totalCount={settings.tasbeehTotal}
                  phrase={settings.tasbeehPhrase}
                  styleId={settings.tasbeehStyle}
                  phrases={TASBEEH_PHRASES}
                  onTap={() =>
                    updateSettings({
                      tasbeehTotal: settings.tasbeehTotal + 1,
                      tasbeehSession: settings.tasbeehSession + 1,
                    })
                  }
                  onResetSession={() => updateSettings({ tasbeehSession: 0 })}
                  onChangePhrase={(p) => updateSettings({ tasbeehPhrase: p })}
                  onChangeStyle={(style) => updateSettings({ tasbeehStyle: style })}
                />
              </div>

              <div className="lg:col-span-7">
                <ChallengeCards
                  totalCount={settings.tasbeehTotal}
                  onShareCard={setSharePayload}
                />
              </div>
            </div>
          </section>
        )}

        {activeTab === 'radio' && (
          <RecitersPage
            mode="radio"
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onTogglePlay={handleToggleAudioPlay}
          />
        )}

        {activeTab === 'quran' && (
          <QuranPage
            settings={settings}
            updateSettings={updateSettings}
            onShareCard={setSharePayload}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onTogglePlay={handleToggleAudioPlay}
          />
        )}

        {activeTab === 'reciters' && (
          <RecitersPage
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onTogglePlay={handleToggleAudioPlay}
          />
        )}

        {activeTab === 'adhkar' && (
          <AdhkarPage
            settings={settings}
            updateSettings={updateSettings}
            onShareCard={setSharePayload}
          />
        )}

        {activeTab === 'duas' && <ProphetsDuasPage onShareCard={setSharePayload} />}

        {activeTab === 'stories' && (
          <ProphetsStoriesPage
            settings={settings}
            updateSettings={updateSettings}
            onShareCard={setSharePayload}
          />
        )}

        {activeTab === 'gift' && <GiftAndAboutPage onShareCard={setSharePayload} />}
      </main>

      {/* Subtle Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-[76px] right-3 z-40 flex items-center gap-1.5 rounded-xl bg-[#7A5416] px-3 py-1.5 text-[11px] font-bold text-white shadow-md md:bottom-4 md:left-4 md:right-auto">
          <WifiOff className="h-3.5 w-3.5" />
          وضع الأوفلاين — المحتوى المحفوظ متاح
        </div>
      )}

      {/* Persistent Audio Player */}
      <BottomAudioPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        currentTime={audioTime}
        duration={audioDuration}
        isBuffering={isBuffering}
        errorMsg={audioError}
        onTogglePlay={handleToggleAudioPlay}
        onSeek={handleSeekAudio}
        onClose={handleCloseAudio}
      />

      {/* Luminous Mobile Bottom Tab Bar */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#D9B155]/35 bg-[#F6FAF8]/95 backdrop-blur-md lg:hidden pb-safe shadow-[0_-6px_24px_rgba(6,52,38,0.08)]"
      >
        <div className="grid grid-cols-5 items-center h-[62px]">
          {mobilePrimaryTabs.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                  active ? 'text-[#0B4A38]' : 'text-[#556A61]'
                }`}
              >
                <span
                  className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                    active ? 'bg-[#0B4A38]/12 text-[#0B4A38]' : ''
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                </span>
                <span className={`text-[10px] whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
          <button
            onClick={() => setMoreMenuOpen(true)}
            className={`flex h-full flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
              isExtraActive ? 'text-[#0B4A38]' : 'text-[#556A61]'
            }`}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className={`text-[10px] whitespace-nowrap ${isExtraActive ? 'font-bold' : 'font-medium'}`}>
              المزيد
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Drawer Sheet */}
      {moreMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMoreMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#F8FBF9] p-5 pb-8 shadow-2xl border-t border-[#D9B155]/45"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#C59B43]/35" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-[#0B4A38]">أقسام أخرى</h3>
              <button
                onClick={() => setMoreMenuOpen(false)}
                aria-label="إغلاق"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#E7F0EB] cursor-pointer"
              >
                <X className="h-5 w-5 text-[#52615A]" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {mobileExtraTabs.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    className={`flex min-h-[52px] items-center gap-3 rounded-2xl px-4 text-right font-bold transition cursor-pointer ${
                      active
                        ? 'luminous-emerald text-[#FFF5CF]'
                        : 'bg-white text-[#14251E] border border-[#D9B155]/25 hover:bg-[#E8F1ED]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* High-Quality WhatsApp Share Card Modal */}
      <ShareModal
        open={!!sharePayload}
        payload={sharePayload}
        onClose={() => setSharePayload(null)}
      />
    </div>
  );
}
