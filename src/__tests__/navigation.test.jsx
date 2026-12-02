import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import axios from "axios";
import App from "../App";
import * as api from "../lib/api";
import { clearTokens, setRefreshToken } from "../lib/tokenStore";

function fakeJwt() {
    const h = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, user_id: "u1" }));
    return `${h}.${p}.sig`;
}

describe("app shell navigation and landmarks", () => {
    beforeEach(() => {
        clearTokens();
        sessionStorage.clear();
        localStorage.clear();
        window.history.pushState({}, "", "/dashboard");
        window.scrollTo = vi.fn();
        const jwt = fakeJwt();
        setRefreshToken(jwt);
        vi.spyOn(axios, "post").mockResolvedValue({ data: { access: "a", refresh: jwt } });
        vi.spyOn(api, "fetchMe").mockResolvedValue({ id: "u1", email: "a@example.com", first_name: "Alice", last_name: "Rivers", has_password: true });
        vi.spyOn(api, "listApplications").mockResolvedValue([]);
        vi.spyOn(api, "listReminders").mockResolvedValue([]);
        vi.spyOn(api, "fetchAnalytics").mockResolvedValue({ total_applications: 0, stale_count: 0 });
    });
    afterEach(() => {
        clearTokens();
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("renders a skip link, one main landmark and a mobile bottom navigation with the current page marked", async () => {
        render(<App />);
        await screen.findByRole("heading", { level: 1, name: /welcome back, alice/i }, { timeout: 8000 });

        expect(screen.getByRole("link", { name: /skip to main content/i })).toHaveAttribute("href", "#main");
        expect(screen.getAllByRole("main")).toHaveLength(1);

        const mobile = screen.getByRole("navigation", { name: "Mobile" });
        const links = within(mobile).getAllByRole("link");
        expect(links.map((l) => l.textContent)).toEqual(["Home", "Board", "List", "Stats", "Settings"]);
        expect(within(mobile).getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");

        fireEvent.click(within(mobile).getByRole("link", { name: "Board" }));
        expect(await screen.findByRole("heading", { level: 1, name: "Board" }, { timeout: 8000 })).toBeInTheDocument();
        expect(within(mobile).getByRole("link", { name: "Board" })).toHaveAttribute("aria-current", "page");
        expect(document.title).toBe("Board – iApply");
    });
});
