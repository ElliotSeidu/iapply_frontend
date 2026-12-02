import React from "react";
import {
    BarChart3,
    BellRing,
    Kanban,
    ArrowRight,
    History,
    Lock,
    Clock3,
} from "lucide-react";
import { StatusBadge } from "./ui/Status";

// Every claim below maps to a real feature of the app (see the board, reminders,
// analytics and application timeline). No statistics or testimonials.
const features = [
    {
        icon: Kanban,
        title: "A board that matches your search",
        description:
            "Drag each application from Applied through Online Assessment, Interview and Offer. On a phone, use the Move button instead of dragging.",
        tone: "bg-primary-container text-on-primary-container",
    },
    {
        icon: BellRing,
        title: "Follow-ups that don't slip",
        description:
            "Set reminders per application. iApply also nudges you about applications that haven't moved in a while.",
        tone: "bg-tertiary-container text-on-tertiary-container",
    },
    {
        icon: History,
        title: "A timeline for every role",
        description:
            "Each status change is saved with its date, so you can see how an application progressed.",
        tone: "bg-secondary-container text-on-secondary-container",
    },
    {
        icon: BarChart3,
        title: "See what is working",
        description:
            "Break down your applications by status and by channel, and see how long first responses take.",
        tone: "bg-success-container text-on-success-container",
    },
];

const steps = [
    {
        title: "Log an application",
        description:
            "Add the company, role, how you applied, the date and which résumé version you sent.",
    },
    {
        title: "Move it as things change",
        description:
            "Update the status when you hear back. Every change is kept in the application's timeline.",
    },
    {
        title: "Follow up and learn",
        description:
            "Use reminders to follow up, and analytics to see which channels get responses.",
    },
];

// Fictional sample data for the illustration only.
const sample = [
    { status: "applied", role: "Frontend Developer", company: "Northwind Labs" },
    { status: "applied", role: "Data Analyst", company: "Fabrikam Studio" },
    { status: "interview", role: "Product Designer", company: "Contoso Health" },
    { status: "offer", role: "Backend Engineer", company: "Globex Systems" },
];

function PipelinePreview() {
    const cols = ["applied", "interview", "offer"];
    return (
        <figure className="relative" aria-label="Illustration of the iApply board with example data">
            <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2rem] bg-linear-to-br from-primary/25 via-secondary/15 to-transparent blur-2xl"
            />
            <div className="relative card p-3 sm:p-4 rotate-1 hover:rotate-0 transition-transform duration-500" aria-hidden="true">
                <div className="flex items-center justify-between px-1 pb-3">
                    <span className="font-display font-extrabold text-on-surface">Board</span>
                    <span className="badge bg-surface-container text-on-surface-variant">Example data</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {cols.map((c) => (
                        <div key={c} className="rounded-xl bg-surface-container-low p-2 space-y-2 min-w-0">
                            <StatusBadge status={c} className="max-w-full" />
                            {sample
                                .filter((s) => s.status === c)
                                .map((s) => (
                                    <div key={s.company} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-2">
                                        <p className="text-xs font-bold text-on-surface truncate">{s.role}</p>
                                        <p className="text-xs text-on-surface-variant truncate">{s.company}</p>
                                    </div>
                                ))}
                            {c === "interview" && (
                                <div className="rounded-lg border-2 border-dashed border-outline-variant p-2 text-xs text-on-surface-variant">
                                    Drop a card here
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-tertiary-container text-on-tertiary-container px-3 py-2 text-xs font-semibold">
                    <Clock3 className="w-4 h-4 shrink-0" />
                    Follow up with Fabrikam Studio today
                </div>
            </div>
        </figure>
    );
}

export const LandingPage = ({ onOpenAuth, onOpenLegal }) => {
    return (
        <div className="flex flex-col w-full">
            <section className="relative overflow-hidden border-b border-outline-variant px-5 sm:px-8">
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 opacity-60"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 1px 1px, var(--outline-variant) 1px, transparent 0)",
                        backgroundSize: "28px 28px",
                        maskImage: "radial-gradient(ellipse at 30% 20%, black, transparent 70%)",
                        WebkitMaskImage: "radial-gradient(ellipse at 30% 20%, black, transparent 70%)",
                    }}
                />
                <div className="max-w-6xl mx-auto py-14 lg:py-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
                    <div className="animate-fade-in">
                        <p className="badge bg-primary-container text-on-primary-container mb-5">
                            Free job application tracker
                        </p>
                        <h1 className="font-display text-(length:--text-display) leading-[1.05] font-extrabold tracking-tight text-on-surface">
                            Keep every application{" "}
                            <span className="text-accent">in view.</span>
                        </h1>
                        <p className="mt-6 text-lg text-on-surface-variant max-w-xl">
                            Track the roles you've applied for, move them as you hear back, and set
                            reminders so you follow up on time. It's built for the long middle of a
                            job search.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                            <button type="button" onClick={onOpenAuth} className="btn btn-primary group text-base px-6">
                                Get started free
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                            </button>
                            <p className="text-sm text-on-surface-variant">Free to use. No credit card.</p>
                        </div>

                        <p className="mt-6 text-sm text-on-surface-variant flex items-center gap-1.5">
                            <Lock className="w-4 h-4" aria-hidden="true" />
                            Your applications are private to your account.{" "}
                            <button
                                type="button"
                                onClick={() => onOpenLegal?.("privacy")}
                                className="underline underline-offset-2 hover:text-accent font-semibold min-h-11 px-0.5"
                            >
                                Read the privacy policy
                            </button>
                        </p>
                    </div>

                    <div className="animate-slide-up">
                        <PipelinePreview />
                    </div>
                </div>
            </section>

            <section className="py-16 sm:py-24 px-5 sm:px-8" aria-labelledby="features-h">
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-2xl mb-10 sm:mb-14">
                        <h2 id="features-h" className="font-display text-(length:--text-headline) leading-[1.15] font-extrabold tracking-tight text-on-surface">
                            Everything for the follow-through
                        </h2>
                        <p className="mt-3 text-on-surface-variant text-lg">
                            No bloat, just the tools that keep a job search organised.
                        </p>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        {features.map(({ icon: Icon, title, description, tone }) => (
                            <li key={title} className="card p-6 flex gap-4 items-start">
                                <span className={`w-12 h-12 rounded-2xl grid place-items-center shrink-0 ${tone}`} aria-hidden="true">
                                    <Icon className="w-6 h-6" />
                                </span>
                                <div>
                                    <h3 className="font-bold text-lg text-on-surface">{title}</h3>
                                    <p className="mt-1.5 text-on-surface-variant">{description}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="py-16 sm:py-24 px-5 sm:px-8 bg-surface-container-low border-y border-outline-variant" aria-labelledby="how-h">
                <div className="max-w-6xl mx-auto">
                    <h2 id="how-h" className="font-display text-(length:--text-headline) leading-[1.15] font-extrabold tracking-tight text-on-surface mb-10 sm:mb-14">
                        How it works
                    </h2>
                    <ol className="grid md:grid-cols-3 gap-8 md:gap-10">
                        {steps.map((step, i) => (
                            <li key={step.title} className="relative">
                                <span
                                    aria-hidden="true"
                                    className="font-display text-6xl font-extrabold text-accent/40 leading-none select-none"
                                >
                                    {i + 1}
                                </span>
                                <h3 className="mt-2 font-bold text-lg text-on-surface">{step.title}</h3>
                                <p className="mt-1.5 text-on-surface-variant">{step.description}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="py-16 sm:py-24 px-5 sm:px-8" aria-labelledby="cta-h">
                <div className="max-w-2xl mx-auto text-center">
                    <h2 id="cta-h" className="font-display text-(length:--text-headline) leading-[1.15] font-extrabold tracking-tight text-on-surface">
                        Ready to organise your job search?
                    </h2>
                    <p className="mt-3 text-on-surface-variant text-lg">
                        Create a free account in seconds.
                    </p>
                    <button type="button" onClick={onOpenAuth} className="btn btn-primary group text-base px-8 mt-8">
                        Create your free account
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </button>
                </div>
            </section>
        </div>
    );
};
