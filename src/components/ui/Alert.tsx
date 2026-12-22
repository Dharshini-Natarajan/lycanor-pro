import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

type AlertTone = 'info' | 'success' | 'warning' | 'error';

const STYLES: Record<AlertTone, { box: string; Icon: React.ComponentType<{ className?: string }> }> = {
  info: {
    box: 'border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]',
    Icon: Info,
  },
  success: {
    box: 'border-[#09090B]/30 bg-[#F4F4F5] text-[#09090B] dark:border-[#E4E4E7]/30 dark:bg-[#27272A] dark:text-white',
    Icon: CheckCircle2,
  },
  warning: {
    box: 'border-[#A1A1AA] bg-[#FAFAFA] text-[#09090B] dark:border-[#52525B] dark:bg-[#18181B] dark:text-[#FAFAFA]',
    Icon: AlertTriangle,
  },
  error: {
    box: 'border-[#09090B] bg-[#F4F4F5] text-[#09090B] dark:border-[#E4E4E7] dark:bg-[#27272A] dark:text-white',
    Icon: AlertCircle,
  },
};

export function Alert({
  tone = 'info',
  title,
  children,
  className = '',
}: {
  tone?: AlertTone;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { box, Icon } = STYLES[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${box} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  );
}
