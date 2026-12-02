import React from "react";
import {
    Check,
    Clock3,
    BellRing,
    Search,
    Mail,
    Lock,
    User,
    Sun,
    Moon,
    Smartphone,
    Building2,
} from "lucide-react";
import { StatusBadge, STATUS_STYLE } from "../ui/Status";
import { STATUS_LABELS } from "../../types/api";

/*
 * Static, illustrative copies of the real UI, built from the same classes and
 * components as the app. Every one is labelled "Example data" and uses fictional
 * companies. They are decorative (aria-hidden); the text next to each one carries
 * the information.
 */

export function ExampleFrame({ label, children, className = "" }) {
    return (
        <figure className={`min-w-0 ${className}`}>
            <div className="card p-3 sm:p-4" aria-hidden="true">
                {children}
            </div>
            <figcaption className="mt-2 text-xs text-on-surface-variant text-center">{label}</figcaption>
        </figure>
    );
}

export const SAMPLE = [
    { id: 1, status: "applied", role: "Frontend Developer", company: "Northwind Labs", channel: "Company Site" },
    { id: 2, status: "oa", role: "Data Analyst", company: "Fabrikam Studio", channel: "Referral" },
    { id: 3, status: "interview", role: "Product Designer", company: "Contoso Health", channel: "Job Fair" },
    { id: 4, status: "offer", role: "Backend Engineer", company: "Globex Systems", channel: "Recruiter Outreach" },
];

const initial = (s) => s.charAt(0).toUpperCase();

function Field({ label, value, icon: Icon, placeholder }) {
    return (
        <div>
            <p className="text-xs font-semibold text-on-surface-variant mb-1">{label}</p>
            <div className="relative rounded-xl border border-outline bg-surface-container-lowest min-h-10 px-3 flex items-center gap-2 text-sm">
                {Icon && <Icon className="w-4 h-4 text-on-surface-variant shrink-0" />}
                <span className={value ? "text-on-surface" : "text-on-surface-variant"}>{value || placeholder}</span>
            </div>
        </div>
    );
}

export function SignUpExample() {
    return (
        <div className="space-y-3">
            <p className="font-display font-extrabold text-on-surface">Create your account</p>
            <Field label="Email address" icon={Mail} placeholder="alex@example.com" />
            <Field label="Password" icon={Lock} placeholder="••••••••••••" />
            <div className="btn btn-primary w-full">Create iApply account</div>
            <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="flex-1 border-t border-outline-variant" />
                or
                <span className="flex-1 border-t border-outline-variant" />
            </div>
            <div className="btn btn-ghost w-full">Continue with Google</div>
        </div>
    );
}

export function AddExample() {
    return (
        <div className="space-y-3">
            <p className="font-display font-extrabold text-on-surface">Add new application</p>
            <div className="grid grid-cols-2 gap-2">
                <Field label="Company" icon={Building2} value="Northwind Labs" />
                <Field label="Role title" icon={User} value="Frontend Developer" />
            </div>
            <div className="flex flex-wrap gap-1.5">
                {["applied", "oa", "interview"].map((s, i) => (
                    <StatusBadge key={s} status={s} className={i === 0 ? "outline-2 outline-primary" : ""} />
                ))}
            </div>
        </div>
    );
}

export function MiniBoard({ cols = ["applied", "interview", "offer"] }) {
    return (
        <div className={`grid gap-2 ${cols.length > 3 ? "grid-cols-4" : "grid-cols-3"}`}>
            {cols.map((c) => (
                <div key={c} className="rounded-xl bg-surface-container-low p-2 space-y-2 min-w-0">
                    <StatusBadge status={c} className="max-w-full" />
                    {SAMPLE.filter((s) => s.status === c).map((s) => (
                        <div key={s.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-2">
                            <p className="text-xs font-bold text-on-surface truncate">{s.role}</p>
                            <p className="text-xs text-on-surface-variant truncate">{s.company}</p>
                        </div>
                    ))}
                    {c === "interview" && (
                        <div className="rounded-lg border-2 border-dashed border-primary p-2 text-xs text-on-surface-variant">
                            Drop here
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

export function DashboardExample() {
    const stats = [
        ["4", "Total"],
        ["3", "Active"],
        ["1", "Offer"],
        ["2", "Stale"],
    ];
    return (
        <div className="space-y-3">
            <div className="rounded-2xl bg-primary text-on-primary p-3">
                <p className="font-display font-extrabold">Welcome back, Alex</p>
                <p className="text-xs">4 total applications · 3 active in your pipeline</p>
            </div>
            <div className="grid grid-cols-4 gap-2">
                {stats.map(([n, l]) => (
                    <div key={l} className="rounded-xl border border-outline-variant p-2">
                        <p className="font-display text-xl font-extrabold text-on-surface">{n}</p>
                        <p className="text-xs text-on-surface-variant">{l}</p>
                    </div>
                ))}
            </div>
            <ul className="divide-y divide-outline-variant rounded-xl border border-outline-variant">
                {SAMPLE.slice(0, 3).map((s) => (
                    <li key={s.id} className="flex items-center gap-2 p-2">
                        <span className="w-8 h-8 rounded-lg bg-primary-container text-on-primary-container grid place-items-center font-display font-bold shrink-0">
                            {initial(s.company)}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-xs font-bold text-on-surface truncate">{s.role}</span>
                            <span className="block text-xs text-on-surface-variant truncate">{s.company}</span>
                        </span>
                        <StatusBadge status={s.status} className="hidden sm:inline-flex" />
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function ListExample() {
    return (
        <div className="space-y-3">
            <div className="relative rounded-xl border border-outline-variant bg-surface-container-low min-h-10 px-3 flex items-center gap-2 text-sm text-on-surface-variant">
                <Search className="w-4 h-4" /> Search company or role…
            </div>
            <div className="flex gap-1.5 overflow-hidden">
                <span className="badge bg-primary text-on-primary shrink-0">All (4)</span>
                {["applied", "interview", "offer"].map((s) => (
                    <span key={s} className="badge bg-surface-container text-on-surface-variant shrink-0">
                        {STATUS_LABELS[s]} (1)
                    </span>
                ))}
            </div>
            <ul className="divide-y divide-outline-variant rounded-xl border border-outline-variant">
                {SAMPLE.slice(1, 4).map((s) => (
                    <li key={s.id} className="flex items-center gap-2 p-2">
                        <span className="min-w-0 flex-1">
                            <span className="block text-xs font-bold text-on-surface truncate">{s.role}</span>
                            <span className="block text-xs text-on-surface-variant truncate">
                                {s.company} · {s.channel}
                            </span>
                        </span>
                        <StatusBadge status={s.status} />
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function TimelineExample() {
    const events = [
        ["interview", "Interview", "12 Mar"],
        ["oa", "Online Assessment", "4 Mar"],
        ["applied", "Applied", "20 Feb"],
    ];
    return (
        <div>
            <p className="font-display font-extrabold text-on-surface">Contoso Health</p>
            <p className="text-xs text-on-surface-variant mb-3">Product Designer</p>
            <p className="text-sm font-semibold text-on-surface-variant mb-2">Status timeline</p>
            <ol className="relative ms-2 border-s-2 border-outline-variant space-y-3">
                {events.map(([s, label, date]) => {
                    const st = STATUS_STYLE[s];
                    return (
                        <li key={s} className="ps-5 relative">
                            <span className={`absolute -start-2.25 top-0.5 w-4 h-4 rounded-full grid place-items-center ring-4 ring-surface-container-lowest ${st.dot}`}>
                                <st.Icon className="w-2.5 h-2.5 text-on-primary" />
                            </span>
                            <p className="text-sm font-semibold text-on-surface">{label}</p>
                            <p className="text-xs text-on-surface-variant">{date}</p>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

export function NudgeExample() {
    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
                <BellRing className="w-5 h-5 text-on-surface" />
                <p className="font-display font-extrabold text-on-surface">Notifications</p>
            </div>
            <div className="flex gap-3 p-3 rounded-xl bg-surface-container">
                <span className="grid place-items-center h-6 w-6 rounded-full border-2 border-outline shrink-0" />
                <div className="min-w-0">
                    <span className="badge bg-tertiary-container text-on-tertiary-container">
                        <Clock3 className="h-3.5 w-3.5" /> Follow-up
                    </span>
                    <p className="text-sm font-medium text-on-surface mt-1">Follow up with Fabrikam Studio</p>
                </div>
            </div>
            <div className="flex gap-3 p-3 rounded-xl bg-surface-container">
                <span className="grid place-items-center h-6 w-6 rounded-full bg-error-container shrink-0">
                    <Clock3 className="h-4 w-4 text-on-error-container" />
                </span>
                <div className="min-w-0">
                    <span className="badge bg-error-container text-on-error-container">Stale application</span>
                    <p className="text-sm font-semibold text-on-surface mt-1">Northwind Labs — Frontend Developer</p>
                    <p className="text-xs text-on-surface-variant">Still Applied 24 days after applying.</p>
                </div>
            </div>
        </div>
    );
}

export function AnalyticsExample() {
    const bars = [
        ["Referral", 80],
        ["Job Fair", 60],
        ["Company Site", 35],
        ["Email", 20],
    ];
    return (
        <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-outline-variant p-2">
                    <p className="font-display text-xl font-extrabold text-on-surface">4.1d</p>
                    <p className="text-xs text-on-surface-variant">Avg. days to first response</p>
                </div>
                <div className="rounded-xl border border-outline-variant p-2">
                    <p className="font-display text-xl font-extrabold text-on-surface">Referral</p>
                    <p className="text-xs text-on-surface-variant">Top converting channel</p>
                </div>
            </div>
            <p className="text-sm font-semibold text-on-surface">Response rate by channel</p>
            <ul className="space-y-2">
                {bars.map(([label, pct]) => (
                    <li key={label} className="flex items-center gap-2 text-xs text-on-surface-variant">
                        <span className="w-20 shrink-0 truncate">{label}</span>
                        <span className="flex-1 h-3 rounded-r-md bg-surface-container">
                            <span className="block h-3 rounded-r-md bg-primary" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="w-8 text-end tabular-nums">{pct}%</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function ThemeExample() {
    return (
        <div className="grid grid-cols-3 gap-2">
            {[
                ["System", Smartphone],
                ["Light", Sun],
                ["Dark", Moon],
            ].map(([l, Icon], i) => (
                <div
                    key={l}
                    className={`flex flex-col items-center justify-center gap-1.5 min-h-20 rounded-xl border-2 text-sm font-semibold ${i === 0 ? "border-primary bg-primary-container text-on-primary-container" : "border-outline-variant text-on-surface-variant"}`}
                >
                    <Icon className="w-5 h-5" />
                    {l}
                    {i === 0 && <Check className="w-4 h-4" />}
                </div>
            ))}
        </div>
    );
}

export function PhoneExample() {
    return (
        <div className="mx-auto w-44 rounded-[1.75rem] border-4 border-outline bg-surface p-2">
            <div className="rounded-2xl bg-surface-container-low p-2 space-y-2 min-h-44">
                <StatusBadge status="interview" />
                <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-2">
                    <p className="text-xs font-bold text-on-surface truncate">Product Designer</p>
                    <p className="text-xs text-on-surface-variant truncate">Contoso Health</p>
                </div>
                <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-2">
                    <p className="text-xs font-bold text-on-surface truncate">Data Analyst</p>
                    <p className="text-xs text-on-surface-variant truncate">Fabrikam Studio</p>
                </div>
            </div>
            <div className="flex justify-around pt-2 text-xs text-on-surface-variant">
                {["Home", "Board", "List", "Stats"].map((t) => (
                    <span key={t} className={t === "Board" ? "text-accent font-bold" : ""}>
                        {t}
                    </span>
                ))}
            </div>
        </div>
    );
}

