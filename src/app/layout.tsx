import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ui/ThemeProvider';

export const metadata: Metadata = {
  title: {
    default: 'LYCANOR — Free Learning. Real Skills. Real Opportunities.',
    template: '%s | LYCANOR',
  },
  description:
    'An ecosystem where free structured learning meets practical skill verification and managed real-world project delivery.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[var(--ly-bg)] text-[var(--ly-text)] antialiased">
        <a
          href="#main-content"
          className="visually-hidden fixed left-4 top-4 z-50 rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white shadow-lg"
        >
          Skip to main content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
