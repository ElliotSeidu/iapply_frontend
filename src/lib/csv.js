// Export the user's own applications as CSV, built entirely in the browser
// (no extra request, nothing leaves the device until the user saves the file).
import { CHANNEL_LABELS, JOB_TYPE_LABELS, STATUS_LABELS, WORK_MODEL_LABELS } from "../types/api";

const BOM = String.fromCharCode(0xfeff);

const COLUMNS = [
    ["Company", (a) => a.company_name],
    ["Role", (a) => a.role_title],
    ["Status", (a) => STATUS_LABELS[a.current_status] ?? a.current_status],
    ["Date applied", (a) => a.date_applied],
    ["Applied via", (a) => CHANNEL_LABELS[a.channel] ?? a.channel],
    ["Source detail", (a) => a.source_detail],
    ["Work model", (a) => WORK_MODEL_LABELS[a.work_model] ?? ""],
    ["Job type", (a) => JOB_TYPE_LABELS[a.job_type] ?? ""],
    ["Monthly salary", (a) => a.monthly_salary ?? ""],
    ["Job advert", (a) => a.job_url],
    ["Closing date", (a) => a.apply_by ?? ""],
    ["Interview", (a) => (a.interview_at ? new Date(a.interview_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "")],
    ["Contact name", (a) => a.contact_name],
    ["Contact email", (a) => a.contact_email],
    ["Resume version", (a) => a.resume_version],
    ["Notes", (a) => a.notes],
    [
        "Status history",
        (a) =>
            (a.status_events ?? [])
                .map((e) => `${STATUS_LABELS[e.status] ?? e.status} ${new Date(e.occurred_at).toLocaleDateString("en-CA")}`)
                .join("; "),
    ],
];

/**
 * Quote a cell. Values starting with = + - @ (or tab / CR) are prefixed with an
 * apostrophe so spreadsheet apps show them as text instead of running them as
 * formulas (CSV injection).
 */
export function csvCell(value) {
    let s = value == null ? "" : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
}

export function applicationsToCsv(applications) {
    const header = COLUMNS.map(([name]) => csvCell(name)).join(",");
    const rows = applications.map((a) => COLUMNS.map(([, get]) => csvCell(get(a))).join(","));
    // BOM so Excel opens UTF-8 (accents, currency signs) correctly.
    return `${BOM}${[header, ...rows].join("\r\n")}\r\n`;
}

export function downloadCsv(applications, filename = `iapply-applications-${new Date().toLocaleDateString("en-CA")}.csv`) {
    const blob = new Blob([applicationsToCsv(applications)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
