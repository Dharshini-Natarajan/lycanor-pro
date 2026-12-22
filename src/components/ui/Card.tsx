import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  muted?: boolean;
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  muted = false,
  hoverable = false,
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-border-subtle ${
        muted ? 'bg-cream' : 'bg-surface'
      } shadow-[0_2px_10px_rgba(9,9,11,0.04)] ${
        hoverable ? 'ly-card-hover' : ''
      } ${PADDING_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
