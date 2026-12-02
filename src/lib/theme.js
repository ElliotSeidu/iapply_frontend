import { useCallback, useEffect, useState } from "react";

const KEY = "iapply_theme";
const COLORS = { light: "#fbfaff", dark: "#0d0c12" };
const listeners = new Set();

export function readStoredTheme() {
    try {
        const v = localStorage.getItem(KEY);
        return v === "light" || v === "dark" ? v : null;
    } catch {
        return null;
    }
}

const mq = () =>
    typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;

export function systemScheme() {
    return mq()?.matches ? "dark" : "light";
}

export function resolveScheme(pref = readStoredTheme()) {
    return pref ?? systemScheme();
}

/** Reflect the preference in <meta name="color-scheme"> (mapped to CSS color-scheme)
 *  and in the theme-color metas used by the installed PWA / mobile browser UI. */
export function applyTheme(pref) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", pref ?? "light dark");
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach((m, i) => {
        if (pref) {
            m.setAttribute("content", COLORS[pref]);
            m.removeAttribute("media");
        } else {
            const scheme = i === 0 ? "light" : "dark";
            m.setAttribute("content", COLORS[scheme]);
            m.setAttribute("media", `(prefers-color-scheme: ${scheme})`);
        }
    });
}

export function storeTheme(pref) {
    try {
        if (pref) localStorage.setItem(KEY, pref);
        else localStorage.removeItem(KEY);
    } catch {
        /* storage blocked – theme still applies for this page */
    }
    applyTheme(pref);
    listeners.forEach((fn) => fn(pref));
}

/** pref: "light" | "dark" | null (follow system). resolved: what is rendered. */
export function useTheme() {
    const [pref, setPref] = useState(readStoredTheme);
    const [system, setSystem] = useState(systemScheme);

    useEffect(() => {
        applyTheme(pref);
        const l = (p) => setPref(p);
        listeners.add(l);
        const onStorage = (e) => {
            if (e.key === KEY) {
                const next = readStoredTheme();
                applyTheme(next);
                setPref(next);
            }
        };
        window.addEventListener("storage", onStorage);
        const m = mq();
        const onChange = () => setSystem(systemScheme());
        m?.addEventListener?.("change", onChange);
        return () => {
            listeners.delete(l);
            window.removeEventListener("storage", onStorage);
            m?.removeEventListener?.("change", onChange);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const resolved = pref ?? system;
    const setTheme = useCallback((next) => storeTheme(next), []);
    /* Two-state header toggle: flip what the user currently sees. Matching the system
     * clears the override instead of pinning it (dark-mode-toggle guide). */
    const toggle = useCallback(() => {
        const sys = systemScheme();
        const current = readStoredTheme() ?? sys;
        const target = current === "dark" ? "light" : "dark";
        storeTheme(target === sys ? null : target);
    }, []);

    return { pref, resolved, isDark: resolved === "dark", setTheme, toggle };
}
