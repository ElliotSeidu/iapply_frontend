// Small date helpers shared by forms, the dashboard and CSV export.
// Dates the user types are local calendar dates ("YYYY-MM-DD"); instants
// (interview, reminder) travel to the API as ISO strings with a time zone.

/** Today's local date as YYYY-MM-DD. */
export const todayISO = () => new Date().toLocaleDateString("en-CA");

/** Local date `days` from today as YYYY-MM-DD. */
export function addDaysISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString("en-CA");
}

const pad = (n) => String(n).padStart(2, "0");

/** ISO instant -> value for <input type="datetime-local"> in the user's zone. */
export function toDateTimeInput(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> value -> ISO instant (or null when empty). */
export function fromDateTimeInput(value) {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** A local calendar day at 09:00, as an ISO instant (used for reminders). */
export function morningOf(dateISO) {
    const [y, m, d] = dateISO.split("-").map(Number);
    return new Date(y, m - 1, d, 9, 0, 0).toISOString();
}

/** Only http(s) links are ever rendered as links. */
export function isHttpUrl(value) {
    if (!value) return false;
    try {
        const u = new URL(value);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch {
        return false;
    }
}

export const formatDateTime = (iso) =>
    new Date(iso).toLocaleString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });

export const formatDay = (dateISO) => {
    const [y, m, d] = dateISO.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
    });
};
