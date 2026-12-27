import React, { useState } from 'react';
import { MessageCircle, Share2 } from 'lucide-react';
import type { CardTheme, ShareCardPayload } from '../lib/cardGenerator';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface GiftAndAboutPageProps {
  onShareCard: (payload: ShareCardPayload) => void;
}

const CONTACT_TARGET = ['2010', '1719', '7034'].join('');

const BLESSINGS_LOVE = ['ربنا يحفظها', 'ربنا يحفظه', 'ربنا يحفظهم', 'بارك الله في عمره'];
const BLESSINGS_SADAQAH = ['رحمه الله', 'رحمها الله', 'رحمهم الله', 'في ميزان حسناته'];

export const GiftAndAboutPage: React.FC<GiftAndAboutPageProps> = ({ onShareCard }) => {
  const [cardType, setCardType] = useState<'love' | 'sadaqah'>('love');
  const [recipientName, setRecipientName] = useState('ام سجدة انوش');
  const [blessing, setBlessing] = useState('ربنا يحفظها');
  const [theme, setTheme] = useState<CardTheme>('emerald');

  const displayName =
    recipientName.trim() || (cardType === 'love' ? 'ام سجدة انوش' : 'رحمه الله');

  const cardSubtitle = cardType === 'love' ? 'إهداء محبة في الله' : 'صدقة جارية على روح';

  const cardBody =
    cardType === 'love'
      ? 'أحبيت لك الخير فشاركتك تطبيق آفاق السيرة — نسألكم الدعاء بظهر الغيب.'
      : `اللهم اغفر لـ ${displayName} وارحمه، واجعل هذا العمل صدقة جارية في ميزان حسناته.`;

  const switchType = (next: 'love' | 'sadaqah') => {
    setCardType(next);
    setBlessing(next === 'love' ? BLESSINGS_LOVE[0] : BLESSINGS_SADAQAH[0]);
  };

  const handleShareGift = () => {
    onShareCard({
      kicker: cardSubtitle,
      title: `إلى: ${displayName}\n${blessing}`,
      mainText: cardBody,
      theme,
      isGift: true,
    });
  };

  const blessingOptions = cardType === 'love' ? BLESSINGS_LOVE : BLESSINGS_SADAQAH;

  return (
    <div className="mx-auto max-w-lg space-y-5 pb-12">
      {/* 1. Luxury Gift Card Prominently AT THE VERY TOP */}
      <div className="flex justify-center">
        <div
          className={`relative w-full max-w-[380px] rounded-[28px] p-2.5 shadow-2xl border-[3px] border-[#DFB657] ${
            theme === 'cream'
              ? 'mushaf-parchment text-[#0B3E2E]'
              : theme === 'gold'
              ? 'bg-gradient-to-b from-[#D4A43F] via-[#9C701B] to-[#4E3408] text-white'
              : theme === 'bronze'
              ? 'bg-gradient-to-b from-[#B97B47] via-[#6E401F] to-[#341A0A] text-white'
              : theme === 'midnight'
              ? 'bg-gradient-to-b from-[#1B423A] via-[#0B231F] to-[#040F0D] text-white'
              : 'emerald-velvet text-white'
          }`}
        >
          <div className="relative flex min-h-[440px] flex-col items-center justify-between rounded-[20px] border-2 border-[#E6C77A]/80 px-5 py-6 text-center">
            <span aria-hidden="true" className="absolute top-1.5 right-1.5 h-5 w-5 border-t-[3px] border-r-[3px] border-[#F6DD93] rounded-tr-md" />
            <span aria-hidden="true" className="absolute top-1.5 left-1.5 h-5 w-5 border-t-[3px] border-l-[3px] border-[#F6DD93] rounded-tl-md" />
            <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 h-5 w-5 border-b-[3px] border-r-[3px] border-[#F6DD93] rounded-br-md" />
            <span aria-hidden="true" className="absolute bottom-1.5 left-1.5 h-5 w-5 border-b-[3px] border-l-[3px] border-[#F6DD93] rounded-bl-md" />

            {/* Crescent + Open Quran Medallion */}
            <div className="flex flex-col items-center">
              <svg viewBox="0 0 96 96" className="h-16 w-16 drop-shadow-lg" aria-hidden="true">
                <defs>
                  <linearGradient id="giftGoldTop" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFF2BF" />
                    <stop offset="50%" stopColor="#D8AD4E" />
                    <stop offset="100%" stopColor="#8F6419" />
                  </linearGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="rgba(0,0,0,0.22)" stroke="url(#giftGoldTop)" strokeWidth="3.5" />
                <path d="M56 22 A24 24 0 1 0 56 64 A19 19 0 1 1 56 22 Z" fill="url(#giftGoldTop)" />
                <path
                  d="M48 64 Q36 56 24 60 L24 72 Q36 68 48 76 Q60 68 72 72 L72 60 Q60 56 48 64 Z"
                  fill="url(#giftGoldTop)"
                />
                <path d="M48 31l2.5 6 6.5.8-5 4.2 1.5 6.3L48 45l-5.5 3.3 1.5-6.3-5-4.2 6.5-.8Z" fill="#FFF3C4" />
              </svg>

              <h1
                className={`mt-1.5 font-display text-3xl font-bold ${
                  theme === 'cream' ? 'text-[#0B4A38]' : 'gold-embossed-text'
                }`}
              >
                آفاق السيرة
              </h1>
              <p className={`text-sm font-bold ${theme === 'cream' ? 'text-[#8C6419]' : 'text-[#F5DC98]'}`}>
                {cardSubtitle}
              </p>
            </div>

            <div className="my-1.5 flex w-4/5 items-center gap-2 opacity-80">
              <span className="h-[1px] flex-1 bg-current" />
              <span className="text-xs text-[#E6C77A]">◆</span>
              <span className="h-[1px] flex-1 bg-current" />
            </div>

            <div className="space-y-1">
              <p
                className={`font-display text-3xl font-bold leading-snug ${
                  theme === 'cream' ? 'text-[#0B4A38]' : 'gold-embossed-text'
                }`}
              >
                إلى: {displayName}
              </p>
              <p
                className={`font-display text-2xl font-bold ${
                  theme === 'cream' ? 'text-[#9A6F20]' : 'gold-embossed-text'
                }`}
              >
                {blessing}
              </p>
            </div>

            <p className={`text-xs sm:text-sm leading-7 font-medium max-w-[260px] ${theme === 'cream' ? 'text-[#31423B]' : 'text-white/95'}`}>
              {cardBody}
            </p>

            <div className="gold-metallic-btn mt-3 w-full rounded-xl border-2 border-[#FFF1C4] px-4 py-2 text-[#1F1505]">
              <p className="font-display text-lg font-bold leading-tight">
                ✦ تطبيق آفاق السيرة ✦
              </p>
              <p className="text-[11px] font-extrabold opacity-90">صدقة جارية</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Simple Name Input Directly Underneath — Zero Excess Text */}
      <section className="rounded-3xl bg-white p-4 sm:p-5 shadow-md border-2 border-[#D9B155]/35 space-y-3.5">
        <input
          id="gift-name"
          type="text"
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          placeholder="اكتب اسم الشخص هنا..."
          aria-label="اسم الشخص"
          className="w-full min-h-[50px] rounded-2xl bg-[#FAF4E5] border-2 border-[#C59B43]/50 px-4 text-center text-lg font-bold text-[#0B4A38] focus:outline-none focus:ring-2 focus:ring-[#0B4A38]/25"
        />

        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F3EBD8] p-1">
          <button
            onClick={() => switchType('love')}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition cursor-pointer ${
              cardType === 'love' ? 'bg-[#0B4A38] text-[#FCE6AA]' : 'text-[#4C5F57]'
            }`}
          >
            إهداء محبة
          </button>
          <button
            onClick={() => switchType('sadaqah')}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition cursor-pointer ${
              cardType === 'sadaqah' ? 'bg-[#0B4A38] text-[#FCE6AA]' : 'text-[#4C5F57]'
            }`}
          >
            صدقة جارية
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {blessingOptions.map((b) => (
            <button
              key={b}
              onClick={() => setBlessing(b)}
              className={`min-h-[32px] rounded-full px-3 text-[11px] font-bold transition cursor-pointer ${
                blessing === b
                  ? 'bg-[#0B4A38] text-[#FCE6AA]'
                  : 'bg-[#F5EEDD] text-[#4C5F57] hover:bg-[#EAE0C8]'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3 pt-0.5">
          {(['emerald', 'gold', 'bronze', 'midnight', 'cream'] as CardTheme[]).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              aria-label={t}
              className={`h-7 w-7 rounded-full border-2 transition cursor-pointer ${
                t === 'emerald'
                  ? 'bg-[#0B4A38] border-[#E6C77A]'
                  : t === 'cream'
                  ? 'bg-[#F2E8D5] border-[#B88E3E]'
                  : t === 'gold'
                  ? 'bg-[#B08328] border-[#FFF1C4]'
                  : t === 'bronze'
                  ? 'bg-[#7A4A26] border-[#F0C89B]'
                  : 'bg-[#102924] border-[#C59B43]'
              } ${theme === t ? 'ring-2 ring-[#0B4A38] ring-offset-2' : 'opacity-80'}`}
            />
          ))}
        </div>

        <button
          onClick={handleShareGift}
          className="gold-metallic-btn flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-extrabold text-[#2A1C04] transition active:scale-[0.98] cursor-pointer"
        >
          <Share2 className="h-5 w-5" />
          إرسال الإهداء
        </button>
      </section>

      {/* Compact Developer Footer */}
      <footer className="flex items-center justify-between rounded-2xl bg-white/90 px-4 py-3 border border-[#D9B155]/30">
        <div>
          <p className="text-[11px] text-[#4C5F57]">صدقة جارية · تطوير</p>
          <p className="font-sans text-sm font-extrabold text-[#0B4A38]" dir="ltr">
            Ahmed abohany
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <a
            href={`https://wa.me/${CONTACT_TARGET}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="تواصل معنا عبر واتساب"
            title="تواصل والاقتراحات"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B4A38] text-[#FCE6AA] hover:bg-[#14654D] transition shadow"
          >
            <MessageCircle className="h-5 w-5" />
          </a>
        </div>
      </footer>
    </div>
  );
};
