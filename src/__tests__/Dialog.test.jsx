import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Dialog } from "../components/ui/Dialog";

function Harness({ onClose = () => {} }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                Open
            </button>
            <Dialog
                open={open}
                onClose={() => {
                    setOpen(false);
                    onClose();
                }}
                labelledBy="t"
            >
                <h1 id="t">Hello dialog</h1>
                <button type="button" onClick={() => setOpen(false)}>
                    Done
                </button>
            </Dialog>
        </>
    );
}

describe("Dialog (native dialog element)", () => {
    it("renders nothing until opened, then opens as a modal with an accessible name", async () => {
        const showModal = vi.spyOn(HTMLDialogElement.prototype, "showModal");
        render(<Harness />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        fireEvent.click(screen.getByText("Open"));
        const dialog = await screen.findByRole("dialog", { name: "Hello dialog" });
        expect(showModal).toHaveBeenCalledTimes(1);
        expect(dialog).toHaveAttribute("open");
        // native semantics: no hand-written role / aria-modal
        expect(dialog).not.toHaveAttribute("role");
        expect(dialog).not.toHaveAttribute("aria-modal");
    });

    it("calls onClose when the browser closes the dialog (Escape or back gesture) and unmounts after the exit", async () => {
        const onClose = vi.fn();
        render(<Harness onClose={onClose} />);
        fireEvent.click(screen.getByText("Open"));
        const dialog = await screen.findByRole("dialog");
        dialog.close(); // what Escape does natively
        expect(onClose).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(screen.queryByText("Hello dialog")).not.toBeInTheDocument());
    });

    it("closes from inside via a normal button", async () => {
        render(<Harness />);
        fireEvent.click(screen.getByText("Open"));
        await screen.findByRole("dialog");
        fireEvent.click(screen.getByText("Done"));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("can block Escape for mandatory dialogs", async () => {
        render(
            <Dialog open onClose={() => {}} labelledBy="x" dismissible={false}>
                <h1 id="x">Required</h1>
            </Dialog>
        );
        const dialog = await screen.findByRole("dialog");
        const evt = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(evt);
        expect(evt.defaultPrevented).toBe(true);
    });
});
