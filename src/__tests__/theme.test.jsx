import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useTheme, readStoredTheme } from "../lib/theme";

function mockSystem(dark) {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: dark && query.includes("dark"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }));
}

describe("theme preference (system default + persisted override)", () => {
    beforeEach(() => {
        localStorage.clear();
        document.head.innerHTML =
            '<meta name="color-scheme" content="light dark">' +
            '<meta name="theme-color" content="#fbfaff" media="(prefers-color-scheme: light)">' +
            '<meta name="theme-color" content="#0d0c12" media="(prefers-color-scheme: dark)">';
    });
    afterEach(() => vi.restoreAllMocks());

    it("follows the system by default and writes nothing to storage", () => {
        mockSystem(true);
        const { result } = renderHook(() => useTheme());
        expect(result.current.pref).toBeNull();
        expect(result.current.isDark).toBe(true);
        expect(localStorage.getItem("iapply_theme")).toBeNull();
        expect(document.querySelector('meta[name="color-scheme"]').content).toBe("light dark");
    });

    it("persists a manual override and reflects it in color-scheme and theme-color metas", () => {
        mockSystem(false);
        const { result } = renderHook(() => useTheme());
        act(() => result.current.toggle());
        expect(result.current.isDark).toBe(true);
        expect(readStoredTheme()).toBe("dark");
        expect(document.querySelector('meta[name="color-scheme"]').content).toBe("dark");
        const colors = [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content);
        expect(colors).toEqual(["#0d0c12", "#0d0c12"]);
    });

    it("restores the persisted override on a fresh mount", () => {
        mockSystem(false);
        localStorage.setItem("iapply_theme", "dark");
        const { result } = renderHook(() => useTheme());
        expect(result.current.pref).toBe("dark");
        expect(result.current.isDark).toBe(true);
        expect(document.querySelector('meta[name="color-scheme"]').content).toBe("dark");
    });

    it("toggling back to what the system shows clears the override instead of pinning it", () => {
        mockSystem(false);
        const { result } = renderHook(() => useTheme());
        act(() => result.current.toggle()); // light system -> dark override
        act(() => result.current.toggle()); // dark -> light, which equals the system
        expect(readStoredTheme()).toBeNull();
        expect(result.current.pref).toBeNull();
        expect(document.querySelector('meta[name="color-scheme"]').content).toBe("light dark");
    });
});
