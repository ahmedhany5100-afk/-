import React from 'react';
import { getReciterInitials } from '../data/reciters';

interface ReciterAvatarProps {
  name: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ReciterAvatar: React.FC<ReciterAvatarProps> = ({
  name,
  color,
  size = 'md',
}) => {
  const dims =
    size === 'sm'
      ? 'h-10 w-10 text-xs'
      : size === 'lg'
      ? 'h-14 w-14 text-lg'
      : 'h-12 w-12 text-sm';

  const initials = getReciterInitials(name);

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center rounded-full border-2 border-[#E6C77A] overflow-hidden shadow-md ${dims}`}
      style={{
        background: `radial-gradient(circle at 32% 24%, ${color} 0%, #093829 72%, #041C14 100%)`,
        boxShadow:
          '0 4px 12px rgba(8,59,44,0.35), inset 0 1px 2px rgba(255,244,204,0.55)',
      }}
      aria-hidden="true"
    >
      {/* Subtle ornate golden Islamic arch halo behind monogram */}
      <svg
        viewBox="0 0 48 48"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
      >
        <circle cx="24" cy="24" r="20" fill="none" stroke="#FCE6AA" strokeWidth="1" strokeDasharray="2 2.5" />
        <path
          d="M12 40c0-8 5.5-14 12-16 6.5 2 12 8 12 16"
          fill="#FCE6AA"
          opacity="0.25"
        />
      </svg>

      {/* Top tiny gold crescent glint */}
      <span className="pointer-events-none absolute top-1 h-1 w-3 rounded-full bg-gradient-to-l from-transparent via-[#FFF0BE] to-transparent opacity-75" />

      {/* Crisp embossed gold monogram */}
      <span
        className="relative font-display font-bold leading-none text-[#FCE8B2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
      >
        {initials}
      </span>
    </div>
  );
};
