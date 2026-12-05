import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// jsdom does not compute the cascade, so guard the stylesheet itself: an open
// sheet must reset the offset used for its closed (off-screen) state.
const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8").replace(/\s+/g, " ");

describe("open dialogs sit fully on screen", () => {
    it.each([
        ["bottom sheet", "dialog.sheet[open]:not(.sheet-drawer) { translate: 0 0; }", "dialog.sheet:not(.sheet-drawer) {"],
        ["drawer", "dialog.sheet.sheet-drawer[open] { translate: 0 0; }", "dialog.sheet.sheet-drawer {"],
    ])("%s resets its offset after the closed-state rule", (_name, openRule, closedRule) => {
        expect(css).toContain(openRule);
        expect(css.indexOf(openRule)).toBeGreaterThan(css.indexOf(closedRule));
    });
});
