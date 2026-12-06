import Image from 'next/image';
import Link from 'next/link';
import { BarChart3, Inbox, KeyRound, LayoutList, Settings, Tag as TagIcon, Ticket, Users } from 'lucide-react';
import { getCurrentSession } from '@/lib/session';
import { listTicketGroupsForUser } from '@/server/ticketGroups';
import { SignInButton } from '@/components/SignInButton';
import { LogoutButton } from '@/components/LogoutButton';
import { ALL_APPS_URL } from '@/lib/allApps';
import { NotificationBell } from '@/components/NotificationBell';
import {
  avatarCircle,
  avatarName,
  headerAccount,
  headerBar,
  headerInner,
  headerLogo,
  headerNav,
  navLink,
} from '@/lib/styles';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2);
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`;
}

export async function AppHeader() {
  const session = await getCurrentSession();
  const role = session?.user.role as 'user' | 'admin' | undefined;
  const myGroups = session ? await listTicketGroupsForUser(session.user.id) : [];

  return (
    <header className={headerBar}>
      <div className={headerInner}>
        <Link href="/" className={headerLogo}>
          <Image
            src="/branding/logo-horizontal.png"
            alt="Monash Automation"
            width={160}
            height={34}
            priority
            className="h-7 w-auto"
          />
        </Link>

        {session && (
          <nav className={headerNav}>
            <Link href="/" className={`${navLink} inline-flex items-center gap-1.5`}>
              <Ticket className="h-4 w-4" />
              My Tickets
            </Link>
            {myGroups.length > 0 && (
              <Link href="/incoming" className={`${navLink} inline-flex items-center gap-1.5`}>
                <Inbox className="h-4 w-4" />
                Incoming
              </Link>
            )}
            <Link href="/api-tokens" className={`${navLink} inline-flex items-center gap-1.5`}>
              <KeyRound className="h-4 w-4" />
              API Tokens
            </Link>
            {role === 'admin' && (
              <>
                <Link href="/admin" className={`${navLink} inline-flex items-center gap-1.5`}>
                  <LayoutList className="h-4 w-4" />
                  Admin Queue
                </Link>
                <Link href="/admin/metrics" className={`${navLink} inline-flex items-center gap-1.5`}>
                  <BarChart3 className="h-4 w-4" />
                  Metrics
                </Link>
                <Link href="/admin/tags" className={`${navLink} inline-flex items-center gap-1.5`}>
                  <TagIcon className="h-4 w-4" />
                  Tags
                </Link>
                <Link href="/admin/ticket-groups" className={`${navLink} inline-flex items-center gap-1.5`}>
                  <Users className="h-4 w-4" />
                  Groups
                </Link>
                <Link href="/admin/settings" className={`${navLink} inline-flex items-center gap-1.5`}>
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
              </>
            )}
          </nav>
        )}

        <div className={headerAccount}>
          {session ? (
            <>
              <NotificationBell />
              <span className={`${avatarCircle} transition-transform hover:scale-105`}>
                {initials(session.user.name)}
              </span>
              <span className={avatarName}>{session.user.name}</span>
              <ma-app-switcher>
                <a href={ALL_APPS_URL} className={navLink}>
                  All apps
                </a>
              </ma-app-switcher>
              <LogoutButton />
            </>
          ) : (
            <SignInButton />
          )}
        </div>
      </div>
    </header>
  );
}
