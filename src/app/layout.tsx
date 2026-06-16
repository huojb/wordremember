import type { Metadata, Viewport } from 'next';
import './globals.css';
import { PWARegister } from '@/components/PWARegister';
import { ThemeBody } from '@/components/ThemeBody';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: '词星球 LexiPlanet',
  description: '亲子背单词 — 爸爸高效数据驱动, 女儿趣味游戏化',
  manifest: `${basePath}/manifest.webmanifest`,
  applicationName: 'LexiPlanet',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LexiPlanet',
  },
};

export const viewport: Viewport = {
  themeColor: '#7c3aed',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <ThemeBody />
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
