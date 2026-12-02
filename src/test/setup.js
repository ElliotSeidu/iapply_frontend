import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

afterEach(() => {
    cleanup();
});

if (typeof window !== "undefined" && !window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: (query) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
        }),
    });
}

// jsdom has no <dialog> modal API; emulate the parts the app relies on.
if (typeof HTMLDialogElement !== "undefined") {
    const proto = HTMLDialogElement.prototype;
    if (!proto.showModal) {
        proto.showModal = function showModal() {
            this.setAttribute("open", "");
        };
    }
    if (!proto.close) {
        proto.close = function close(value) {
            if (value !== undefined) this.returnValue = value;
            this.removeAttribute("open");
            this.dispatchEvent(new Event("close"));
        };
    }
}
