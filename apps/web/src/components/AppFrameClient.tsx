'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  AppSidebar,
  type AppSidebarItem,
  AppSidebarLayout,
  type AppSidebarLinkProps,
  AppTabBar,
} from '@monashautomation/ui/app-sidebar';

function NextLink({ href, children, ...props }: AppSidebarLinkProps) {
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

export type FrameItem = Omit<AppSidebarItem, 'active'> & { exact?: boolean };

const isActive = (pathname: string, item: FrameItem) =>
  item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

/** The shared MA frame with Tickets' menu; works out which item is the current page. */
export function AppFrameClient({
  daily,
  admin,
  user,
  apps,
  children,
}: {
  daily: FrameItem[];
  admin: FrameItem[];
  user: ReactNode;
  apps: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // The most specific match wins, so /admin/tags doesn't also light up Admin queue.
  const all = [...daily, ...admin].filter((i) => isActive(pathname, i));
  const current = all.sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const mark = (items: FrameItem[]) => items.map((i) => ({ ...i, active: i.href === current }));
  const dailyItems = mark(daily);
  return (
    <AppSidebarLayout
      appName="Tickets"
      user={user}
      apps={apps}
      sidebar={
        <AppSidebar
          link={NextLink}
          groups={[{ items: dailyItems }, ...(admin.length ? [{ label: 'Admin', items: mark(admin) }] : [])]}
        />
      }
      tabBar={<AppTabBar link={NextLink} tabs={dailyItems} />}
    >
      {children}
    </AppSidebarLayout>
  );
}
