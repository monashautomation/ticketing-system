import { AppShell } from '@monashautomation/ui/app-shell';
import { BarChart3, Inbox, KeyRound, LayoutList, Settings, Tag as TagIcon, Ticket, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { AppFrameClient, type FrameItem } from '@/components/AppFrameClient';
import { LogoutButton } from '@/components/LogoutButton';
import { NotificationBell } from '@/components/NotificationBell';
import { ALL_APPS_URL } from '@/lib/allApps';
import { getCurrentSession } from '@/lib/session';
import { listTicketGroupsForUser } from '@/server/ticketGroups';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2);
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`;
}

const apps = (
  <ma-app-switcher>
    <a href={ALL_APPS_URL} className="text-sm text-muted-foreground no-underline hover:text-foreground">
      All apps
    </a>
  </ma-app-switcher>
);

/**
 * The shared Monash Automation frame around every page: the same top bar as every MA app
 * (logo and app name top-left; Help, Apps and you top-right) and, when signed in, Tickets'
 * side menu under it. Signed out, just the top bar.
 */
export async function AppFrame({ children }: { children: ReactNode }) {
  const session = await getCurrentSession();
  if (!session) {
    return (
      <AppShell appName="Tickets" apps={apps}>
        {children}
      </AppShell>
    );
  }
  const isAdmin = session.user.role === 'admin';
  const myGroups = await listTicketGroupsForUser(session.user.id);

  const daily: FrameItem[] = [
    { label: 'My tickets', href: '/', icon: <Ticket aria-hidden />, exact: true },
    ...(myGroups.length > 0 ? [{ label: 'Incoming', href: '/incoming', icon: <Inbox aria-hidden /> }] : []),
    { label: 'API tokens', href: '/api-tokens', icon: <KeyRound aria-hidden /> },
  ];
  const admin: FrameItem[] = isAdmin
    ? [
        { label: 'Admin queue', href: '/admin', icon: <LayoutList aria-hidden />, exact: true },
        { label: 'Metrics', href: '/admin/metrics', icon: <BarChart3 aria-hidden /> },
        { label: 'Tags', href: '/admin/tags', icon: <TagIcon aria-hidden /> },
        { label: 'Groups', href: '/admin/ticket-groups', icon: <Users aria-hidden /> },
        { label: 'Settings', href: '/admin/settings', icon: <Settings aria-hidden /> },
      ]
    : [];

  const user = (
    <div className="flex items-center gap-1 sm:gap-2">
      <NotificationBell />
      <span
        aria-hidden
        className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
      >
        {initials(session.user.name)}
      </span>
      <span className="hidden max-w-40 truncate text-sm md:inline">{session.user.name}</span>
      <LogoutButton />
    </div>
  );

  return (
    <AppFrameClient daily={daily} admin={admin} user={user} apps={apps}>
      {children}
    </AppFrameClient>
  );
}
