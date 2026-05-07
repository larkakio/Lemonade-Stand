import type { Metadata } from 'next';
import { Orbitron, Share_Tech_Mono } from 'next/font/google';
import './globals.css';
import { Web3Providers } from '@/components/Web3Providers';
import { getBaseAppIdMetaContent } from '@/lib/env';

const display = Orbitron({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '700', '900'],
});

const mono = Share_Tech_Mono({
  variable: '--font-mono-game',
  subsets: ['latin'],
  weight: '400',
});

export const metadata: Metadata = {
  title: 'Neon Lemonade Syndicate',
  description:
    'Cyberpunk lemonade stand sim on Base — swipe to serve, stack profit, daily chain check-in.',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
      'https://lemonade-stand-psi.vercel.app',
  ),
  icons: {
    icon: [{ url: '/app-icon.jpg', type: 'image/jpeg' }],
    apple: [{ url: '/app-icon.jpg', type: 'image/jpeg' }],
  },
  openGraph: {
    title: 'Neon Lemonade Syndicate',
    description: 'Swipe-to-serve cyberpunk lemonade economics on Base.',
    images: ['/app-thumbnail.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const baseAppId = getBaseAppIdMetaContent();

  return (
    <html
      lang="en"
      className={`${display.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <meta name="base:app_id" content={baseAppId} />
      </head>
      <body className="min-h-dvh overflow-x-hidden bg-[#03050c] text-slate-100">
        <Web3Providers>{children}</Web3Providers>
      </body>
    </html>
  );
}
