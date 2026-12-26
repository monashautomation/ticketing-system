import type { Metadata } from 'next';
import Script from 'next/script';
import { Toaster } from '@monashautomation/ui/sonner';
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
        {/* Clear of the shared phone tab bar. */}
        <Toaster position="bottom-right" mobileOffset={{ bottom: 88 }} />
        <Script src={APP_SWITCHER_SCRIPT} strategy="afterInteractive" />
      </body>
    </html>
  );
}
