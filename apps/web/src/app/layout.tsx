import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { APP_SWITCHER_SCRIPT } from '@/lib/allApps';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Support Tickets',
  description: 'Ticketing system',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-bg font-sans text-text antialiased">
        {children}
        <Script src={APP_SWITCHER_SCRIPT} strategy="afterInteractive" />
      </body>
    </html>
  );
}
