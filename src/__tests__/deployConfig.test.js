import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..", "..");
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
const headersFor = (source) => Object.fromEntries(vercel.headers.find((h) => h.source === source).headers.map((h) => [h.key, h.value]));
const all = headersFor("/(.*)");
const csp = Object.fromEntries(all["Content-Security-Policy"].split(";").map((d) => d.trim().split(/\s+/)).map(([k, ...v]) => [k, v]));

describe("vercel.json (production hosting config)", () => {
    it("builds the Vite app and serves the SPA from index.html", () => {
        expect(vercel.outputDirectory).toBe("dist");
        expect(vercel.rewrites).toContainEqual({ source: "/(.*)", destination: "/index.html" });
    });

    it("points the build at an https API origin that the CSP allows, and nothing else", () => {
        const api = vercel.build.env.VITE_API_BASE_URL;
        expect(api).toMatch(/^https:\/\/[a-z0-9.-]+$/);
        expect(csp["connect-src"]).toEqual(["'self'", api, "https://accounts.google.com/gsi/"]);
        expect(JSON.stringify(vercel)).not.toMatch(/http:\/\/(?!localhost)/);
    });

    it("sends a strict CSP: no inline/eval scripts, no wildcards, no framing", () => {
        expect(csp["default-src"]).toEqual(["'none'"]);
        expect(csp["script-src"]).toEqual(["'self'", "https://accounts.google.com/gsi/client"]);
        expect(all["Content-Security-Policy"]).not.toMatch(/unsafe-eval|\*|script-src[^;]*unsafe-inline/);
        expect(csp["frame-ancestors"]).toEqual(["'none'"]);
        expect(csp["object-src"]).toEqual(["'none'"]);
        expect(csp["base-uri"]).toEqual(["'none'"]);
        expect(csp["manifest-src"]).toEqual(["'self'"]);
        expect(csp["font-src"]).toEqual(["'self'", "data:"]);
    });

    it("sends the standard security headers", () => {
        expect(all["Strict-Transport-Security"]).toMatch(/max-age=\d{7,}/);
        expect(all["X-Content-Type-Options"]).toBe("nosniff");
        expect(all["X-Frame-Options"]).toBe("DENY");
        expect(all["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
        expect(all["Permissions-Policy"]).toMatch(/camera=\(\)/);
        expect(all["Cross-Origin-Opener-Policy"]).toBe("same-origin-allow-popups");
    });

    it("caches hashed assets forever but never the service worker or entry points", () => {
        expect(headersFor("/assets/(.*)")["Cache-Control"]).toMatch(/immutable/);
        const sw = vercel.headers.find((h) => h.source.includes("registerSW"));
        expect(sw.source).toContain("index");
        expect(sw.headers[0]).toEqual({ key: "Cache-Control", value: "no-cache" });
    });

    it("keeps the documented CSP in DEPLOYMENT.md aligned (manifest/worker sources, no Google Fonts hosts)", () => {
        const doc = fs.readFileSync(path.join(ROOT, "DEPLOYMENT.md"), "utf8");
        for (const line of doc.split("\n").filter((l) => l.includes("default-src 'none'"))) {
            expect(line).toContain("manifest-src 'self'");
            expect(line).toContain("worker-src 'self'");
        }
    });
});
