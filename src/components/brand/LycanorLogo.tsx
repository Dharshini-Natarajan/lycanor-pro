import React from 'react';

export function LycanorLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-dark">
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="lycanorCrestGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6558E8" />
            <stop offset="55%" stopColor="#8377F5" />
            <stop offset="100%" stopColor="#35C9C3" />
          </linearGradient>
          <linearGradient id="lycanorGoldAccent" x1="20" y1="8" x2="44" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F4C95D" />
            <stop offset="100%" stopColor="#FF786B" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#20213A" />
        {/* Broken outer ring matching LYCANOR crest */}
        <path
          d="M24 11.5C15.5 14.8 9.5 23.1 9.5 32.8C9.5 41.2 14.1 48.6 21 52.5"
          stroke="url(#lycanorCrestGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M40 11.5C48.5 14.8 54.5 23.1 54.5 32.8C54.5 41.2 49.9 48.6 43 52.5"
          stroke="url(#lycanorCrestGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Sharp geometric wolf-crown emblem */}
        <path
          d="M32 7L35.5 25L46 14L41.5 32L45.5 39L32 56L18.5 39L22.5 32L18 14L28.5 25L32 7Z"
          fill="url(#lycanorGoldAccent)"
        />
        {/* Inner eyes & nose geometric cutouts */}
        <path d="M24.5 28L28.5 30.5L26 33.5L24.5 28Z" fill="#20213A" />
        <path d="M39.5 28L35.5 30.5L38 33.5L39.5 28Z" fill="#20213A" />
        <path d="M32 34.5L34.2 41L32 45L29.8 41L32 34.5Z" fill="#20213A" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-[0.14em] text-dark">LYCANOR</span>
          <span className="mt-0.5 text-[9.5px] font-semibold tracking-[0.18em] text-grey">
            TRUTH WITH DARE
          </span>
        </span>
      )}
    </span>
  );
}
