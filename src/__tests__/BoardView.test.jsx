import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { BoardView } from "../components/BoardView";
import { useData } from "../context/DataContext";

vi.mock("../context/DataContext", () => ({ useData: vi.fn() }));

const apps = [
    { id: "a1", company_name: "Acme", role_title: "Engineer", channel: "linkedin", current_status: "applied", is_stale: false },
    { id: "a2", company_name: "Globex", role_title: "Designer", channel: "referral", current_status: "interview", is_stale: true },
];

const renderBoard = (props = {}) =>
    render(<BoardView searchQuery="" onSelectApplication={vi.fn()} onOpenAddModal={vi.fn()} {...props} />);

describe("BoardView keyboard-accessible move control", () => {
    const changeStatus = vi.fn();
    beforeEach(() => {
        changeStatus.mockReset().mockResolvedValue({});
        useData.mockReturnValue({ applications: apps, changeStatus });
    });

    it("groups applications into labelled status columns", () => {
        renderBoard();
        const applied = screen.getByRole("region", { name: /applied/i });
        expect(within(applied).getByText("Engineer")).toBeInTheDocument();
        const interview = screen.getByRole("region", { name: /interview/i });
        expect(within(interview).getByText("Designer")).toBeInTheDocument();
        // the stale signal is text + icon, not colour alone
        expect(within(interview).getByText("Stale")).toBeInTheDocument();
    });

    it("moves a card to another status without dragging (Move menu)", async () => {
        renderBoard();
        fireEvent.click(screen.getByRole("button", { name: /move engineer at acme/i }));
        fireEvent.click(await screen.findByRole("menuitemradio", { name: "Offer" }));
        await waitFor(() => expect(changeStatus).toHaveBeenCalledWith("a1", "offer"));
        await waitFor(() =>
            expect(screen.getAllByRole("status").some((el) => /moved to Offer/.test(el.textContent))).toBe(true)
        );
    });

    it("disables the item for the card's current status", async () => {
        renderBoard();
        fireEvent.click(screen.getByRole("button", { name: /move engineer at acme/i }));
        const current = await screen.findByRole("menuitemradio", { name: "Applied" });
        expect(current).toBeDisabled();
        expect(current).toHaveAttribute("aria-checked", "true");
    });

    it("reports a failed move in an alert", async () => {
        changeStatus.mockRejectedValue(new Error("nope"));
        renderBoard();
        fireEvent.click(screen.getByRole("button", { name: /move engineer at acme/i }));
        fireEvent.click(await screen.findByRole("menuitemradio", { name: "Rejected" }));
        expect(await screen.findByRole("alert")).toBeInTheDocument();
    });

    it("opens the details when a card is activated from the keyboard", () => {
        const onSelect = vi.fn();
        renderBoard({ onSelectApplication: onSelect });
        const card = screen.getByText("Engineer").closest('[role="button"]');
        fireEvent.keyDown(card, { key: "Enter" });
        expect(onSelect).toHaveBeenCalledWith(apps[0]);
    });
});
