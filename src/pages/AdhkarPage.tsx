import React, { useMemo, useState } from 'react';
import { ChevronRight, RotateCcw, Share2, Check } from 'lucide-react';
import { ADHKAR_CATEGORIES } from '../data/adhkar';
import type { AppSettings } from '../lib/storage';
import type { ShareCardPayload } from '../lib/cardGenerator';
import { playTasbeehTick } from '../lib/audio';

interface AdhkarPageProps {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  onShareCard: (payload: ShareCardPayload) => void;
}

export const AdhkarPage: React.FC<AdhkarPageProps> = ({
  settings,
  updateSettings,
  onShareCard,
}) => {
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

  const activeCategory = useMemo(
    () => ADHKAR_CATEGORIES.find((c) => c.id === activeCategoryId) || null,
    [activeCategoryId]
  );

  const handleCount = (catId: string, itemId: string, target: number) => {
    const catMap = settings.adhkarProgress[catId] || {};
    const cur = catMap[itemId] || 0;
    if (cur >= target) return;
    playTasbeehTick();
    if (navigator.vibrate) navigator.vibrate(12);
    updateSettings({
      adhkarProgress: {
        ...settings.adhkarProgress,
        [catId]: {
          ...catMap,
          [itemId]: cur + 1,
        },
      },
    });
  };

  const handleResetCategory = (catId: string) => {
    const next = { ...settings.adhkarProgress };
    delete next[catId];
    updateSettings({ adhkarProgress: next });
  };

  if (!activeCategory) {
    return (
      <div className="space-y-6 pb-10">
        <header>
          <h1 className="font-display text-3xl font-bold text-[#0F4C3A]">
            الأذكار الشاملة والأحاديث النبوية
          </h1>
          <p className="mt-1 text-sm text-[#52615A]">
            محتوى كامل وموثّق يعمل بدون إنترنت — اختر القسم لبدء القراءة والتسبيح
          </p>
        </header>

        {/* Clean 2-column grid of symmetrical category squares */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {ADHKAR_CATEGORIES.map((cat) => {
            const catMap = settings.adhkarProgress[cat.id] || {};
            const completed = cat.items.filter((i) => (catMap[i.id] || 0) >= i.count).length;
            const allDone = completed === cat.items.length && cat.items.length > 0;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className={`group flex min-h-[140px] flex-col justify-between rounded-3xl p-4 sm:p-5 text-right border transition shadow-sm hover:-translate-y-0.5 ${
                  allDone
                    ? 'bg-[#E8F1ED] border-[#0F4C3A]/40'
                    : 'bg-[#FFFDF9] border-[#B88E3E]/25 hover:border-[#0F4C3A]/40'
                }`}
              >
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F4C3A] leading-snug">
                    {cat.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#52615A] line-clamp-2">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px] font-bold text-[#B88E3E] border-t border-[#0F4C3A]/10 pt-2.5 tabular-nums">
                  <span>{cat.items.length} ذكراً</span>
                  <span className="text-[#0F4C3A]">
                    {allDone ? 'مكتمل ✓' : `${completed}/${cat.items.length}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const catMap = settings.adhkarProgress[activeCategory.id] || {};

  return (
    <div className="space-y-5 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setActiveCategoryId(null)}
          className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFFDF9] border border-[#B88E3E]/30 px-3.5 text-sm font-bold text-[#0F4C3A] hover:bg-[#F2EBDC] transition"
        >
          <ChevronRight className="h-4 w-4" />
          كل الأقسام
        </button>

        <button
          onClick={() => handleResetCategory(activeCategory.id)}
          className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F2EBDC] px-3.5 text-xs font-bold text-[#52615A] hover:text-[#0F4C3A] transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          إعادة تعيين العدادات
        </button>
      </div>

      <header className="rounded-3xl bg-gradient-to-l from-[#0F4C3A] to-[#155C47] p-5 text-white">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">{activeCategory.title}</h1>
        <p className="mt-1 text-xs text-[#E8D097]">{activeCategory.subtitle}</p>
      </header>

      {/* Balanced 2-column grid on tablet/desktop, crisp full stack on very small screens */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {activeCategory.items.map((item) => {
          const cur = catMap[item.id] || 0;
          const done = cur >= item.count;
          const remaining = Math.max(0, item.count - cur);
          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-3xl p-5 border transition shadow-sm ${
                done
                  ? 'bg-[#E8F1ED] border-[#0F4C3A]/35'
                  : 'bg-[#FFFDF9] border-[#B88E3E]/25'
              }`}
            >
              <div>
                <p className="font-display text-xl leading-[1.95] text-[#14231D]">
                  {item.text}
                </p>
                {item.virtue && (
                  <p className="mt-2.5 text-xs leading-6 text-[#52615A]">
                    {item.virtue}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#0F4C3A]/10 pt-3">
                <button
                  onClick={() => handleCount(activeCategory.id, item.id, item.count)}
                  className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition active:scale-[0.98] tabular-nums ${
                    done
                      ? 'bg-[#0F4C3A]/15 text-[#0F4C3A]'
                      : 'bg-[#0F4C3A] text-white hover:bg-[#16614B]'
                  }`}
                >
                  {done ? (
                    <>
                      <Check className="h-4 w-4" />
                      تم بحمد الله
                    </>
                  ) : (
                    <span>
                      التكرار: {remaining} / {item.count}
                    </span>
                  )}
                </button>

                <button
                  onClick={() =>
                    onShareCard({
                      kicker: activeCategory.title,
                      mainText: item.text,
                      subText: item.virtue,
                      theme: 'emerald',
                    })
                  }
                  aria-label="مشاركة الذكر كصورة"
                  className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#B88E3E]/35 bg-[#FAF6EE] text-[#0F4C3A] hover:bg-[#E8F1ED] transition"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
