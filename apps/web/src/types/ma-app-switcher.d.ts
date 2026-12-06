import type { DetailedHTMLProps, HTMLAttributes } from 'react';

/** <ma-app-switcher> from the Automation Dashboard (see src/lib/allApps.ts). */
declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'ma-app-switcher': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}
