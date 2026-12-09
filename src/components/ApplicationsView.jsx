import React, { useMemo, useState } from "react";
import {
    Plus,
    Search,
    Trash2,
    Clock3,
    ChevronRight,
    Briefcase,
    AlertCircle,
    X,
    Download,
} from "lucide-react";
import { useData } from "../context/DataContext";
import { getErrorMessage } from "../lib/api";
import { downloadCsv } from "../lib/csv";
import { CHANNEL_LABELS, STATUS_LABELS, STATUS_ORDER } from "../types/api";
import { StatusBadge } from "./ui/Status";

// Parse YYYY-MM-DD as a local calendar date (no timezone off-by-one).
function formatLocalDate(isoDate) {
    const parts = (isoDate || "").split("-").map(Number);
    if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
        return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString();
    }
    return isoDate;
}

export const ApplicationsView = ({
    onSelectApplication,
    onOpenAddModal,
    searchQuery,
    setSearchQuery,
}) => {
    const { applications, removeApplication } = useData();
    const [statusFilter, setStatusFilter] = useState("all");
    const [pendingDeleteId, setPendingDeleteId] = useState(null);
    const [listError, setListError] = useState(null);

    const filtered = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        return applications.filter((a) => {
            const matchesSearch =
                !q ||
                a.company_name.toLowerCase().includes(q) ||
                a.role_title.toLowerCase().includes(q);
            const matchesStatus =
                statusFilter === "all" || a.current_status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [applications, searchQuery, statusFilter]);

    const counts = useMemo(() => {
        const c = {};
        applications.forEach((a) => {
            c[a.current_status] = (c[a.current_status] ?? 0) + 1;
        });
        return c;
    }, [applications]);

    const handleDelete = async (id) => {
        if (pendingDeleteId !== id) {
            setPendingDeleteId(id);
            return;
        }
        setListError(null);
        try {
            await removeApplication(id);
        } catch (error) {
            setListError(getErrorMessage(error, "Failed to delete application."));
        } finally {
            setPendingDeleteId(null);
        }
    };

    const chip = (active) =>
        `inline-flex items-center min-h-11 px-3.5 text-sm font-semibold rounded-full border transition-colors ${
            active
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container"
        }`;

    return (
        <div className="space-y-4">
            <div className="card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="font-display text-(length:--text-title) font-extrabold text-on-surface">
                        All applications
                    </h1>
                    <p className="text-sm text-on-surface-variant" aria-live="polite">
                        {filtered.length} of {applications.length} shown
                    </p>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-72">
                        <label htmlFor="list-search" className="sr-only">
                            Filter applications by company or role
                        </label>
                        <Search aria-hidden="true" className="w-4 h-4 absolute inset-s-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                        <input
                            id="list-search"
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search company or role…"
                            autoComplete="off"
                            className="w-full min-h-11 ps-10 pe-3 text-base bg-surface-container-low border border-outline-variant rounded-xl text-on-surface placeholder:text-on-surface-variant/80"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => downloadCsv(applications)}
                        disabled={applications.length === 0}
                        className="btn btn-ghost shrink-0"
                        aria-label="Export all applications as CSV"
                        title="Export all applications as CSV"
                    >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span className="hidden sm:inline">CSV</span>
                    </button>
                    <button type="button" onClick={onOpenAddModal} className="btn btn-primary shrink-0" aria-label="Add application">
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Add</span>
                    </button>
                </div>
            </div>

            <div role="group" aria-label="Filter by status" className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
                <button type="button" aria-pressed={statusFilter === "all"} onClick={() => setStatusFilter("all")} className={`${chip(statusFilter === "all")} shrink-0`}>
                    All ({applications.length})
                </button>
                {STATUS_ORDER.map((s) => (
                    <button key={s} type="button" aria-pressed={statusFilter === s} onClick={() => setStatusFilter(s)} className={`${chip(statusFilter === s)} shrink-0`}>
                        {STATUS_LABELS[s]} ({counts[s] ?? 0})
                    </button>
                ))}
            </div>

            {listError && (
                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{listError}</span>
                    <button type="button" onClick={() => setListError(null)} aria-label="Dismiss error" className="grid place-items-center w-9 h-9 rounded-full hover:bg-black/10">
                        <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            <div className="card overflow-hidden">
                {filtered.length === 0 ? (
                    <div className="p-12 text-center space-y-3">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-surface-container text-on-surface-variant grid place-items-center">
                            <Briefcase className="w-7 h-7" aria-hidden="true" />
                        </div>
                        <p className="text-base font-semibold text-on-surface">
                            {applications.length === 0 ? "No applications yet" : "No applications match"}
                        </p>
                        <p className="text-sm text-on-surface-variant max-w-xs mx-auto">
                            {applications.length === 0
                                ? "Add your first application to start your pipeline."
                                : "Try a different search or status filter."}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-outline-variant">
                        {filtered.map((app) => (
                            <li key={app.id} className="flex items-stretch group">
                                <button
                                    type="button"
                                    onClick={() => onSelectApplication(app)}
                                    className="grid flex-1 min-w-0 grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto_auto] items-center gap-x-3.5 gap-y-1.5 ps-4 sm:ps-5 py-3.5 text-start hover:bg-surface-container-low transition-colors"
                                >
                                    <span aria-hidden="true" className="row-span-2 sm:row-span-1 w-10 h-10 rounded-xl bg-primary-container text-on-primary-container grid place-items-center shrink-0 font-display font-bold">
                                        {app.company_name.charAt(0).toUpperCase()}
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-sm font-bold text-on-surface truncate">{app.role_title}</span>
                                        <span className="block text-sm text-on-surface-variant truncate">
                                            {app.company_name} · {CHANNEL_LABELS[app.channel]}
                                        </span>
                                    </span>
                                    <span className="col-start-2 sm:col-start-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-on-surface-variant">
                                        {app.is_stale && (
                                            <span className="badge bg-tertiary-container text-on-tertiary-container">
                                                <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
                                                {app.days_since_applied}d stale
                                            </span>
                                        )}
                                        <span>{formatLocalDate(app.date_applied)}</span>
                                        <StatusBadge status={app.current_status} />
                                    </span>
                                    <ChevronRight className="w-4 h-4 text-on-surface-variant hidden sm:block" aria-hidden="true" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(app.id)}
                                    onBlur={() => pendingDeleteId === app.id && setPendingDeleteId(null)}
                                    aria-label={
                                        pendingDeleteId === app.id
                                            ? `Confirm delete ${app.role_title} at ${app.company_name}`
                                            : `Delete ${app.role_title} at ${app.company_name}`
                                    }
                                    className={`shrink-0 min-w-12 px-3 grid place-items-center text-sm font-bold transition-colors ${
                                        pendingDeleteId === app.id
                                            ? "bg-error text-on-error"
                                            : "text-on-surface-variant hover:text-error hover:bg-error-container"
                                    }`}
                                >
                                    {pendingDeleteId === app.id ? (
                                        <span>Confirm</span>
                                    ) : (
                                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};
