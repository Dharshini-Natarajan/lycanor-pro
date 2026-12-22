import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent' | 'gradient';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#09090B] text-white hover:bg-[#18181B] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] active:scale-[0.99] border border-transparent shadow-xs',
  gradient:
    'bg-[#09090B] text-white hover:bg-[#18181B] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] active:scale-[0.99] border border-transparent shadow-xs',
  secondary:
    'bg-white text-[#09090B] hover:bg-[#F4F4F5] border border-[#09090B] dark:bg-[#18181B] dark:text-white dark:border-[#E4E4E7] dark:hover:bg-[#27272A]',
  outline:
    'bg-surface text-dark hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-border-subtle',
  ghost:
    'bg-transparent text-dark hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border border-transparent',
  accent:
    'bg-[#18181B] text-white hover:bg-[#09090B] border border-transparent shadow-xs dark:bg-[#E4E4E7] dark:text-[#09090B] dark:hover:bg-white',
  danger:
    'bg-[#18181B] text-white hover:bg-[#000000] border border-transparent shadow-xs dark:bg-[#E4E4E7] dark:text-[#09090B] dark:hover:bg-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-xs',
  md: 'min-h-11 px-4.5 py-2 text-sm',
  lg: 'min-h-12 px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
