import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Loader2,
  Pause,
  Play,
  Share2,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { PROPHETS_STORIES, type ProphetStory } from '../data/prophetsStories';
import type { ShareCardPayload } from '../lib/cardGenerator';
import type { AppSettings } from '../lib/storage';
import { idbGet, idbSet } from '../lib/db';

interface ProphetsStoriesPageProps {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  onShareCard: (payload: ShareCardPayload) => void;
}

const VOICE_OPTIONS: Array<{ id: 'Charon' | 'Zephyr' | 'Kore'; label: string }> = [
  { id: 'Charon', label: 'صوت عميق وهادئ' },
  { id: 'Zephyr', label: 'صوت دافئ ووقور' },
  { id: 'Kore', label: 'صوت ناعم وساكن' },
];

export const ProphetsStoriesPage: React.FC<ProphetsStoriesPageProps> = ({
  settings,
  updateSettings,
  onShareCard,
}) => {
  const [selectedStory, setSelectedStory] = useState<ProphetStory | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioStatus, setAudioStatus] = useState('');
  const [activePara, setActivePara] = useState(0);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string>('');

  const stopAllAudio = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = '';
    }
    setIsPlaying(false);
    setAiLoading(false);
  };

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  const fallbackSpeech = (story: ProphetStory, startIdx = 0) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioStatus('الصوت غير مدعوم على هذا المتصفح — يمكنك قراءة القصة كاملة.');
      return;
    }
    window.speechSynthesis.cancel();
    setActivePara(startIdx);
    const utter = new SpeechSynthesisUtterance(story.paragraphs[startIdx]);
    utter.lang = 'ar-EG';
    utter.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const ar = voices.find((v) => v.lang.startsWith('ar'));
    if (ar) utter.voice = ar;
    utter.onend = () => {
      if (startIdx < story.paragraphs.length - 1) {
        fallbackSpeech(story, startIdx + 1);
      } else {
        setIsPlaying(false);
      }
    };
    setIsPlaying(true);
    setAudioStatus('يُروى الآن بصوت الجهاز الاحتياطي (أوفلاين)');
    window.speechSynthesis.speak(utter);
  };

  const playStoryWithAIVoice = async (story: ProphetStory) => {
    stopAllAudio();
    const fullText = `${story.prophet}. ${story.title}.\n\n${story.paragraphs.join('\n\n')}\n\nالعبرة: ${story.lesson}`;
    const voice = settings.storyVoice || 'Charon';
    const cacheKey = `story_tts_${story.id}_${voice}`;

    setAiLoading(true);
    setAudioStatus('جارٍ تجهيز الصوت الهادئ بالذكاء الاصطناعي...');

    try {
      // 1. Check offline IndexedDB cache first (instant replay!)
      let audioBase64 = await idbGet<string>(cacheKey);
      let mimeType = 'audio/wav';

      if (!audioBase64) {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: fullText, voice }),
        });

        if (!res.ok) {
          throw new Error('TTS unavailable');
        }
        const json = await res.json();
        audioBase64 = json.audioBase64;
        mimeType = json.mimeType || 'audio/wav';
        if (audioBase64) {
          await idbSet(cacheKey, audioBase64);
        }
      }

      if (!audioBase64) throw new Error('Empty audio');

      const binary = atob(audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: mimeType });
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;

      const audio = new Audio(url);
      audioElRef.current = audio;
      audio.onplay = () => {
        setIsPlaying(true);
        setAiLoading(false);
        setAudioStatus('يُروى الآن بصوت هادئ واقعي — ومحفوظ للعمل أوفلاين');
      };
      audio.onended = () => {
        setIsPlaying(false);
        setAudioStatus('انتهت القصة بسلام.');
      };
      audio.onerror = () => {
        setAiLoading(false);
        fallbackSpeech(story, 0);
      };
      await audio.play();
    } catch {
      setAiLoading(false);
      fallbackSpeech(story, 0);
    }
  };

  const togglePlayPause = () => {
    if (!selectedStory) return;
    if (audioElRef.current && audioElRef.current.src) {
      if (isPlaying) {
        audioElRef.current.pause();
        setIsPlaying(false);
      } else {
        audioElRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }
    if (isPlaying) {
      stopAllAudio();
    } else {
      playStoryWithAIVoice(selectedStory);
    }
  };

  const openStory = (story: ProphetStory) => {
    stopAllAudio();
    setAudioStatus('');
    setActivePara(0);
    setSelectedStory(story);
  };

  const closeStory = () => {
    stopAllAudio();
    setSelectedStory(null);
  };

  const featuredStory = PROPHETS_STORIES[0];
  const otherStories = PROPHETS_STORIES.slice(1);

  return (
    <div className="emerald-velvet rounded-[32px] p-5 sm:p-7 text-white shadow-xl border-2 border-[#C59B43]/45 space-y-6 pb-10">
      {/* Header */}
      <header className="text-center space-y-2">
        <h1 className="gold-embossed-text font-display text-4xl sm:text-5xl font-bold">
          قصص الأنبياء
        </h1>
        <p className="text-sm text-[#E2ECE7] max-w-xl mx-auto">
          استمع إلى القصص بصوت هادئ واقعي مولّد بالذكاء الاصطناعي مع لوحات فنية إسلامية معبّرة
        </p>

        {/* Voice Style Selector */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-[#FCE6AA]">اختر نبرة الراوي:</span>
          {VOICE_OPTIONS.map((v) => (
            <button
              key={v.id}
              onClick={() => updateSettings({ storyVoice: v.id })}
              className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold transition ${
                (settings.storyVoice || 'Charon') === v.id
                  ? 'bg-[#E6C77A] text-[#083024]'
                  : 'bg-white/10 text-white/90 hover:bg-white/20'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </header>

      {/* Featured Story Card (Matching reference Meta_AI_AQP6NikM...) */}
      <article
        onClick={() => openStory(featuredStory)}
        className="group cursor-pointer overflow-hidden rounded-3xl border-2 border-[#C59B43]/70 bg-[#072B20] shadow-xl transition hover:border-[#F5DC98]"
      >
        <div className="relative h-64 sm:h-72 w-full overflow-hidden">
          <img
            src={featuredStory.imageUrl}
            alt={featuredStory.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05231A] via-[#05231A]/30 to-transparent" />
          <div className="absolute bottom-5 right-5 left-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#FCE6AA]">
                {featuredStory.prophet} · {featuredStory.durationLabel}
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                {featuredStory.title}
              </h2>
            </div>
            <span className="gold-metallic-btn flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-extrabold text-[#1E1404]">
              <Volume2 className="h-4 w-4" />
              استمع الآن
            </span>
          </div>
        </div>
      </article>

      {/* Sleek Horizontal Gold-Bordered List Cards (Matching Meta_AI_AQP0epRA...) */}
      <div className="space-y-3.5">
        <h2 className="font-display text-2xl font-bold text-[#FCE6AA]">القصص المميزة</h2>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {otherStories.map((story) => (
            <article
              key={story.id}
              onClick={() => openStory(story)}
              className="group cursor-pointer flex items-center gap-4 rounded-2xl border border-[#C59B43]/65 bg-[#083326]/85 p-3 transition hover:bg-[#0D4635] hover:border-[#F5DC98] shadow-md"
            >
              <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-[#C59B43]/50 bg-[#052219]">
                <img
                  src={story.imageUrl}
                  alt={story.title}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-transform duration-500 ${
                    story.cropFrame
                      ? 'scale-[1.24] group-hover:scale-[1.28]'
                      : 'group-hover:scale-[1.06]'
                  }`}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-[#FCE6AA] truncate">
                  {story.prophet}
                </p>
                <h3 className="mt-0.5 font-display text-xl font-bold text-white leading-snug">
                  {story.title}
                </h3>
                <p className="mt-1 text-xs text-white/75 line-clamp-1">
                  {story.subtitle} · {story.durationLabel}
                </p>
              </div>

              <ChevronLeft className="h-5 w-5 shrink-0 text-[#FCE6AA] transition-transform group-hover:-translate-x-1" />
            </article>
          ))}
        </div>
      </div>

      {/* Story Audio Player & Reader Modal */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeStory}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FFFDF8] text-[#14251E] shadow-2xl border-2 border-[#C59B43]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 w-full overflow-hidden bg-[#083326]">
              <img
                src={selectedStory.imageUrl}
                alt={selectedStory.title}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${selectedStory.cropFrame ? 'scale-[1.24]' : ''}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05231A]/90 via-[#05231A]/25 to-transparent" />
              <button
                onClick={closeStory}
                aria-label="إغلاق"
                className="absolute top-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 right-5 left-5 text-white">
                <p className="text-xs font-bold text-[#FCE6AA]">{selectedStory.prophet}</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  {selectedStory.title}
                </h2>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Calm AI Audio Controls */}
              <div className="rounded-2xl bg-gradient-to-l from-[#0B4A38] to-[#0F5B45] p-4 text-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlayPause}
                    disabled={aiLoading}
                    className="gold-metallic-btn flex h-12 w-12 items-center justify-center rounded-full text-[#1A1204] hover:brightness-105 transition disabled:opacity-70 cursor-pointer"
                    aria-label={isPlaying ? 'إيقاف مؤقت' : 'استماع بصوت هادئ'}
                  >
                    {aiLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="h-5 w-5 fill-current" />
                    ) : (
                      <Play className="h-5 w-5 fill-current translate-x-[-1px]" />
                    )}
                  </button>

                  <div>
                    <p className="text-sm font-bold text-[#FCE6AA]">
                      {aiLoading
                        ? 'جارٍ توليد الصوت الهادئ...'
                        : isPlaying
                        ? 'جاري السرد الصوتي الهادئ'
                        : 'تشغيل القصة بصوت الذكاء الاصطناعي'}
                    </p>
                    <p className="text-[11px] text-white/80">
                      {audioStatus || 'تُحفظ القصة صوتياً على هاتفك بعد أول تشغيل لتعمل أوفلاين'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {(isPlaying || aiLoading) && (
                    <button
                      onClick={stopAllAudio}
                      aria-label="إيقاف"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
                    >
                      <Square className="h-4 w-4 fill-current" />
                    </button>
                  )}
                  <button
                    onClick={() =>
                      onShareCard({
                        kicker: selectedStory.prophet,
                        title: selectedStory.title,
                        mainText: selectedStory.lesson,
                        subText: selectedStory.subtitle,
                        theme: 'emerald',
                      })
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
                    aria-label="مشاركة العبرة"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {selectedStory.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className={`rounded-2xl p-3.5 text-base leading-8 transition ${
                      isPlaying && activePara === idx
                        ? 'bg-[#E6F0EC] text-[#0B4A38] font-medium'
                        : 'bg-[#FAF5E9]/70 text-[#14251E]'
                    }`}
                  >
                    {p}
                  </p>
                ))}
              </div>

              <div className="rounded-2xl border-2 border-[#C59B43]/45 bg-[#FFF8E6] p-4">
                <p className="text-xs font-bold text-[#9A6F20]">العبرة الإيمانية</p>
                <p className="mt-1 font-display text-xl text-[#0B4A38]">
                  {selectedStory.lesson}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
