import React, { useMemo, useState } from "react";
import {
    X,
    Clock3,
    BellRing,
    CheckCircle2,
    ArrowUpRight,
    Calendar,
    Check,
    AlertTriangle,
    AlertCircle,
    Loader2,
    Inbox,
} from "lucide-react";
import { Dialog } from "./ui/Dialog";
import { useData } from "../context/DataContext";
import { getErrorMessage } from "../lib/api";

const FILTERS = [
    { id: "all", label: "All", icon: Inbox },
    { id: "reminders", label: "Reminders", icon: BellRing },
    { id: "stale", label: "Stale", icon: AlertTriangle },
];

export const NotificationDrawer = ({
    isOpen,
    onClose,
    onSelectApplication,
}) => {
    const { applications, reminders, editReminder } = useData();

    const [activeTab, setActiveTab] = useState("all");
    const [completingId, setCompletingId] = useState(null);
    const [isMarkingAll, setIsMarkingAll] = useState(false);
    const [drawerError, setDrawerError] = useState(null);
    const [announce, setAnnounce] = useState("");

    const staleApps = useMemo(
        () => applications.filter((a) => a.is_stale),
        [applications]
    );

    // Active reminders: not done, due within the next 7 days
    const activeReminders = useMemo(() => {
        const now = Date.now();
        return reminders
            .filter((r) => !r.is_done)
            .filter(
                (r) =>
                    new Date(r.remind_at).getTime() <=
                    now + 1000 * 60 * 60 * 24 * 7
            )
            .sort((a, b) => (a.remind_at < b.remind_at ? -1 : 1));
    }, [reminders]);

    const handleMarkDone = async (reminderId) => {
        setCompletingId(reminderId);
        setDrawerError(null);
        try {
            await editReminder(reminderId, { is_done: true });
            setAnnounce("Reminder marked as done");
        } catch (err) {
            setDrawerError(
                getErrorMessage(err, "Could not mark reminder as done.")
            );
        } finally {
            setCompletingId(null);
        }
    };

    const handleMarkAllDone = async () => {
        const ids = activeReminders.map((r) => r.id);
        if (!ids.length || isMarkingAll) return;
        setIsMarkingAll(true);
        setDrawerError(null);
        try {
            for (const id of ids) {
                await editReminder(id, { is_done: true });
            }
            setAnnounce("All reminders marked as done");
        } catch (err) {
            setDrawerError(
                getErrorMessage(err, "Could not mark all reminders as done.")
            );
        } finally {
            setIsMarkingAll(false);
        }
    };

    const totalCount = staleApps.length + activeReminders.length;
    const counts = {
        all: totalCount,
        reminders: activeReminders.length,
        stale: staleApps.length,
    };

    const filteredReminders = activeTab === "stale" ? [] : activeReminders;
    const filteredStale = activeTab === "reminders" ? [] : staleApps;
    const isDisplayEmpty =
        filteredReminders.length === 0 && filteredStale.length === 0;

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            variant="drawer"
            lightDismiss
            labelledBy="notif-title"
        >
            <div className="flex items-center justify-between ps-5 pe-3 py-3 border-b border-outline-variant shrink-0">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <BellRing className="h-6 w-6 text-on-surface" aria-hidden="true" />
                    </div>
                    <div>
                        <h1 id="notif-title" className="text-base font-bold text-on-surface">
                            Notifications
                        </h1>
                        <p className="text-sm text-on-surface-variant">
                            {totalCount > 0
                                ? `${totalCount} need${totalCount === 1 ? "s" : ""} your attention`
                                : "Your latest follow-ups"}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close notifications"
                    className="grid place-items-center w-11 h-11 rounded-full hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
                >
                    <X className="h-5 w-5" aria-hidden="true" />
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-outline-variant bg-surface-container-low shrink-0">
                <div role="group" aria-label="Filter notifications" className="flex gap-1.5 flex-1">
                    {FILTERS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setActiveTab(id)}
                            aria-pressed={activeTab === id}
                            className={`inline-flex items-center gap-1.5 min-h-11 rounded-xl px-3 text-sm font-semibold transition-colors ${
                                activeTab === id
                                    ? "bg-primary text-on-primary"
                                    : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                            }`}
                        >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                            {label}
                            {counts[id] > 0 && (
                                <span
                                    className={`rounded-full px-1.5 min-w-5 text-center text-xs font-bold ${
                                        activeTab === id
                                            ? "bg-white/25 text-on-primary"
                                            : "bg-surface-container-high text-on-surface-variant"
                                    }`}
                                >
                                    {counts[id]}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
                {activeReminders.length > 0 && (
                    <button
                        type="button"
                        onClick={handleMarkAllDone}
                        disabled={isMarkingAll}
                        className="inline-flex items-center gap-1.5 min-h-11 px-3 text-sm font-semibold text-accent rounded-xl hover:bg-primary-container transition-colors disabled:opacity-50"
                    >
                        {isMarkingAll ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        )}
                        {isMarkingAll ? "Marking done…" : "Mark all done"}
                    </button>
                )}
            </div>

            {drawerError && (
                <div
                    role="alert"
                    className="mx-4 mt-3 p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2 shrink-0"
                >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{drawerError}</span>
                </div>
            )}
            <div role="status" aria-live="polite" className="sr-only">
                {announce}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-2 overscroll-contain">
                {isDisplayEmpty ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-scale-in">
                        <div className="h-16 w-16 rounded-full bg-success-container grid place-items-center mb-4">
                            <CheckCircle2 className="h-8 w-8 text-on-success-container" aria-hidden="true" />
                        </div>
                        <h2 className="text-base font-semibold text-on-surface mb-1">
                            You're all caught up
                        </h2>
                        <p className="text-sm text-on-surface-variant max-w-56">
                            No active follow-ups or stale applications.
                        </p>
                    </div>
                ) : (
                    <ul className="space-y-1" key={activeTab}>
                        {filteredReminders.map((r) => (
                            <li key={r.id} className="animate-fade-in">
                                <ReminderItem
                                    reminder={r}
                                    app={applications.find((a) => a.id === r.application)}
                                    completingId={completingId}
                                    onMarkDone={handleMarkDone}
                                    onSelectApplication={onSelectApplication}
                                />
                            </li>
                        ))}
                        {filteredStale.map((a) => (
                            <li key={a.id} className="animate-fade-in">
                                <StaleItem app={a} onSelectApplication={onSelectApplication} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Dialog>
    );
};

function ReminderItem({ reminder: r, app, completingId, onMarkDone, onSelectApplication }) {
    const dueAt = new Date(r.remind_at).getTime();
    const overdue = dueAt < Date.now();
    const isCompleting = completingId === r.id;

    return (
        <div
            data-done={isCompleting}
            className="flex gap-3 p-3 rounded-xl hover:bg-surface-container transition-[background-color,opacity,scale] data-[done=true]:opacity-50 data-[done=true]:scale-[0.98]"
        >
            <button
                type="button"
                onClick={() => onMarkDone(r.id)}
                disabled={isCompleting}
                aria-label={`Mark reminder done: ${r.message}`}
                className="-mt-1 -ms-1 grid place-items-center w-11 h-11 shrink-0 rounded-full group"
            >
                <span
                    className={`grid place-items-center h-6 w-6 rounded-full border-2 transition-colors ${
                        isCompleting
                            ? "border-secondary bg-secondary-container text-on-secondary-container"
                            : "border-outline text-transparent group-hover:border-secondary group-hover:text-secondary"
                    }`}
                >
                    {isCompleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                </span>
            </button>

            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                        className={`badge ${
                            overdue
                                ? "bg-error-container text-on-error-container"
                                : "bg-tertiary-container text-on-tertiary-container"
                        }`}
                    >
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        {overdue ? "Overdue" : "Follow-up"}
                    </span>
                    <time dateTime={r.remind_at} className="text-xs text-on-surface-variant">
                        {new Date(r.remind_at).toLocaleDateString()}
                    </time>
                </div>

                <p className="text-sm font-medium text-on-surface line-clamp-2">
                    {r.message}
                </p>

                {app && (
                    <button
                        type="button"
                        onClick={() => onSelectApplication(app)}
                        className="mt-1 inline-flex items-center gap-1.5 min-h-9 text-sm font-semibold text-accent hover:underline"
                    >
                        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                            {app.role_title} @ {app.company_name}
                        </span>
                    </button>
                )}
            </div>
        </div>
    );
}

function StaleItem({ app, onSelectApplication }) {
    return (
        <button
            type="button"
            onClick={() => onSelectApplication(app)}
            className="flex w-full gap-3 p-3 rounded-xl hover:bg-surface-container transition-colors text-start"
        >
            <div className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-error-container">
                <AlertTriangle className="h-4 w-4 text-on-error-container" aria-hidden="true" />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="badge bg-error-container text-on-error-container">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        Stale application
                    </span>
                    <span className="text-xs text-on-surface-variant">
                        {app.days_since_applied}d ago
                    </span>
                </div>

                <p className="text-sm font-semibold text-on-surface truncate">
                    {app.company_name} — {app.role_title}
                </p>

                <p className="mt-1 text-sm text-on-surface-variant">
                    No status movement in {app.days_since_applied} days.
                </p>

                <span className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    View application
                </span>
            </div>
        </button>
    );
}
