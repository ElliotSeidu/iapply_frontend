import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Plus,
    Clock3,
    Kanban,
    AlertCircle,
    ArrowRightLeft,
    Check,
    GripVertical,
} from "lucide-react";
import { useData } from "../context/DataContext";
import { getErrorMessage } from "../lib/api";
import { CHANNEL_LABELS, STATUS_LABELS, STATUS_ORDER } from "../types/api";
import { Menu } from "./ui/Menu";
import { STATUS_STYLE } from "./ui/Status";

const LONG_PRESS_MS = 320;
const EDGE_PX = 56;

export const BoardView = ({
    onSelectApplication,
    onOpenAddModal,
    searchQuery,
}) => {
    const { applications, changeStatus } = useData();
    const [draggingId, setDraggingId] = useState(null);
    const [dragOverColumn, setDragOverColumn] = useState(null);
    const [landedId, setLandedId] = useState(null);
    const [boardError, setBoardError] = useState(null);
    const [announcement, setAnnouncement] = useState("");
    const scrollerRef = useRef(null);
    const touchRef = useRef({ timer: null, id: null, active: false, startX: 0, startY: 0 });
    const overRef = useRef(null);
    overRef.current = dragOverColumn;

    const filtered = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return applications;
        return applications.filter(
            (a) =>
                a.company_name.toLowerCase().includes(q) ||
                a.role_title.toLowerCase().includes(q) ||
                STATUS_LABELS[a.current_status].toLowerCase().includes(q)
        );
    }, [applications, searchQuery]);

    const grouped = useMemo(() => {
        const map = { applied: [], oa: [], interview: [], offer: [], rejected: [], withdrawn: [] };
        filtered.forEach((a) => map[a.current_status]?.push(a));
        return map;
    }, [filtered]);

    useEffect(() => {
        if (!landedId) return undefined;
        const t = setTimeout(() => setLandedId(null), 600);
        return () => clearTimeout(t);
    }, [landedId]);

    /** Move a card to a status. Mouse drag, touch drag and the keyboard menu all end here. */
    const moveTo = async (appId, status) => {
        const app = applications.find((a) => a.id === appId);
        if (!app || app.current_status === status) return;
        setBoardError(null);
        try {
            await changeStatus(app.id, status);
            setLandedId(app.id);
            setAnnouncement(`${app.role_title} at ${app.company_name} moved to ${STATUS_LABELS[status]}`);
        } catch (err) {
            const msg = getErrorMessage(err, "Could not update application status.");
            setBoardError(msg);
            setAnnouncement(msg);
        }
    };
    const moveToRef = useRef(moveTo);
    moveToRef.current = moveTo;

    const jumpTo = (status) => {
        const el = scrollerRef.current;
        const col = el?.querySelector(`[data-column="${status}"]`);
        if (!el || !col) return;
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        el.scrollTo({ left: col.offsetLeft - el.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
    };

    const endDrag = () => {
        setDraggingId(null);
        setDragOverColumn(null);
    };

    const handleDrop = async (status) => {
        const id = draggingId;
        endDrag();
        if (id) await moveTo(id, status);
    };

    // Touch drag: a long press picks a card up; ordinary swipes keep scrolling the board.
    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return undefined;
        const t = touchRef.current;

        const columnAt = (x, y) =>
            document.elementFromPoint(x, y)?.closest("[data-column]")?.getAttribute("data-column") ?? null;

        const onStart = (e) => {
            const card = e.target.closest("[data-card-id]");
            if (!card || e.target.closest("[data-no-drag]")) return;
            const touch = e.touches[0];
            t.startX = touch.clientX;
            t.startY = touch.clientY;
            t.id = card.getAttribute("data-card-id");
            clearTimeout(t.timer);
            t.timer = setTimeout(() => {
                t.active = true;
                setDraggingId(t.id);
                navigator.vibrate?.(12);
            }, LONG_PRESS_MS);
        };
        const onMove = (e) => {
            const touch = e.touches[0];
            if (!t.active) {
                if (Math.abs(touch.clientX - t.startX) > 8 || Math.abs(touch.clientY - t.startY) > 8) {
                    clearTimeout(t.timer); // the user is scrolling, not dragging
                }
                return;
            }
            e.preventDefault();
            setDragOverColumn(columnAt(touch.clientX, touch.clientY));
            const r = el.getBoundingClientRect();
            if (touch.clientX < r.left + EDGE_PX) el.scrollLeft -= 14;
            else if (touch.clientX > r.right - EDGE_PX) el.scrollLeft += 14;
        };
        const onEnd = () => {
            clearTimeout(t.timer);
            if (t.active) {
                t.active = false;
                const id = t.id;
                const target = overRef.current;
                setDraggingId(null);
                setDragOverColumn(null);
                if (target) moveToRef.current(id, target);
            }
        };
        el.addEventListener("touchstart", onStart, { passive: true });
        el.addEventListener("touchmove", onMove, { passive: false });
        el.addEventListener("touchend", onEnd);
        el.addEventListener("touchcancel", onEnd);
        return () => {
            clearTimeout(t.timer);
            el.removeEventListener("touchstart", onStart);
            el.removeEventListener("touchmove", onMove);
            el.removeEventListener("touchend", onEnd);
            el.removeEventListener("touchcancel", onEnd);
        };
    }, []);

    return (
        <div className="space-y-4">
            <div className="card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary-container text-on-primary-container grid place-items-center shrink-0">
                        <Kanban className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                        <h1 className="font-display text-(length:--text-title) font-extrabold text-on-surface">
                            Board
                        </h1>
                        <p className="text-sm text-on-surface-variant">
                            Drag a card to a new column, or use the Move button on any card.
                        </p>
                    </div>
                </div>

                <button type="button" onClick={() => onOpenAddModal("applied")} className="btn btn-primary">
                    <Plus className="w-4 h-4" aria-hidden="true" /> Add Application
                </button>
            </div>

            {boardError && (
                <div role="alert" className="p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{boardError}</span>
                </div>
            )}
            <div role="status" aria-live="polite" className="sr-only">
                {announcement}
            </div>

            <nav aria-label="Jump to column" className="lg:hidden -mx-4 px-4 flex gap-2 overflow-x-auto pb-1">
                {STATUS_ORDER.map((status) => {
                    const st = STATUS_STYLE[status];
                    return (
                        <button
                            key={status}
                            type="button"
                            onClick={() => jumpTo(status)}
                            className={`badge ${st.badge} shrink-0 min-h-11 px-3.5 text-sm`}
                        >
                            <st.Icon className="w-4 h-4" aria-hidden="true" />
                            {STATUS_LABELS[status]} · {grouped[status].length}
                        </button>
                    );
                })}
            </nav>

            <div ref={scrollerRef} className="board-scroller">
                {STATUS_ORDER.map((status) => {
                    const st = STATUS_STYLE[status];
                    const items = grouped[status];
                    const isOver = dragOverColumn === status;
                    return (
                        <section
                            key={status}
                            data-column={status}
                            data-over={isOver}
                            aria-labelledby={`col-${status}`}
                            onDragOver={(e) => {
                                e.preventDefault();
                                e.dataTransfer.dropEffect = "move";
                                setDragOverColumn(status);
                            }}
                            onDragLeave={(e) => {
                                if (!e.currentTarget.contains(e.relatedTarget)) setDragOverColumn(null);
                            }}
                            onDrop={(e) => {
                                e.preventDefault();
                                handleDrop(status);
                            }}
                            className={`board-col rounded-2xl border-t-4 ${st.edge} bg-surface-container-low border-x border-b border-x-outline-variant border-b-outline-variant p-2.5 flex flex-col min-w-0`}
                        >
                            <div className="flex items-center justify-between mb-2.5 px-1">
                                <h2 id={`col-${status}`} className="font-bold text-sm text-on-surface flex items-center gap-1.5">
                                    <st.Icon className="w-4 h-4" aria-hidden="true" />
                                    {STATUS_LABELS[status]}
                                </h2>
                                <span className={`badge ${st.badge}`} aria-label={`${items.length} application${items.length === 1 ? "" : "s"}`}>
                                    {items.length}
                                </span>
                            </div>

                            <ul className="flex-1 space-y-2 min-h-24">
                                {items.map((app) => (
                                    <li
                                        key={app.id}
                                        data-card-id={app.id}
                                        data-dragging={draggingId === app.id}
                                        data-landed={landedId === app.id}
                                        draggable
                                        onDragStart={(e) => {
                                            e.dataTransfer.effectAllowed = "move";
                                            e.dataTransfer.setData("text/plain", app.id);
                                            setDraggingId(app.id);
                                        }}
                                        onDragEnd={endDrag}
                                        className="board-card bg-surface-container-lowest rounded-xl border border-outline-variant shadow-xs flex items-stretch select-none"
                                    >
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => onSelectApplication(app)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" || e.key === " ") {
                                                    e.preventDefault();
                                                    onSelectApplication(app);
                                                }
                                            }}
                                            className="flex-1 min-w-0 p-3 cursor-grab active:cursor-grabbing"
                                        >
                                            <div className="flex items-start gap-1.5">
                                                <GripVertical className="w-4 h-4 mt-0.5 text-on-surface-variant/60 shrink-0 hidden lg:block" aria-hidden="true" />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-bold text-on-surface line-clamp-2">{app.role_title}</p>
                                                    <p className="text-sm text-on-surface-variant truncate">{app.company_name}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-xs text-on-surface-variant">
                                                <span className="font-medium">{CHANNEL_LABELS[app.channel]}</span>
                                                {app.is_stale && (
                                                    <span className="badge bg-tertiary-container text-on-tertiary-container">
                                                        <Clock3 className="w-3 h-3" aria-hidden="true" /> Stale
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div data-no-drag className="flex items-start p-1">
                                            <Menu
                                                label={`Move ${app.role_title} to`}
                                                trigger={(p) => (
                                                    <button
                                                        type="button"
                                                        {...p}
                                                        aria-label={`Move ${app.role_title} at ${app.company_name} to another status`}
                                                        className="grid place-items-center w-11 h-11 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-accent"
                                                    >
                                                        <ArrowRightLeft className="w-4 h-4" aria-hidden="true" />
                                                    </button>
                                                )}
                                            >
                                                {({ close }) => (
                                                    <>
                                                        <p className="px-3 py-1.5 text-xs font-semibold text-on-surface-variant">Move to</p>
                                                        {STATUS_ORDER.map((s) => {
                                                            const current = app.current_status === s;
                                                            const SI = STATUS_STYLE[s].Icon;
                                                            return (
                                                                <button
                                                                    key={s}
                                                                    type="button"
                                                                    role="menuitemradio"
                                                                    aria-checked={current}
                                                                    disabled={current}
                                                                    className="menu-item"
                                                                    onClick={() => {
                                                                        close();
                                                                        moveTo(app.id, s);
                                                                    }}
                                                                >
                                                                    <SI className="w-4 h-4" aria-hidden="true" />
                                                                    <span className="flex-1">{STATUS_LABELS[s]}</span>
                                                                    {current && <Check className="w-4 h-4" aria-hidden="true" />}
                                                                </button>
                                                            );
                                                        })}
                                                    </>
                                                )}
                                            </Menu>
                                        </div>
                                    </li>
                                ))}

                                {items.length === 0 && (
                                    <li>
                                        <button
                                            type="button"
                                            onClick={() => onOpenAddModal(status)}
                                            className="w-full min-h-24 text-sm text-on-surface-variant hover:text-accent hover:border-accent border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center gap-1 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" aria-hidden="true" />
                                            <span>Add to {STATUS_LABELS[status]}</span>
                                        </button>
                                    </li>
                                )}
                            </ul>
                        </section>
                    );
                })}
            </div>
        </div>
    );
};
