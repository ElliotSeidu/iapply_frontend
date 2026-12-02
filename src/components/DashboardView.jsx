import React, { useMemo } from "react";
import {
    Briefcase,
    TrendingUp,
    Clock3,
    Award,
    Plus,
    ChevronRight,
    BellRing,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { CHANNEL_LABELS } from "../types/api";
import { StatusBadge } from "./ui/Status";

export const DashboardView = ({
    onSelectApplication,
    onOpenAddModal,
    onNavigateTab,
    searchQuery,
}) => {
    const { user } = useAuth();
    const { applications, reminders, analytics, isLoading } = useData();

    const recent = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        const pool = q
            ? applications.filter(
                  (a) =>
                      a.company_name.toLowerCase().includes(q) ||
                      a.role_title.toLowerCase().includes(q)
              )
            : applications;
        return pool.toSorted((a, b) => (a.updated_at < b.updated_at ? 1 : -1)).slice(0, 6);
    }, [applications, searchQuery]);

    const activeCount = applications.filter((a) =>
        ["applied", "oa", "interview"].includes(a.current_status)
    ).length;
    const offerCount = applications.filter((a) => a.current_status === "offer").length;

    // Follow-ups due within a week (same rule as the notification drawer)
    const dueSoon = useMemo(() => {
        const horizon = Date.now() + 1000 * 60 * 60 * 24 * 7;
        return reminders
            .filter((r) => !r.is_done && new Date(r.remind_at).getTime() <= horizon)
            .toSorted((a, b) => (a.remind_at < b.remind_at ? -1 : 1));
    }, [reminders]);
    const staleCount = analytics?.stale_count ?? 0;
    const needsAttention = dueSoon.length + staleCount;

    return (
        <div className="space-y-6">
            <section
                aria-labelledby="welcome-h"
                className="relative overflow-hidden bg-linear-to-br from-[#6d28d9] via-[#5b21b6] to-[#3b1380] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xl"
            >
                <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-white/10 blur-3xl pointer-events-none" aria-hidden="true" />
                <div className="relative space-y-1.5">
                    <h1 id="welcome-h" className="font-display text-(length:--text-headline) leading-tight font-extrabold tracking-tight">
                        Welcome back{user?.first_name ? `, ${user.first_name}` : ""}
                    </h1>
                    <p className="text-sm sm:text-base text-white/90">
                        {analytics?.total_applications ?? 0} total applications · {activeCount} active in your pipeline
                    </p>
                    {needsAttention > 0 && (
                        <p className="text-sm text-white/90 flex items-center gap-1.5 pt-1">
                            <BellRing className="w-4 h-4" aria-hidden="true" />
                            {needsAttention} thing{needsAttention === 1 ? "" : "s"} need{needsAttention === 1 ? "s" : ""} a follow-up
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    onClick={onOpenAddModal}
                    className="relative btn bg-white text-[#3b1380] hover:bg-white/90 shadow-lg shrink-0"
                >
                    <Plus className="w-4 h-4" aria-hidden="true" /> Add Application
                </button>
            </section>

            <section aria-label="Summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <StatCard icon={<Briefcase className="w-5 h-5" />} label="Total applications" value={analytics?.total_applications ?? 0} accent="primary" loading={isLoading && !analytics} />
                <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Active pipeline" value={activeCount} accent="secondary" loading={isLoading && !analytics} />
                <StatCard icon={<Award className="w-5 h-5" />} label="Offers" value={offerCount} accent="success" loading={isLoading && !analytics} />
                <StatCard icon={<Clock3 className="w-5 h-5" />} label="Stale (21+ days)" value={staleCount} accent="error" onClick={() => onNavigateTab("applications")} loading={isLoading && !analytics} />
            </section>

            <section aria-labelledby="recent-h" className="card overflow-hidden">
                <div className="flex items-center justify-between ps-5 pe-3 py-2 border-b border-outline-variant">
                    <h2 id="recent-h" className="font-bold text-base text-on-surface">
                        Recent activity
                    </h2>
                    <button
                        type="button"
                        onClick={() => onNavigateTab("applications")}
                        className="inline-flex items-center gap-1 min-h-11 px-2 text-sm font-bold text-accent hover:underline"
                    >
                        View all
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>

                {isLoading && applications.length === 0 ? (
                    <div role="status" className="p-4 space-y-3">
                        <span className="sr-only">Loading your applications…</span>
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="skeleton h-14" />
                        ))}
                    </div>
                ) : recent.length === 0 ? (
                    <div className="p-10 text-center space-y-3">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-container text-on-primary-container grid place-items-center">
                            <Briefcase className="w-7 h-7" aria-hidden="true" />
                        </div>
                        <p className="text-base font-semibold text-on-surface">
                            {searchQuery ? "No matches for your search" : "No applications yet"}
                        </p>
                        <p className="text-sm text-on-surface-variant max-w-xs mx-auto">
                            {searchQuery
                                ? "Try a different company or role."
                                : "Add your first job opportunity to start tracking status, notes, and follow-ups."}
                        </p>
                        {!searchQuery && (
                            <button type="button" onClick={onOpenAddModal} className="btn btn-primary mt-2">
                                <Plus className="w-4 h-4" aria-hidden="true" /> Add your first job
                            </button>
                        )}
                    </div>
                ) : (
                    <ul className="divide-y divide-outline-variant">
                        {recent.map((app) => (
                            <li key={app.id}>
                                <button
                                    type="button"
                                    onClick={() => onSelectApplication(app)}
                                    className="flex w-full items-center gap-3 px-4 py-3 min-h-16 text-start hover:bg-surface-container-low transition-colors"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-container grid place-items-center shrink-0 font-display font-bold"
                                    >
                                        {app.company_name.charAt(0).toUpperCase()}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-bold text-on-surface truncate">
                                            {app.role_title}
                                        </span>
                                        <span className="block text-sm text-on-surface-variant truncate">
                                            {app.company_name} · {CHANNEL_LABELS[app.channel]}
                                        </span>
                                    </span>
                                    <StatusBadge status={app.current_status} className="shrink-0" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
};

const ACCENTS = {
    primary: "bg-primary-container text-on-primary-container",
    secondary: "bg-secondary-container text-on-secondary-container",
    success: "bg-success-container text-on-success-container",
    error: "bg-error-container text-on-error-container",
};

const StatCard = ({ icon, label, value, accent = "primary", onClick, loading }) => {
    const Tag = onClick ? "button" : "div";
    return (
        <Tag
            {...(onClick ? { type: "button", onClick } : {})}
            className={`card p-4 sm:p-5 text-start ${onClick ? "hover:shadow-md transition-shadow" : ""}`}
        >
            <div className={`w-10 h-10 rounded-xl grid place-items-center mb-3 ${ACCENTS[accent]}`} aria-hidden="true">
                {icon}
            </div>
            {loading ? (
                <div className="skeleton h-9 w-14" />
            ) : (
                <p className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight tabular-nums">
                    {value}
                </p>
            )}
            <p className="text-sm font-medium text-on-surface-variant mt-0.5">{label}</p>
        </Tag>
    );
};
