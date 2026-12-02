import React from "react";
import {
    ArrowRight,
    Lock,
    CheckCircle2,
    FileSpreadsheet,
    StickyNote,
    Mail,
    BellOff,
    GraduationCap,
    Briefcase,
    Compass,
    KeyRound,
    ShieldCheck,
    Trash2,
    EyeOff,
} from "lucide-react";
import { StatusBadge } from "./ui/Status";
import { STATUS_LABELS, STATUS_ORDER } from "../types/api";
import {
    ExampleFrame,
    SAMPLE,
    SignUpExample,
    AddExample,
    MiniBoard,
    DashboardExample,
    ListExample,
    TimelineExample,
    NudgeExample,
    AnalyticsExample,
    ThemeExample,
    PhoneExample,
} from "./landing/Examples";

const EX = "Example data";

const problems = [
    { icon: FileSpreadsheet, title: "Spreadsheets drift", text: "A tracking sheet is easy to start and easy to stop updating, so it is rarely the full picture." },
    { icon: StickyNote, title: "Notes are scattered", text: "Which résumé did you send? Who referred you? The answer is somewhere in a notes app, if you wrote it down." },
    { icon: Mail, title: "Email is not a system", text: "Replies, invitations and rejections arrive in one inbox, mixed with everything else." },
    { icon: BellOff, title: "Follow-ups get forgotten", text: "Weeks pass quietly, and an application you meant to chase slips by." },
];

const steps = [
    { title: "Create a free account", text: "Sign up with your email and confirm it with a 6-digit code, or continue with Google.", visual: <SignUpExample />, label: `Sign-up form. ${EX}.` },
    { title: "Add your applications", text: "Log the company, role, how you applied, the date and your résumé version. Pick a starting status.", visual: <AddExample />, label: `Add-application form. ${EX}.` },
    { title: "Move them through the stages", text: "Drag a card to the next column, or use its Move button, as things progress. Each change is saved on a timeline.", visual: <MiniBoard />, label: `Board. ${EX}.` },
    { title: "Follow up and see insights", text: "Stale applications are flagged for you, and analytics show your statuses and which channels get responses.", visual: <NudgeExample />, label: `Notifications. ${EX}.` },
];

const features = [
    {
        id: "dashboard",
        title: "A dashboard that starts with what needs attention",
        text: "See your total applications, how many are active, how many are offers, and how many are stale, then jump back into your most recently updated applications.",
        points: ["Four summary numbers at a glance", "Recent activity list", "A reminder count for follow-ups and stale applications"],
        visual: <DashboardExample />,
        label: `Dashboard. ${EX}.`,
    },
    {
        id: "board",
        title: "A board you can drag, or use without dragging",
        text: "Six columns, one for each status. Drag a card with a mouse, long-press and drag on a touch screen, or use the Move button on any card, which works with the keyboard and screen readers.",
        points: ["Applied, Online Assessment, Interview, Offer, Rejected, Withdrawn", "Snap-scrolling columns and a jump bar on phones", "Moves are announced to screen readers"],
        visual: <MiniBoard cols={["applied", "oa", "interview", "offer"]} />,
        label: `Board. ${EX}.`,
    },
    {
        id: "list",
        title: "A searchable list with status filters",
        text: "Prefer rows to columns? The list shows every application with its status, channel and date. Search by company or role, and filter by status with live counts.",
        points: ["Search by company or role", "Filter by any status", "Stale applications are marked"],
        visual: <ListExample />,
        label: `List view. ${EX}.`,
    },
    {
        id: "timeline",
        title: "Every application keeps its own timeline",
        text: "Open an application to see its details, notes and a timeline of every status change. Edit it or delete it any time.",
        points: ["Company, role, channel, work model, job type and salary", "Résumé version and free-form notes", "A dated history of status changes"],
        visual: <TimelineExample />,
        label: `Application details. ${EX}.`,
    },
    {
        id: "nudges",
        title: "Stale nudges and follow-up reminders",
        text: "An application is flagged as stale when it is still Applied, Online Assessment or Interview 21 or more days after you applied. The bell shows stale applications and any follow-up reminders due within the next 7 days, and you can mark reminders done.",
        points: ["Stale count on the dashboard, board and list", "Notification panel with filters", "Mark one reminder or all of them done"],
        visual: <NudgeExample />,
        label: `Notification panel. ${EX}.`,
    },
    {
        id: "analytics",
        title: "Analytics that show what is working",
        text: "See how your applications break down by status, how response rates compare across channels, and the average number of days until a first response. Every chart has a data table next to it.",
        points: ["Status breakdown", "Response rate by channel", "Average days to first response"],
        visual: <AnalyticsExample />,
        label: `Analytics. ${EX}, not real statistics.`,
    },
    {
        id: "themes",
        title: "Light, dark, or match your device",
        text: "iApply follows your device's theme by default. You can switch to light or dark from the header or in Settings, and your choice is remembered on that device.",
        points: ["System, Light and Dark", "Respects reduced-motion settings", "Keyboard friendly throughout"],
        visual: <ThemeExample />,
        label: "Theme choices in Settings.",
    },
    {
        id: "phone",
        title: "Made for your phone",
        text: "The layout is built phone-first, with a bottom navigation bar and large touch targets. iApply is a web app that can be installed, so on browsers that support it you can add it to your home screen.",
        points: ["Bottom navigation on small screens", "Works in your browser, nothing to download from a store", "Add to home screen where your browser supports it"],
        visual: <PhoneExample />,
        label: `Phone layout. ${EX}.`,
    },
    {
        id: "signup",
        title: "Sign up with email or Google",
        text: "Create an account with your email and confirm it with a 6-digit code that expires after 10 minutes, or continue with Google. You do not need a Google account to use iApply.",
        points: ["Email verification code", "Continue with Google", "Password reset by email code"],
        visual: <SignUpExample />,
        label: `Sign-up form. ${EX}.`,
    },
];

const audiences = [
    { icon: Briefcase, title: "Job seekers", text: "You are applying to several roles at once and want one place to see where each one stands." },
    { icon: GraduationCap, title: "Graduates", text: "Your first search means lots of applications, fairs and referrals to keep straight." },
    { icon: Compass, title: "Career changers", text: "You are trying new kinds of roles and want to learn which channels respond." },
];

const privacy = [
    { icon: EyeOff, title: "Only your account can see your data", text: "Every request for applications and reminders is limited to the signed-in account on the server." },
    { icon: KeyRound, title: "Passwords are hashed", text: "Passwords are never stored as plain text. They are hashed on the server (Argon2, with PBKDF2 as a fallback)." },
    { icon: Trash2, title: "Delete your account any time", text: "In Settings you can delete your account. That removes your applications, reminders and timeline from the database. Password accounts confirm with their password; Google-only accounts confirm with an emailed code." },
    { icon: ShieldCheck, title: "Short-lived sign-in details", text: "Email codes expire after 10 minutes and are locked after too many wrong attempts. The short-lived access token is kept in memory, not in browser storage." },
];

const faqs = [
    { q: "Is iApply free?", a: "Yes. iApply is free to use." },
    { q: "Do I need a Google account?", a: "No. You can sign up with your email address and a 6-digit confirmation code. Google sign-in is an optional alternative." },
    {
        q: "How do reminders and stale nudges work?",
        a: "An application is marked stale when it is still Applied, Online Assessment or Interview 21 or more days after you applied. The bell icon lists stale applications together with follow-up reminders due within the next 7 days, and you can mark reminders done. Creating new reminders from the web app is not available yet.",
    },
    { q: "Can I use it on my phone?", a: "Yes. The layout adapts to small screens with a bottom navigation bar. It is a web app, so there is nothing to download from a store, and browsers that support it let you add it to your home screen." },
    { q: "Which statuses are available?", a: `${STATUS_ORDER.map((s) => STATUS_LABELS[s]).join(", ")}.` },
    { q: "Can I delete my account?", a: "Yes, at any time from Settings. Deleting your account removes your applications, reminders and status history." },
    { q: "What happens to my data?", a: "It is stored against your account and only your account can see it. Our privacy policy states that we do not sell, rent or share your application data with third parties." },
    { q: "Can I export my data?", a: "Not yet. There is no export feature at the moment." },
    { q: "Does iApply apply to jobs for me?", a: "No. iApply is a tracker: you add your applications and keep them organised yourself." },
];

const sectionTitle = "font-display text-(length:--text-headline) leading-[1.15] font-extrabold tracking-tight text-on-surface";

export const LandingPage = ({ onOpenAuth, onOpenLegal }) => {
    return (
        <div className="flex flex-col w-full">
            {/* ── Hero (original composition, restored) ───────────────────────── */}
            <section aria-labelledby="hero-h" className="bg-surface border-b border-outline-variant px-5 sm:px-8">
                <div className="max-w-6xl mx-auto py-14 lg:py-24 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-16 items-center">
                    <div>
                        <h1 id="hero-h" className="font-display text-(length:--text-display) leading-[1.05] font-extrabold tracking-tight text-on-surface">
                            Stay organized.
                            <br />
                            <span className="text-accent">Land opportunities faster.</span>
                        </h1>

                        <p className="mt-6 text-base md:text-lg text-on-surface-variant max-w-xl">
                            Manage applications, interviews, offers, and follow-ups from one workspace designed to
                            simplify your job search.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                            <button type="button" onClick={onOpenAuth} className="btn btn-primary group text-base px-6">
                                Get started, it&apos;s free
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                            </button>
                            <a href="#how-it-works" className="btn btn-ghost text-base px-5">
                                See how it works
                            </a>
                        </div>

                        <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-8 text-sm text-on-surface-variant">
                            {["Application tracking", "Interview tracking", "Offer tracking"].map((t) => (
                                <li key={t} className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                                    {t}
                                </li>
                            ))}
                        </ul>

                        <p className="mt-5 flex flex-wrap items-center gap-x-2 text-sm text-on-surface-variant">
                            <span>Private to your account</span>
                            <span aria-hidden="true">·</span>
                            <button
                                type="button"
                                onClick={() => onOpenLegal?.("privacy")}
                                className="underline underline-offset-2 hover:text-accent font-semibold min-h-11"
                            >
                                Privacy policy
                            </button>
                        </p>
                    </div>

                    {/* Pipeline card: the original composition, now clearly example data */}
                    <figure className="relative" aria-label={`Illustration of the iApply dashboard. ${EX}.`}>
                        <div className="absolute -top-px inset-x-8 h-0.5 bg-primary" aria-hidden="true" />
                        <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-md" aria-hidden="true">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
                                <div>
                                    <p className="font-semibold text-sm text-on-surface">Job pipeline</p>
                                    <p className="text-xs text-on-surface-variant mt-0.5">Your applications at a glance</p>
                                </div>
                                <span className="badge bg-primary-container text-on-primary-container">{EX}</span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-outline-variant">
                                {[
                                    ["4", "Applications"],
                                    ["1", "Interview"],
                                    ["1", "Offer"],
                                    ["1", "Follow-up due"],
                                ].map(([n, l], i) => (
                                    <div key={l} className={`px-5 py-4 ${i % 2 === 0 ? "border-e border-outline-variant" : ""} ${i < 2 ? "border-b sm:border-b-0 border-outline-variant" : ""} ${i === 1 ? "sm:border-e sm:border-outline-variant" : ""}`}>
                                        <p className={`font-display text-xl font-extrabold ${i === 3 ? "text-accent" : "text-on-surface"}`}>{n}</p>
                                        <p className="text-xs text-on-surface-variant mt-0.5">{l}</p>
                                    </div>
                                ))}
                            </div>

                            <ul className="p-3 space-y-1">
                                {SAMPLE.map((s) => (
                                    <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg">
                                        <span className="flex items-center gap-3 min-w-0">
                                            <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                                            <span className="min-w-0">
                                                <span className="block text-sm font-medium text-on-surface truncate">{s.company}</span>
                                                <span className="block text-xs text-on-surface-variant truncate">{s.role}</span>
                                            </span>
                                        </span>
                                        <StatusBadge status={s.status} className="shrink-0" />
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="absolute -bottom-9 -end-3 hidden sm:flex items-center gap-2 px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-md" aria-hidden="true">
                            <span className="w-6 h-6 rounded-md bg-primary-container text-on-primary-container grid place-items-center">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>
                            <span>
                                <span className="block text-xs text-on-surface-variant">Latest update</span>
                                <span className="block text-xs font-medium text-on-surface">Moved to Interview</span>
                            </span>
                        </div>
                    </figure>
                </div>
            </section>

            {/* In-page navigation */}
            <nav aria-label="On this page" className="sticky top-16 z-30 bg-surface-container-lowest border-b border-outline-variant px-5 sm:px-8">
                <ul className="max-w-6xl mx-auto flex gap-1 overflow-x-auto [&>li:first-child>a]:-ms-3">
                    {[
                        ["#how-it-works", "How it works"],
                        ["#features", "Features"],
                        ["#privacy", "Privacy"],
                        ["#faq", "FAQ"],
                    ].map(([href, label]) => (
                        <li key={href}>
                            <a href={href} className="inline-flex items-center min-h-12 px-3 text-sm font-semibold text-on-surface-variant hover:text-accent whitespace-nowrap">
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* ── The problem ──────────────────────────────────────────────────── */}
            <section aria-labelledby="problem-h" className="py-16 sm:py-24 px-5 sm:px-8">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-2xl mb-10 sm:mb-14">
                        <h2 id="problem-h" className={sectionTitle}>
                            Job hunting gets messy fast
                        </h2>
                        <p className="mt-3 text-lg text-on-surface-variant">
                            Applications pile up across tabs, inboxes and notes. Keeping them in one place is what makes it possible to follow up.
                        </p>
                    </div>
                    <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {problems.map(({ icon: Icon, title, text }) => (
                            <li key={title} className="card p-5">
                                <span className="w-11 h-11 rounded-xl bg-surface-container text-on-surface grid place-items-center" aria-hidden="true">
                                    <Icon className="w-5 h-5" />
                                </span>
                                <h3 className="mt-4 font-bold text-on-surface">{title}</h3>
                                <p className="mt-1.5 text-sm text-on-surface-variant">{text}</p>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-8 text-lg font-semibold text-on-surface">iApply puts them all in one place, free.</p>
                </div>
            </section>

            {/* ── How it works ─────────────────────────────────────────────────── */}
            <section id="how-it-works" aria-labelledby="how-h" className="py-16 sm:py-24 px-5 sm:px-8 bg-surface-container-low border-y border-outline-variant scroll-mt-28">
                <div className="max-w-6xl mx-auto">
                    <h2 id="how-h" className={`${sectionTitle} mb-10 sm:mb-14`}>
                        How it works
                    </h2>
                    <ol className="space-y-12 sm:space-y-16">
                        {steps.map((step, i) => (
                            <li key={step.title} className="grid md:grid-cols-2 gap-6 md:gap-12 items-center">
                                <div className={i % 2 ? "md:order-2" : ""}>
                                    <span className="inline-grid place-items-center w-10 h-10 rounded-full bg-primary text-on-primary font-display font-extrabold">
                                        {i + 1}
                                    </span>
                                    <h3 className="mt-3 font-display text-2xl font-extrabold text-on-surface">{step.title}</h3>
                                    <p className="mt-2 text-on-surface-variant text-lg">{step.text}</p>
                                </div>
                                <ExampleFrame label={step.label} className={i % 2 ? "md:order-1" : ""}>
                                    {step.visual}
                                </ExampleFrame>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── Features in detail ───────────────────────────────────────────── */}
            <section id="features" aria-labelledby="features-h" className="py-16 sm:py-24 px-5 sm:px-8 scroll-mt-28">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-2xl mb-10 sm:mb-14">
                        <h2 id="features-h" className={sectionTitle}>
                            Everything for the follow-through
                        </h2>
                        <p className="mt-3 text-lg text-on-surface-variant">A closer look at what is in the app today.</p>
                    </div>
                    <div className="space-y-16 sm:space-y-24">
                        {features.map((f, i) => (
                            <article key={f.id} id={`feature-${f.id}`} aria-labelledby={`${f.id}-h`} className="grid md:grid-cols-2 gap-6 md:gap-12 items-center scroll-mt-32">
                                <div className={i % 2 ? "md:order-2" : ""}>
                                    <h3 id={`${f.id}-h`} className="font-display text-2xl font-extrabold text-on-surface">
                                        {f.title}
                                    </h3>
                                    <p className="mt-3 text-on-surface-variant text-lg">{f.text}</p>
                                    <ul className="mt-4 space-y-2">
                                        {f.points.map((p) => (
                                            <li key={p} className="flex gap-2 text-on-surface">
                                                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-accent" aria-hidden="true" />
                                                {p}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <ExampleFrame label={f.label} className={i % 2 ? "md:order-1" : ""}>
                                    {f.visual}
                                </ExampleFrame>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Who it is for ────────────────────────────────────────────────── */}
            <section aria-labelledby="who-h" className="py-16 sm:py-24 px-5 sm:px-8 bg-surface-container-low border-y border-outline-variant">
                <div className="max-w-6xl mx-auto">
                    <h2 id="who-h" className={`${sectionTitle} mb-10 sm:mb-14`}>
                        Who it&apos;s for
                    </h2>
                    <ul className="grid md:grid-cols-3 gap-4 sm:gap-6">
                        {audiences.map(({ icon: Icon, title, text }) => (
                            <li key={title} className="card p-6">
                                <span className="w-12 h-12 rounded-2xl bg-primary-container text-on-primary-container grid place-items-center" aria-hidden="true">
                                    <Icon className="w-6 h-6" />
                                </span>
                                <h3 className="mt-4 font-bold text-lg text-on-surface">{title}</h3>
                                <p className="mt-1.5 text-on-surface-variant">{text}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* ── Privacy and data ─────────────────────────────────────────────── */}
            <section id="privacy" aria-labelledby="privacy-h" className="py-16 sm:py-24 px-5 sm:px-8 scroll-mt-28">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-2xl mb-10 sm:mb-14">
                        <h2 id="privacy-h" className={sectionTitle}>
                            Privacy and your data
                        </h2>
                        <p className="mt-3 text-lg text-on-surface-variant">
                            Your applications are personal. Here is what iApply does, in plain terms.
                        </p>
                    </div>
                    <ul className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                        {privacy.map(({ icon: Icon, title, text }) => (
                            <li key={title} className="card p-6 flex gap-4 items-start">
                                <span className="w-11 h-11 rounded-xl bg-primary-container text-on-primary-container grid place-items-center shrink-0" aria-hidden="true">
                                    <Icon className="w-5 h-5" />
                                </span>
                                <div>
                                    <h3 className="font-bold text-on-surface">{title}</h3>
                                    <p className="mt-1.5 text-sm text-on-surface-variant">{text}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-6 flex items-center gap-2 text-on-surface-variant">
                        <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                        Our privacy policy says we do not sell, rent or share your application data with third parties.
                        <button
                            type="button"
                            onClick={() => onOpenLegal?.("privacy")}
                            className="underline underline-offset-2 hover:text-accent font-semibold min-h-11"
                        >
                            Read it
                        </button>
                    </p>
                </div>
            </section>

            {/* ── FAQ ──────────────────────────────────────────────────────────── */}
            <section id="faq" aria-labelledby="faq-h" className="py-16 sm:py-24 px-5 sm:px-8 bg-surface-container-low border-y border-outline-variant scroll-mt-28">
                <div className="max-w-3xl mx-auto">
                    <h2 id="faq-h" className={`${sectionTitle} mb-8 sm:mb-12`}>
                        Frequently asked questions
                    </h2>
                    <div className="space-y-3">
                        {faqs.map(({ q, a }) => (
                            <details key={q} className="card group open:shadow-md">
                                <summary className="flex items-center justify-between gap-4 min-h-14 px-5 py-3 font-semibold text-on-surface cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                                    {q}
                                    <span aria-hidden="true" className="shrink-0 text-accent text-xl leading-none group-open:rotate-45 transition-transform">
                                        +
                                    </span>
                                </summary>
                                <p className="px-5 pb-5 text-on-surface-variant">{a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Final call to action ─────────────────────────────────────────── */}
            <section aria-labelledby="cta-h" className="py-16 sm:py-24 px-5 sm:px-8">
                <div className="max-w-2xl mx-auto text-center">
                    <h2 id="cta-h" className={sectionTitle}>
                        Ready to organise your job search?
                    </h2>
                    <p className="mt-3 text-lg text-on-surface-variant">Create a free account in a minute.</p>
                    <button type="button" onClick={onOpenAuth} className="btn btn-primary group text-base px-8 mt-8">
                        Get started, it&apos;s free
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </button>
                </div>
            </section>
        </div>
    );
};
