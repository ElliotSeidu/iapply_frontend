import React from "react";
import { Lock, FileText, ShieldCheck, Cookie } from "lucide-react";

const LINKS = [
    ["privacy", "Privacy Policy", Lock],
    ["terms", "Terms of Service", FileText],
    ["security", "Security", ShieldCheck],
    ["cookies", "Cookie Notice", Cookie],
];

export const Footer = ({ onOpenLegal }) => {
    const currentYear = new Date().getFullYear();
    return (
        <footer className="w-full border-t border-outline-variant bg-surface-container-lowest mt-auto pb-[env(safe-area-inset-bottom)]">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-5">
                <div className="flex flex-col sm:flex-row items-center gap-x-3 gap-y-1 text-center sm:text-start">
                    <span className="font-display text-xl font-extrabold text-accent">iApply</span>
                    <p className="text-sm text-on-surface-variant">A free job application tracker.</p>
                </div>

                <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                    {LINKS.map(([tab, label, Icon]) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => onOpenLegal(tab)}
                            className="inline-flex items-center gap-1.5 min-h-11 px-2.5 text-sm font-medium text-on-surface-variant hover:text-accent rounded-lg"
                        >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                            {label}
                        </button>
                    ))}
                </nav>

                <p className="text-sm text-on-surface-variant">© {currentYear} iApply</p>
            </div>
        </footer>
    );
};
