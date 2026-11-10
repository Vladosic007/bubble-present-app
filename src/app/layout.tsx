import '@/app/globals.css';
import { Nunito } from 'next/font/google';
import ZoomBlocker from "../components/ZoomBlocker";
import AttributionTracker from "../components/AttributionTracker";
import PushOptIn from "../components/PushOptIn";
import type { Metadata } from 'next';

// Бренд-шрифт эталона — Nunito (строчный округлый). Self-hosted через next/font.
const nunito = Nunito({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito-var',
  display: 'swap',
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: 'bubble present — доставка в Таганроге | good drinks. good mood.',
  description: 'bubble present — бабл-ти, кофе, матча и лимонады с доставкой и самовывозом в Таганроге. Заказ в 3 клика.',
  keywords: 'бабл ти таганрог, bubble tea таганрог, бабл презент, бабл кофе таганрог, матча таганрог, лимонад таганрог, доставка напитков таганрог, bubble present',
  openGraph: {
    title: 'bubble present — Таганрог',
    description: 'Бабл-ти, кофе, матча и лимонады с доставкой по Таганрогу. good drinks. good mood.',
    url: 'https://bubblepresent.ru',
    siteName: 'bubble present',
    images: [{ url: 'https://bubblepresent.ru/images/og-image.jpg', width: 1200, height: 630, alt: 'bubble present' }],
    locale: 'ru_RU',
    type: 'website',
  },
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://bubblepresent.ru' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={nunito.variable} suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#5C4591" />
        <link rel="apple-touch-icon" href="/images/icon-192.png" />
      </head>
      <body suppressHydrationWarning>
        <ZoomBlocker />
        <AttributionTracker />
        <PushOptIn />
        {children}
      </body>
    </html>
  );
}
