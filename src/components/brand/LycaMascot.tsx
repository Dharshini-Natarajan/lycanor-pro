import React from 'react';

export function LycaMascot({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Lyca AI Study Assistant mascot"
      role="img"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="lycaBg" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#09090B" />
          <stop offset="100%" stopColor="#71717A" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#lycaBg)" fillOpacity="0.16" />
      <path d="M16 25L12 10L25 18Z" fill="#09090B" />
      <path d="M48 25L52 10L39 18Z" fill="#09090B" />
      <path d="M17 22L15 14L23 19Z" fill="#A1A1AA" />
      <path d="M47 22L49 14L41 19Z" fill="#A1A1AA" />
      <ellipse cx="32" cy="36" rx="20" ry="18" fill="#18181B" />
      <path
        d="M16 38C16 30.5 22 25 32 25C42 25 48 30.5 48 38C48 45.5 41 51.5 32 51.5C23 51.5 16 45.5 16 38Z"
        fill="#FFFFFF"
      />
      <circle cx="25" cy="36" r="2.8" fill="#09090B" />
      <circle cx="39" cy="36" r="2.8" fill="#09090B" />
      <circle cx="25.9" cy="35" r="1" fill="#FFFFFF" />
      <circle cx="39.9" cy="35" r="1" fill="#FFFFFF" />
      <path d="M29 41.5L32 44.5L35 41.5Z" fill="#71717A" />
      <path
        d="M27 46C28.8 47.6 35.2 47.6 37 46"
        stroke="#09090B"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="50" cy="14" r="3" fill="#A1A1AA" />
    </svg>
  );
}
