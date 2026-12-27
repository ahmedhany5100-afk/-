import React from 'react';
import { Share2 } from 'lucide-react';
import { PROPHETS_DUAS } from '../data/prophetsDuas';
import type { ShareCardPayload } from '../lib/cardGenerator';

interface ProphetsDuasPageProps {
  onShareCard: (payload: ShareCardPayload) => void;
}

export const ProphetsDuasPage: React.FC<ProphetsDuasPageProps> = ({ onShareCard }) => {
  return (
    <div className="space-y-6 pb-12">
      <header className="emerald-velvet rounded-[32px] p-6 sm:p-7 text-center text-white shadow-xl border-2 border-[#C59B43]/55">
        <h1 className="gold-embossed-text font-display text-3xl sm:text-5xl font-bold">
          أدعية الأنبياء
        </h1>
        <p className="mt-2 text-sm text-[#E2ECE7] max-w-xl mx-auto">
          مناجاة الأنبياء عليهم السلام كما وردت في القرآن الكريم — اضغط مشاركة لتحويل أي دعاء إلى كارت ذهبي فاخر لحالة واتساب
        </p>
      </header>

      {/* Elegant gleaming 2-column grid matching luxury Dua card reference */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PROPHETS_DUAS.map((item) => (
          <article
            key={item.id}
            className="card-sheen emerald-velvet flex flex-col justify-between rounded-3xl p-6 border-2 border-[#C59B43]/65 shadow-lg transition hover:border-[#F5DC98] hover:-translate-y-0.5"
          >
            <div className="relative flex flex-col items-center text-center">
              <span aria-hidden="true" className="text-xs text-[#E6C77A] opacity-80 mb-2">
                ✦ ❖ ✦
              </span>
              <p className="gold-embossed-text font-quran text-2xl sm:text-[26px] leading-[2.25]">
                ﴿{item.dua}﴾
              </p>
            </div>

            <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-[#E6C77A]/30 pt-3.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#FCE6AA]">{item.prophet}</p>
                <p className="text-[11px] text-white/75">سورة {item.reference}</p>
              </div>
              <button
                onClick={() =>
                  onShareCard({
                    kicker: 'دعاء الأنبياء',
                    mainText: `﴿${item.dua}﴾`,
                    subText: item.prophet,
                    footerMeta: `سورة ${item.reference}`,
                    isQuran: true,
                    theme: 'emerald',
                  })
                }
                aria-label={`مشاركة ${item.prophet}`}
                className="gold-metallic-btn flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold text-[#1E1404] hover:brightness-105 transition cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                مشاركة
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
