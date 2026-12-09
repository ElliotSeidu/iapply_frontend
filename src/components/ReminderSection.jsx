import React, { useId, useState } from "react";
import { BellPlus, Check, Loader2, Trash2, AlertCircle } from "lucide-react";
import { useData } from "../context/DataContext";
import { getErrorMessage } from "../lib/api";
import { addDaysISO, morningOf, todayISO } from "../lib/dates";
import { inputClass } from "./ui/FormField";

const MAX_MESSAGE = 255;

/** Reminders for one application: list, add, mark done, delete. */
export function ReminderSection({ application }) {
    const { addReminder, editReminder, removeReminder } = useData();
    const [day, setDay] = useState(addDaysISO(3));
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(null); // "add" | reminder id
    const [error, setError] = useState(null);
    const ids = useId();

    const items = (application.reminders ?? []).toSorted((a, b) =>
        a.is_done === b.is_done ? (a.remind_at < b.remind_at ? -1 : 1) : a.is_done ? 1 : -1
    );

    const run = async (key, fn, fallback) => {
        setBusy(key);
        setError(null);
        try {
            await fn();
            return true;
        } catch (err) {
            setError(getErrorMessage(err, fallback));
            return false;
        } finally {
            setBusy(null);
        }
    };

    const onAdd = async (e) => {
        e.preventDefault();
        const text = message.trim() || `Follow up with ${application.company_name}`;
        const ok = await run(
            "add",
            () => addReminder({ application: application.id, remind_at: morningOf(day), message: text.slice(0, MAX_MESSAGE) }),
            "Could not add this reminder."
        );
        if (ok) {
            setMessage("");
            setDay(addDaysISO(3));
        }
    };

    return (
        <section aria-labelledby={`${ids}-h`}>
            <h2 id={`${ids}-h`} className="text-sm font-semibold text-on-surface-variant mb-2">
                Reminders
            </h2>

            {error && (
                <div role="alert" className="mb-2 p-3 bg-error-container text-on-error-container rounded-xl text-sm font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                </div>
            )}

            {items.length > 0 && (
                <ul className="mb-3 divide-y divide-outline-variant rounded-xl border border-outline-variant">
                    {items.map((r) => {
                        const overdue = !r.is_done && new Date(r.remind_at).getTime() < Date.now();
                        return (
                            <li key={r.id} className="flex items-center gap-2 ps-3 pe-1 py-1.5">
                                <div className="min-w-0 flex-1">
                                    <p className={`text-sm font-medium break-words ${r.is_done ? "line-through text-on-surface-variant" : "text-on-surface"}`}>
                                        {r.message}
                                    </p>
                                    <p className={`text-xs ${overdue ? "text-error font-semibold" : "text-on-surface-variant"}`}>
                                        <time dateTime={r.remind_at}>{new Date(r.remind_at).toLocaleDateString()}</time>
                                        {r.is_done ? " · Done" : overdue ? " · Overdue" : ""}
                                    </p>
                                </div>
                                {!r.is_done && (
                                    <button
                                        type="button"
                                        onClick={() => run(r.id, () => editReminder(r.id, { is_done: true }), "Could not update this reminder.")}
                                        disabled={busy !== null}
                                        className="grid place-items-center w-11 h-11 rounded-full hover:bg-surface-container text-on-surface-variant"
                                        aria-label={`Mark done: ${r.message}`}
                                    >
                                        {busy === r.id ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Check className="w-4 h-4" aria-hidden="true" />}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => run(r.id, () => removeReminder(r.id), "Could not delete this reminder.")}
                                    disabled={busy !== null}
                                    className="grid place-items-center w-11 h-11 rounded-full hover:bg-surface-container text-on-surface-variant"
                                    aria-label={`Delete reminder: ${r.message}`}
                                >
                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}

            <div className="grid grid-cols-1 min-[28rem]:grid-cols-[10rem_1fr_auto] gap-2 items-end">
                <label className="block">
                    <span className="block text-xs font-semibold text-on-surface-variant mb-1">Remind me on</span>
                    <input
                        type="date"
                        value={day}
                        min={todayISO()}
                        onChange={(e) => setDay(e.target.value)}
                        className={inputClass(false, false)}
                    />
                </label>
                <label className="block">
                    <span className="block text-xs font-semibold text-on-surface-variant mb-1">About</span>
                    <input
                        type="text"
                        value={message}
                        maxLength={MAX_MESSAGE}
                        placeholder={`Follow up with ${application.company_name}`}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.nativeEvent.isComposing) onAdd(e);
                        }}
                        className={inputClass(false, false)}
                    />
                </label>
                <button type="button" onClick={onAdd} disabled={busy !== null || !day} className="btn btn-tonal">
                    {busy === "add" ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <BellPlus className="w-4 h-4" aria-hidden="true" />}
                    Add reminder
                </button>
            </div>
        </section>
    );
}
