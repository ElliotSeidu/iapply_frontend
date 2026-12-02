import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import App from "../App";
import * as api from "../lib/api";
import { clearTokens, getRefreshToken, setRefreshToken } from "../lib/tokenStore";

const jwt = () => {
    const h = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, user_id: "u1" }));
    return `${h}.${p}.sig`;
};
const axiosError = (status) =>
    Object.assign(new Error(status ? `HTTP ${status}` : "Network Error"), {
        isAxiosError: true,
        code: status ? "ERR_BAD_REQUEST" : "ERR_NETWORK",
        response: status ? { status, data: {} } : undefined,
    });

describe("session survives network trouble, ends on rejection", () => {
    let token;
    beforeEach(() => {
        clearTokens();
        sessionStorage.clear();
        window.history.pushState({}, "", "/dashboard");
        window.scrollTo = vi.fn();
        token = jwt();
        setRefreshToken(token);
        vi.spyOn(api, "listApplications").mockResolvedValue([]);
        vi.spyOn(api, "listReminders").mockResolvedValue([]);
        vi.spyOn(api, "fetchAnalytics").mockResolvedValue({ total_applications: 0, stale_count: 0 });
        vi.spyOn(api, "fetchMe").mockResolvedValue({ id: "u1", email: "a@example.com", first_name: "A", last_name: "B", has_password: true });
    });
    afterEach(() => {
        clearTokens();
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("keeps the refresh token and retries once when the server is unreachable (offline / cold start)", async () => {
        const post = vi.spyOn(axios, "post").mockRejectedValue(axiosError(undefined));
        render(<App />);
        await screen.findByRole("heading", { level: 1, name: /stay organized/i }, { timeout: 8000 });
        expect(post).toHaveBeenCalledTimes(2);
        expect(getRefreshToken()).toBe(token); // still signed in on the next load
    });

    it("recovers on the second attempt if the first one hits a sleeping host", async () => {
        const post = vi.spyOn(axios, "post").mockRejectedValueOnce(axiosError(undefined)).mockResolvedValueOnce({ data: { access: "a", refresh: token } });
        render(<App />);
        await screen.findByRole("heading", { level: 1, name: /welcome back, a/i }, { timeout: 8000 });
        expect(post).toHaveBeenCalledTimes(2);
    });

    it("signs out and clears the token when the server rejects the refresh token", async () => {
        const post = vi.spyOn(axios, "post").mockRejectedValue(axiosError(401));
        render(<App />);
        await screen.findByRole("heading", { level: 1, name: /stay organized/i }, { timeout: 8000 });
        await waitFor(() => expect(getRefreshToken()).toBeNull());
        expect(post).toHaveBeenCalledTimes(1);
    });

    it("treats only 400/401/403 as a rejected refresh token", () => {
        expect(api.isRefreshRejected(axiosError(401))).toBe(true);
        expect(api.isRefreshRejected(axiosError(400))).toBe(true);
        expect(api.isRefreshRejected(axiosError(403))).toBe(true);
        expect(api.isRefreshRejected(axiosError(500))).toBe(false);
        expect(api.isRefreshRejected(axiosError(503))).toBe(false);
        expect(api.isRefreshRejected(axiosError(undefined))).toBe(false);
    });
});
