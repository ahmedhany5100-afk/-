import React from 'react';
import { Award, Gem, Share2, Trophy } from 'lucide-react';
import type { ShareCardPayload } from '../lib/cardGenerator';

interface ChallengeCardsProps {
  totalCount: number;
  onShareCard: (payload: ShareCardPayload) => void;
}

export const ChallengeCards: React.FC<ChallengeCardsProps> = ({
  totalCount,
  onShareCard,
}) => {
  const tiers = [
    {
      target: 1000,
      tierLabel: 'المستوى البرونزي',
      shortTier: 'برونزي',
      theme: 'bronze' as const,
      bg: 'linear-gradient(125deg, #F0C495 0%, #B87643 45%, #6A3B1C 100%)',
      border: '#F3D2AC',
      text: '#FFF8F0',
      subText: '#FCE7CE',
      medalBg: 'radial-gradient(circle at 32% 28%, #FCE0BE 0%, #C57F47 55%, #5A2F12 100%)',
      Icon: Award,
    },
    {
      target: 5000,
      tierLabel: 'المستوى الزمردي',
      shortTier: 'زمردي',
      theme: 'emerald' as const,
      bg: 'linear-gradient(125deg, #4FB08B 0%, #116248 45%, #062D21 100%)',
      border: '#A7E6CC',
      text: '#F7FFF9',
      subText: '#D2F5E5',
      medalBg: 'radial-gradient(circle at 32% 28%, #C3F7E0 0%, #1B8A65 55%, #053324 100%)',
      Icon: Gem,
    },
    {
      target: 10000,
      tierLabel: 'المستوى الذهبي',
      shortTier: 'ذهبي',
      theme: 'gold' as const,
      bg: 'linear-gradient(125deg, #FFF0B3 0%, #D9A944 48%, #835912 100%)',
      border: '#FFF4C9',
      text: '#3A2506',
      subText: '#4F340B',
      medalBg: 'radial-gradient(circle at 32% 28%, #FFF7D6 0%, #E0AE42 55%, #7B5310 100%)',
      Icon: Trophy,
    },
  ];

  return (
    <div className="space-y-3.5 w-full">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-2xl font-bold text-[#0B4A38]">
            كروت التحدي والميداليات
          </h3>
          <p className="text-xs text-[#4C5F57]">
            أكمل التحديات واكسب ميداليتك اللامعة وشاركها مع أصدقائك صدقة جارية
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5">
        {tiers.map(({ target, tierLabel, shortTier, theme, bg, border, text, subText, medalBg, Icon }) => {
          const pct = Math.min(100, Math.round((totalCount / target) * 100));
          const reached = totalCount >= target;
          return (
            <div
              key={target}
              className="card-sheen plaque-shadow rounded-3xl p-4 sm:p-5 border-2 transition-transform hover:-translate-y-0.5"
              style={{
                background: bg,
                borderColor: border,
                color: text,
              }}
            >
              {/* Subtle Islamic Star corner watermarks (SVG geometry, no clutter) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 80"
                className="pointer-events-none absolute -top-4 -left-4 h-24 w-24 opacity-15"
              >
                <rect x="22" y="22" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2" />
                <rect
                  x="22"
                  y="22"
                  width="36"
                  height="36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  transform="rotate(45 40 40)"
                />
              </svg>

              <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  {/* 3D Sculpted Circular Medallion */}
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 shadow-xl"
                    style={{
                      background: medalBg,
                      borderColor: 'rgba(255,255,255,0.65)',
                    }}
                  >
                    <Icon className="h-8 w-8 text-white drop-shadow" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold opacity-90">
                      كارت الإنجاز · {tierLabel}
                    </p>
                    <p className="font-sans text-3xl font-extrabold leading-tight tabular-nums tracking-tight">
                      {target.toLocaleString('en-US')}
                      <span className="mr-2 font-display text-lg font-bold">
                        {shortTier}
                      </span>
                    </p>
                    <p className="text-[11px] font-medium mt-0.5 tabular-nums" style={{ color: subText }}>
                      {reached
                        ? 'مبارك! أتممت هذا الوسام بحمد الله ✓'
                        : `تقدمك: ${totalCount.toLocaleString('en-US')} من ${target.toLocaleString('en-US')} (${pct}%)`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    onShareCard({
                      kicker: `كارت الإنجاز · ${tierLabel}`,
                      medalValue: target.toLocaleString('en-US'),
                      medalLabel: `تسبيحة · ${shortTier}`,
                      title: reached ? 'أتممت التحدي بحمد الله' : 'في طريقي إلى هذا الوسام',
                      mainText: `اللهم اجعلني من الذاكرين الله كثيراً والذاكرات\nإجمالي تسبيحي: ${totalCount.toLocaleString('en-US')} تسبيحة`,
                      subText: 'شاركني الأجر وابدأ تحدي التسبيح اليوم',
                      theme,
                    })
                  }
                  className="flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-black/20 hover:bg-black/30 px-4 text-xs font-bold text-white backdrop-blur-sm border border-white/30 transition whitespace-nowrap cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  مشاركة الكارت
                </button>
              </div>

              {/* Crisp unobstructed progress bar */}
              <div className="relative mt-3.5 h-2 w-full overflow-hidden rounded-full bg-black/20">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(2, pct)}%`,
                    background: 'rgba(255,255,255,0.85)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
