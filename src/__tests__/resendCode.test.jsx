import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthModal } from "../components/AuthModal";
import { AuthProvider } from "../context/AuthContext";
import * as api from "../lib/api";

describe("verification step", () => {
    afterEach(() => {
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("offers one-time-code autofill and can mail a new code with the entered details", async () => {
        const user = userEvent.setup();
        const register = vi.spyOn(api, "registerRequest").mockResolvedValue({ message: "sent" });

        render(
            <AuthProvider>
                <AuthModal isOpen onClose={vi.fn()} />
            </AuthProvider>
        );
        await user.click(screen.getByRole("button", { name: "Create Account" }));
        await user.type(screen.getByLabelText(/first name/i), "Ada");
        await user.type(screen.getByLabelText(/last name/i), "Lovelace");
        await user.type(screen.getByLabelText(/email address/i), "ada@example.com");
        await user.type(screen.getAllByLabelText(/^password/i)[0], "Str0ng-Pass-9876!");
        await user.type(screen.getByLabelText(/confirm password/i), "Str0ng-Pass-9876!");
        await user.click(screen.getByRole("button", { name: /create iapply account/i }));

        const code = await screen.findByLabelText(/verification code/i);
        expect(code).toHaveAttribute("autocomplete", "one-time-code");
        expect(code).toHaveAttribute("inputmode", "numeric");
        expect(register).toHaveBeenCalledTimes(1);

        await user.click(screen.getByRole("button", { name: /send a new code/i }));
        await waitFor(() => expect(register).toHaveBeenCalledTimes(2));
        expect(register.mock.calls[1][0]).toMatchObject({ email: "ada@example.com" });
        expect(await screen.findByRole("button", { name: /new code sent/i })).toBeDisabled();
    });

    it("shows an alert if the new code could not be sent", async () => {
        const user = userEvent.setup();
        const register = vi.spyOn(api, "registerRequest").mockResolvedValueOnce({}).mockRejectedValueOnce(new Error("429"));
        render(
            <AuthProvider>
                <AuthModal isOpen onClose={vi.fn()} />
            </AuthProvider>
        );
        await user.click(screen.getByRole("button", { name: "Create Account" }));
        await user.type(screen.getByLabelText(/first name/i), "Ada");
        await user.type(screen.getByLabelText(/last name/i), "Lovelace");
        await user.type(screen.getByLabelText(/email address/i), "ada@example.com");
        await user.type(screen.getAllByLabelText(/^password/i)[0], "Str0ng-Pass-9876!");
        await user.type(screen.getByLabelText(/confirm password/i), "Str0ng-Pass-9876!");
        await user.click(screen.getByRole("button", { name: /create iapply account/i }));
        await screen.findByLabelText(/verification code/i);
        await user.click(screen.getByRole("button", { name: /send a new code/i }));
        expect(await screen.findByRole("alert")).toBeInTheDocument();
        expect(register).toHaveBeenCalledTimes(2);
    });
});
