import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Inbox, ShieldCheck } from "lucide-react";
import { getCurrentSession } from "@/lib/session";
import { groupTicketsByStatus, listTicketsForUser } from "@/server/tickets";
import { AppHeader } from "@/components/AppHeader";
import { NewTicketForm } from "@/components/NewTicketForm";
import { SignInButton } from "@/components/SignInButton";
import { sanitizeCallbackUrl } from "@/lib/callbackUrl";
import {
    mutedText,
    page,
    pageHeader,
    pageTitle,
    signInBrand,
    signInCard,
    signInEyebrow,
    signInFootnote,
    signInGlow,
    signInGrid,
    signInPage,
    signInSubtitle,
    signInTitle,
} from "@/lib/styles";
import { StatusPill } from "@/lib/ticketStatus";

interface PageProps {
    searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function DashboardPage({ searchParams }: PageProps) {
    const session = await getCurrentSession();

    if (!session) {
        const { callbackUrl } = await searchParams;
        const safeCallbackUrl = sanitizeCallbackUrl(callbackUrl);

        return (
            <main className={signInPage}>
                <div className={signInGlow} aria-hidden="true" />
                <div className={signInGrid} aria-hidden="true" />

                <div className="w-full max-w-sm animate-fade-in-up">
                    <div className={signInBrand}>
                        <Image
                            src="/branding/logo-horizontal.png"
                            alt="Monash Automation"
                            width={220}
                            height={47}
                            priority
                            className="h-9 w-auto"
                        />
                        <p className={signInEyebrow}>Ticketing System</p>
                    </div>

                    <div className={signInCard}>
                        <h1 className={signInTitle}>Welcome back</h1>
                        <p className={signInSubtitle}>
                            Sign in with your Monash Automation account to submit and track support tickets.
                        </p>

                        <div className="mt-6">
                            <SignInButton size="lg" callbackUrl={safeCallbackUrl} auto />
                        </div>

                        <p className={signInFootnote}>
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Secured by Authentik single sign-on
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    const tickets = await listTicketsForUser(session.user.id);
    const { active, closedOrResolved } = groupTicketsByStatus(tickets);
    const activeTickets = Object.values(active).flat();

    return (
        <>
            <AppHeader />
            <main className={page}>
                <div className={pageHeader}>
                    <h1 className={pageTitle}>Your Tickets</h1>
                </div>

                <NewTicketForm />

                <ul className="mt-8 divide-y divide-border">
                    {activeTickets.map((ticket, index) => (
                        <TicketRow key={ticket.id} ticket={ticket} index={index} />
                    ))}
                    {tickets.length === 0 && (
                        <div className="flex flex-col items-center gap-2 py-12 text-center">
                            <Inbox className="h-8 w-8 text-text-tertiary" />
                            <p className={mutedText}>No tickets yet.</p>
                        </div>
                    )}
                </ul>

                {closedOrResolved.length > 0 && (
                    <details className="group mt-4">
                        <summary className="cursor-pointer list-none text-sm font-semibold uppercase tracking-wide text-text-secondary">
                            <span className="inline-block transition-transform group-open:rotate-90">▸</span>{" "}
                            Resolved &amp; Closed ({closedOrResolved.length})
                        </summary>
                        <ul className="mt-2 divide-y divide-border">
                            {closedOrResolved.map((ticket, index) => (
                                <TicketRow key={ticket.id} ticket={ticket} index={index} />
                            ))}
                        </ul>
                    </details>
                )}
            </main>
        </>
    );
}

function TicketRow({
    ticket,
    index,
}: {
    ticket: Awaited<ReturnType<typeof listTicketsForUser>>[number];
    index: number;
}) {
    return (
        <li
            className="animate-fade-in-up py-4"
            style={{ animationDelay: `${Math.min(index, 8) * 30}ms` }}
        >
            <Link
                href={`/t/${ticket.id}`}
                className="group flex items-center justify-between gap-4 rounded-md px-2 -mx-2 transition-all hover:translate-x-0.5 hover:bg-panel"
            >
                <div>
                    <p className="font-medium text-text">{ticket.title}</p>
                    <p className={mutedText}>
                        <span className="font-mono">{ticket.incidentNumber}</span>
                        {" · "}
                        {ticket.createdBy.name}
                        {ticket.assignees.length > 0
                            ? ` · assigned to ${ticket.assignees.map((a) => a.name).join(", ")}`
                            : ""}
                    </p>
                    {ticket.tags.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                            {ticket.tags.map((tag) => (
                                <span
                                    key={tag.id}
                                    className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium text-white"
                                    style={{ backgroundColor: tag.color }}
                                >
                                    {tag.name}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <StatusPill status={ticket.status} />
                    <ChevronRight className="h-4 w-4 text-text-tertiary opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
            </Link>
        </li>
    );
}
