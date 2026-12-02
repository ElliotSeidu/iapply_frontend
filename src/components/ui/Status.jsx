import React from "react";
import {
    Send,
    ClipboardCheck,
    Users,
    Gift,
    CircleX,
    CircleMinus,
} from "lucide-react";
import { STATUS_LABELS } from "../../types/api";

/**
 * Single source of truth for status presentation. Every status has a colour,
 * an icon AND a text label, so colour is never the only signal.
 */
export const STATUS_STYLE = {
    applied: {
        Icon: Send,
        badge: "bg-primary-container text-on-primary-container",
        solid: "bg-primary text-on-primary",
        edge: "border-primary",
        dot: "bg-primary",
    },
    oa: {
        Icon: ClipboardCheck,
        badge: "bg-tertiary-container text-on-tertiary-container",
        solid: "bg-tertiary-container text-on-tertiary-container",
        edge: "border-tertiary",
        dot: "bg-tertiary",
    },
    interview: {
        Icon: Users,
        badge: "bg-secondary-container text-on-secondary-container",
        solid: "bg-secondary-container text-on-secondary-container",
        edge: "border-secondary",
        dot: "bg-secondary",
    },
    offer: {
        Icon: Gift,
        badge: "bg-success-container text-on-success-container",
        solid: "bg-success-container text-on-success-container",
        edge: "border-success",
        dot: "bg-success",
    },
    rejected: {
        Icon: CircleX,
        badge: "bg-error-container text-on-error-container",
        solid: "bg-error-container text-on-error-container",
        edge: "border-error",
        dot: "bg-error",
    },
    withdrawn: {
        Icon: CircleMinus,
        badge: "bg-surface-container-high text-on-surface-variant",
        solid: "bg-surface-container-high text-on-surface",
        edge: "border-outline",
        dot: "bg-outline",
    },
};

export function StatusBadge({ status, className = "" }) {
    const s = STATUS_STYLE[status] ?? STATUS_STYLE.withdrawn;
    const { Icon } = s;
    return (
        <span className={`badge ${s.badge} ${className}`}>
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            {STATUS_LABELS[status] ?? status}
        </span>
    );
}
