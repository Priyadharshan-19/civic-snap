import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import BottomNav from '@/components/layout/BottomNav';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
});

export const metadata: Metadata = {
  title: 'Civic Snap — Snap the problem. Pin the proof.',
  description:
    'Mobile-first AI-powered street issue reporter. Snap potholes, broken streetlights, or garbage piles and drive real local action.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0F172A',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="font-sans antialiased bg-slate-200 text-slate-900">
        <AppProvider>
          <div className="relative mx-auto min-h-screen w-full max-w-md bg-[#F8FAFC] shadow-2xl overflow-x-hidden">
            <main className="min-h-screen pb-24">{children}</main>
            <BottomNav />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}