import type { Metadata } from 'next';
import Script from 'next/script';
import { AppFrame } from '@/components/AppHeader';
import { APP_SWITCHER_SCRIPT } from '@/lib/allApps';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tickets · Monash Automation',
  description: 'Ticketing system',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg font-sans text-text antialiased">
        <AppFrame>{children}</AppFrame>
        <Script src={APP_SWITCHER_SCRIPT} strategy="afterInteractive" />
      </body>
    </html>
  );
}
