import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SettingsView } from "../components/SettingsView";
import { useAuth } from "../context/AuthContext";
import * as api from "../lib/api";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));

const OLD = "Old-Pass-12345!";
const NEW = "New-Pass-67890!";

describe("changing the password keeps this device signed in", () => {
    const login = vi.fn();
    const logout = vi.fn();
    beforeEach(() => {
        login.mockReset().mockResolvedValue();
        logout.mockReset().mockResolvedValue();
        useAuth.mockReturnValue({
            user: { email: "a@example.com", first_name: "A", last_name: "B", has_password: true },
            setUser: vi.fn(),
            logout,
            login,
        });
    });

    const fill = async () => {
        const user = userEvent.setup();
        render(<SettingsView isDarkMode={false} onToggleDarkMode={vi.fn()} onLogout={vi.fn()} onOpenLegal={vi.fn()} />);
        await user.type(screen.getByLabelText(/current password/i), OLD);
        await user.type(screen.getByLabelText(/^new password/i), NEW);
        await user.type(screen.getByLabelText(/confirm new password/i), NEW);
        fireEvent.click(screen.getByRole("button", { name: /update password/i }));
    };

    it("signs in again with the new password because the server revokes the old refresh tokens", async () => {
        const change = vi.spyOn(api, "changePassword").mockResolvedValue();
        await fill();
        await waitFor(() => expect(login).toHaveBeenCalledWith("a@example.com", NEW));
        expect(change).toHaveBeenCalledTimes(1);
        expect(logout).not.toHaveBeenCalled();
    });

    it("tells the user to sign in again if the silent sign-in fails", async () => {
        vi.spyOn(api, "changePassword").mockResolvedValue();
        login.mockRejectedValue(new Error("nope"));
        await fill();
        expect(await screen.findByText(/could not keep you signed in/i)).toBeInTheDocument();
        expect(logout).toHaveBeenCalled();
    });

    it("does not sign in again when the change itself fails", async () => {
        vi.spyOn(api, "changePassword").mockRejectedValue(new Error("bad"));
        await fill();
        await screen.findByText(/could not change your password/i);
        expect(login).not.toHaveBeenCalled();
    });
});
