import React from 'react';

type BadgeTone = 'neutral' | 'forest' | 'olive' | 'terracotta' | 'aqua' | 'yellow' | 'danger' | 'success';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F4F4F5] text-[#18181B] border-[#E4E4E7] dark:bg-[#27272A] dark:text-[#F4F4F5] dark:border-[#3F3F46]',
  forest: 'bg-[#09090B] text-white border-[#09090B] dark:bg-white dark:text-[#09090B] dark:border-white',
  olive: 'bg-[#FAFAFA] text-[#18181B] border-[#E4E4E7] dark:bg-[#18181B] dark:text-[#E4E4E7] dark:border-[#27272A]',
  terracotta: 'bg-[#F4F4F5] text-[#09090B] border-[#A1A1AA] dark:bg-[#27272A] dark:text-white dark:border-[#52525B]',
  aqua: 'bg-[#FAFAFA] text-[#18181B] border-[#E4E4E7] dark:bg-[#27272A] dark:text-[#F4F4F5] dark:border-[#3F3F46]',
  yellow: 'bg-[#F4F4F5] text-[#09090B] border-[#E4E4E7] dark:bg-[#27272A] dark:text-[#FAFAFA] dark:border-[#3F3F46]',
  danger: 'bg-[#18181B] text-white border-[#09090B] dark:bg-[#27272A] dark:text-white dark:border-[#52525B]',
  success: 'bg-[#09090B] text-white border-[#09090B] dark:bg-[#E4E4E7] dark:text-[#09090B] dark:border-[#E4E4E7]',
};

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
