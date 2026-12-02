import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axios from "axios";
import App from "../App";
import * as api from "../lib/api";
import { clearTokens, setRefreshToken } from "../lib/tokenStore";

const jwt = () => {
    const h = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, user_id: "u1" }));
    return `${h}.${p}.sig`;
};

const app = {
    id: "app-1",
    company_name: "Acme",
    role_title: "Engineer",
    channel: "linkedin",
    source_detail: "",
    date_applied: "2026-11-01",
    current_status: "applied",
    updated_at: "2026-11-01T10:00:00Z",
    notes: "",
    resume_version: "",
    status_events: [{ id: "e1", status: "applied", occurred_at: "2026-11-01T10:00:00Z" }],
    reminders: [],
};

describe("application dialog follows live data", () => {
    beforeEach(() => {
        clearTokens();
        sessionStorage.clear();
        window.history.pushState({}, "", "/dashboard");
        window.scrollTo = vi.fn();
        const token = jwt();
        setRefreshToken(token);
        vi.spyOn(axios, "post").mockResolvedValue({ data: { access: "a", refresh: token } });
        vi.spyOn(api, "fetchMe").mockResolvedValue({ id: "u1", email: "a@example.com", first_name: "Al", last_name: "B", has_password: true });
        vi.spyOn(api, "listApplications").mockResolvedValue([app]);
        vi.spyOn(api, "listReminders").mockResolvedValue([]);
        vi.spyOn(api, "fetchAnalytics").mockResolvedValue({ total_applications: 1, stale_count: 0 });
    });
    afterEach(() => {
        clearTokens();
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("shows the new status and a new timeline entry right after a status change", async () => {
        vi.spyOn(api, "logStatusChange").mockResolvedValue({
            ...app,
            current_status: "interview",
            status_events: [
                ...app.status_events,
                { id: "e2", status: "interview", occurred_at: "2026-11-05T10:00:00Z" },
            ],
        });
        render(<App />);
        fireEvent.click(await screen.findByRole("button", { name: /engineer/i }, { timeout: 8000 }));
        const dialog = await screen.findByRole("dialog", {}, { timeout: 8000 });
        expect(within(dialog).getByRole("button", { name: "Applied" })).toHaveAttribute("aria-pressed", "true");
        expect(within(dialog).getAllByRole("listitem")).toHaveLength(1);

        fireEvent.click(within(dialog).getByRole("button", { name: "Interview" }));
        await waitFor(
            () => expect(within(dialog).getByRole("button", { name: "Interview" })).toHaveAttribute("aria-pressed", "true"),
            { timeout: 8000 }
        );
        expect(within(dialog).getByRole("button", { name: "Applied" })).toHaveAttribute("aria-pressed", "false");
        expect(within(dialog).getAllByRole("listitem")).toHaveLength(2);
    });
});
