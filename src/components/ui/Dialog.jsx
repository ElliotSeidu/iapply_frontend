import React, { useCallback, useEffect, useRef, useState } from "react";

const EXIT_MS = 240;

const outside = (e, el) => {
    const r = el.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};

/**
 * Native modal <dialog> (dialog + animate-to-from-top-layer guides).
 * The browser supplies the inert page, focus containment, Escape, the backdrop,
 * the top layer and focus return to the invoker. We only sync `open` and keep
 * the children mounted for the exit transition.
 *
 *  variant:  "modal" (centered, bottom sheet on phones) | "drawer" (side sheet)
 *  lightDismiss: also close on a backdrop click (not for forms with typed data)
 *  dismissible: false blocks Escape (e.g. mandatory sign-in in the installed app)
 */
export function Dialog({
    open,
    onClose,
    labelledBy,
    variant = "modal",
    size = "md",
    lightDismiss = false,
    dismissible = true,
    className = "",
    children,
    ...rest
}) {
    const ref = useRef(null);
    const [mounted, setMounted] = useState(open);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (open) {
            setMounted(true);
            return undefined;
        }
        const t = setTimeout(() => setMounted(false), EXIT_MS);
        return () => clearTimeout(t);
    }, [open]);

    useEffect(() => {
        const el = ref.current;
        if (!el || !mounted) return;
        if (open && !el.open) el.showModal?.();
        if (!open && el.open) el.close?.();
    }, [open, mounted]);

    const handleClose = useCallback(() => onCloseRef.current?.(), []);

    // Escape / back gesture / form[method=dialog] all end in a native "close" event.
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const onNativeClose = () => {
            if (open) handleClose();
        };
        el.addEventListener("close", onNativeClose);
        return () => el.removeEventListener("close", onNativeClose);
    }, [open, handleClose, mounted]);

    // closedby="any" is missing in Safari: replicate light dismiss (press + release outside).
    useEffect(() => {
        const el = ref.current;
        if (!el || !lightDismiss || "closedBy" in HTMLDialogElement.prototype) return undefined;
        let pressed = false;
        const down = (e) => {
            pressed = outside(e, el);
        };
        const up = (e) => {
            if (pressed && outside(e, el)) el.close();
        };
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointerup", up);
        return () => {
            el.removeEventListener("pointerdown", down);
            el.removeEventListener("pointerup", up);
        };
    }, [lightDismiss, mounted]);

    useEffect(() => {
        const el = ref.current;
        if (!el || dismissible) return undefined;
        const block = (e) => e.preventDefault();
        el.addEventListener("cancel", block);
        return () => el.removeEventListener("cancel", block);
    }, [dismissible, mounted]);

    if (!mounted && !open) return null;

    const cls = [
        "sheet",
        variant === "drawer" ? "sheet-drawer" : "",
        size === "lg" ? "sheet-wide" : size === "sm" ? "sheet-sm" : "",
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <dialog
            ref={ref}
            className={cls}
            aria-labelledby={labelledBy}
            {...{ closedby: lightDismiss ? "any" : dismissible ? "closerequest" : "none" }}
            {...rest}
        >
            {children}
        </dialog>
    );
}
