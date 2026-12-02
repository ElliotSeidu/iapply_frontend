import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { LandingPage } from "../components/LandingPage";
import { STATUS_LABELS } from "../types/api";

const renderLanding = (props = {}) => render(<LandingPage onOpenAuth={vi.fn()} onOpenLegal={vi.fn()} {...props} />);

describe("landing page", () => {
    it("has exactly one h1 and no skipped heading levels", () => {
        const { container } = renderLanding();
        expect(container.querySelectorAll("h1")).toHaveLength(1);
        const levels = [...container.querySelectorAll("h1,h2,h3,h4")].map((h) => Number(h.tagName[1]));
        levels.reduce((prev, cur) => {
            expect(cur - prev).toBeLessThanOrEqual(1);
            return cur;
        }, 1);
    });

    it("renders the sections in order with working in-page anchors", () => {
        const { container } = renderLanding();
        const ids = ["problem-h", "how-h", "features-h", "who-h", "privacy-h", "faq-h", "cta-h"];
        const positions = ids.map((id) => {
            const el = container.querySelector(`#${id}`);
            expect(el, id).toBeInTheDocument();
            return el;
        });
        positions.reduce((prev, cur) => {
            expect(prev.compareDocumentPosition(cur) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
            return cur;
        });

        const nav = screen.getByRole("navigation", { name: /on this page/i });
        for (const [label, id] of [
            ["How it works", "how-it-works"],
            ["Features", "features"],
            ["Privacy", "privacy"],
            ["FAQ", "faq"],
        ]) {
            expect(within(nav).getByRole("link", { name: label })).toHaveAttribute("href", `#${id}`);
            expect(container.querySelector(`section#${id}`), id).toBeInTheDocument();
        }
    });

    it("hero keeps the original headline and has a primary and a secondary call to action", () => {
        const onOpenAuth = vi.fn();
        renderLanding({ onOpenAuth });
        const h1 = screen.getByRole("heading", { level: 1 });
        expect(h1).toHaveTextContent("Stay organized.");
        expect(h1).toHaveTextContent("Land opportunities faster.");
        fireEvent.click(screen.getAllByRole("button", { name: /get started, it's free/i })[0]);
        expect(onOpenAuth).toHaveBeenCalled();
        expect(screen.getByRole("link", { name: "See how it works" })).toHaveAttribute("href", "#how-it-works");
    });

    it("has 4 numbered steps and 8-10 FAQ items", () => {
        const { container } = renderLanding();
        expect(container.querySelectorAll("#how-it-works ol > li")).toHaveLength(4);
        const faqs = container.querySelectorAll("#faq details");
        expect(faqs.length).toBeGreaterThanOrEqual(8);
        expect(faqs.length).toBeLessThanOrEqual(10);
    });

    it("lists the real statuses and answers the export question truthfully", () => {
        renderLanding();
        for (const label of Object.values(STATUS_LABELS)) {
            expect(screen.getAllByText(new RegExp(label)).length).toBeGreaterThan(0);
        }
        const exportItem = screen.getByText("Can I export my data?").closest("details");
        expect(exportItem).toHaveTextContent(/not yet/i);
    });

    it("labels every illustration as example data and makes no invented claims", () => {
        const { container } = renderLanding();
        expect(screen.getAllByText(/example data/i).length).toBeGreaterThan(3);
        const text = container.textContent;
        for (const banned of [/GDPR/i, /Microsoft/, /Amazon/, /Hubtel/, /app store/i, /google play/i, /testimonial/i, /\d+% response/i, /bank-level/i, /certified/i, /\$\d/]) {
            expect(text).not.toMatch(banned);
        }
        // images: none, so nothing can shift layout
        expect(container.querySelectorAll("img")).toHaveLength(0);
    });

    it("opens the privacy policy from the privacy section", () => {
        const onOpenLegal = vi.fn();
        renderLanding({ onOpenLegal });
        fireEvent.click(screen.getByRole("button", { name: "Read it" }));
        expect(onOpenLegal).toHaveBeenCalledWith("privacy");
    });
});
