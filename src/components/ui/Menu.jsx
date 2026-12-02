import React, { useCallback, useEffect, useId, useRef } from "react";

const supportsPopover = typeof HTMLElement !== "undefined" && "popover" in HTMLElement.prototype;
const supportsAnchor = typeof CSS !== "undefined" && !!CSS.supports?.("anchor-name", "--a");

/**
 * Menu built on the Popover API (light dismiss, Escape and top layer come free).
 * Positioned with CSS anchor positioning where available (flips at viewport
 * edges), otherwise by measuring the trigger. Arrow keys move between items.
 *
 *  trigger(props): render the trigger button and spread `props` on it
 *  children: menu items (role="menuitem*"), or ({ close }) => items
 */
export function Menu({ trigger, label, align = "end", children, className = "" }) {
    const id = `m${useId().replace(/:/g, "")}`;
    const anchorName = `--${id}`;
    const menuRef = useRef(null);
    const triggerRef = useRef(null);

    const close = useCallback(() => {
        const m = menuRef.current;
        if (!m) return;
        if (supportsPopover) m.hidePopover?.();
        else m.removeAttribute("data-open");
    }, []);

    const place = useCallback(() => {
        const m = menuRef.current;
        const t = triggerRef.current;
        if (!m || !t || supportsAnchor) return;
        const r = t.getBoundingClientRect();
        const w = m.offsetWidth || 224;
        const left =
            align === "end"
                ? Math.max(8, r.right - w)
                : Math.min(r.left, window.innerWidth - w - 8);
        const below = r.bottom + 6;
        const top =
            below + m.offsetHeight > window.innerHeight
                ? Math.max(8, r.top - m.offsetHeight - 6)
                : below;
        m.style.position = "fixed";
        m.style.inset = "auto";
        m.style.left = `${left}px`;
        m.style.top = `${top}px`;
    }, [align]);

    useEffect(() => {
        const m = menuRef.current;
        if (!m) return undefined;
        const onToggle = (e) => {
            if (e.newState === "open") {
                place();
                m.querySelector('[role^="menuitem"]')?.focus();
            }
        };
        m.addEventListener("toggle", onToggle);
        return () => m.removeEventListener("toggle", onToggle);
    }, [place]);

    const onKeyDown = (e) => {
        const items = [
            ...menuRef.current.querySelectorAll('[role^="menuitem"]:not(:disabled)'),
        ];
        const i = items.indexOf(document.activeElement);
        if (e.key === "ArrowDown") (items[i + 1] ?? items[0])?.focus();
        else if (e.key === "ArrowUp") (items[i - 1] ?? items.at(-1))?.focus();
        else if (e.key === "Home") items[0]?.focus();
        else if (e.key === "End") items.at(-1)?.focus();
        else if (e.key === "Tab") {
            close();
            return;
        } else return;
        e.preventDefault();
    };

    const triggerProps = {
        ref: triggerRef,
        popovertarget: id,
        "aria-haspopup": "menu",
        style: { anchorName },
        onClick: !supportsPopover
            ? () => {
                  menuRef.current?.setAttribute("data-open", "true");
                  place();
              }
            : undefined,
    };

    return (
        <>
            {trigger(triggerProps)}
            <div
                ref={menuRef}
                id={id}
                popover="auto"
                role="menu"
                aria-label={label}
                data-anchored=""
                data-align={align === "end" ? "end" : "start"}
                className={`menu ${className}`}
                style={{ "--anchor": anchorName }}
                onKeyDown={onKeyDown}
            >
                {typeof children === "function" ? children({ close }) : children}
            </div>
        </>
    );
}
