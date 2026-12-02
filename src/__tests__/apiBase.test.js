import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { API_BASE_URL } from "../lib/api";

const ROOT = path.resolve(__dirname, "..", "..");

describe("dev API port", () => {
    it("defaults the API base URL to the backend dev port 8001", () => {
        // VITE_API_BASE_URL is unset in the test environment, so this is the built-in default
        expect(API_BASE_URL).toBe("http://127.0.0.1:8001");
    });

    it("no source, example env or README still points at port 8000", () => {
        const targets = [".env.example", "README.md", "vite.config.ts", "DEPLOYMENT.md"];
        const walk = (d) =>
            fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
                const p = path.join(d, e.name);
                if (e.isDirectory()) return e.name === "__tests__" ? [] : walk(p);
                return /\.(jsx?|css|html)$/.test(e.name) ? [p] : [];
            });
        const files = [...targets.map((t) => path.join(ROOT, t)), ...walk(path.join(ROOT, "src"))];
        for (const f of files) {
            if (!fs.existsSync(f)) continue;
            const text = fs.readFileSync(f, "utf8");
            expect(text, f).not.toMatch(/(?:localhost|127\.0\.0\.1):8000\b/);
        }
    });
});
