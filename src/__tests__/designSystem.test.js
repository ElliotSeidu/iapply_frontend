import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(__dirname, "..");
const ROOT = path.resolve(SRC, "..");

function walk(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === "__tests__" || entry.name === "test") continue;
            walk(p, out);
        } else if (/\.(jsx?|css)$/.test(entry.name)) out.push(p);
    }
    return out;
}
const files = walk(SRC);
const read = (f) => fs.readFileSync(f, "utf8");
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, "/");

describe("flat surfaces: no glow effects", () => {
    const GLOW = [
        /\bblur-(?:\w+|\[)/, // Tailwind blur-* utilities
        /backdrop-blur/,
        /backdrop-filter/,
        /filter:\s*blur/,
        /drop-shadow/,
        /text-shadow/,
        /mix-blend/,
        /conic-gradient/,
        /radial-gradient/,
        /bg-gradient-to|bg-linear-to|bg-radial|bg-conic/,
        /\b(?:from|via|to)-\[#/,
        /glow/i,
        /pulse-?subtle|pulseSubtle/,
        /shimmer/,
    ];
    it.each(files.map((f) => [rel(f), f]))("%s has no glow CSS or classes", (_name, file) => {
        const text = read(file);
        for (const re of GLOW) expect(text, `${re} in ${_name}`).not.toMatch(re);
    });

    it("only uses neutral (uncoloured) shadow tokens", () => {
        const css = read(path.join(SRC, "index.css"));
        const shadow = css.match(/--shadow-color:[^;]+;/)[0];
        expect(shadow).toMatch(/oklch\(\s*\d+%\s+0\s/); // chroma 0 in both themes
        expect(shadow.match(/oklch\(\s*\d+%\s+0\s/g)).toHaveLength(2);
    });
});

describe("one brand purple", () => {
    const css = read(path.join(SRC, "index.css"));

    it("defines --brand exactly once, with one value per theme", () => {
        const defs = css.match(/^\s*--brand:\s*light-dark\([^;]+\);/gm) ?? [];
        expect(defs).toHaveLength(1);
        expect(defs[0].match(/oklch\(/g)).toHaveLength(2);
    });

    it("derives every other brand tint from --brand instead of new purple values", () => {
        for (const name of ["--brand-hover", "--brand-text", "--brand-container", "--on-brand-container", "--brand-fixed"]) {
            const decl = css.match(new RegExp(`${name}:[\\s\\S]*?;`))[0];
            expect(decl, name).toMatch(/var\(--brand\)|var\(--brand\),/);
            expect(decl, name).not.toMatch(/oklch\(/);
        }
    });

    it("has no other purple-hued oklch value with real chroma outside --brand", () => {
        const offenders = [];
        for (const m of css.matchAll(/^(.*)$/gm)) {
            const line = m[1];
            if (/--brand:/.test(line)) continue;
            for (const c of line.matchAll(/oklch\(\s*[\d.]+%?\s+([\d.]+)\s+([\d.]+)/g)) {
                const chroma = Number(c[1]);
                const hue = Number(c[2]);
                if (hue >= 255 && hue <= 335 && chroma > 0.02) offenders.push(line.trim());
            }
        }
        expect(offenders).toEqual([]);
    });

    it("has no hard-coded colours in components (hex / rgb / hsl / purple utility classes)", () => {
        const allowed = new Set(["src/lib/theme.js"]); // theme-color meta values, kept equal to --surface
        const bad = [];
        for (const f of files) {
            if (f.endsWith(".css") || allowed.has(rel(f))) continue;
            const t = read(f);
            if (/#[0-9a-fA-F]{3,8}\b/.test(t)) bad.push(`${rel(f)}: hex`);
            if (/\brgba?\(|\bhsla?\(/.test(t)) bad.push(`${rel(f)}: rgb/hsl`);
            if (/\b(?:purple|violet|indigo|fuchsia|blue)-\d{2,3}\b/.test(t)) bad.push(`${rel(f)}: tailwind palette class`);
        }
        expect(bad).toEqual([]);
    });
});

describe("source text integrity", () => {
    it("every source file is valid UTF-8 with no replacement characters", () => {
        const decoder = new TextDecoder("utf-8", { fatal: true });
        for (const f of files) {
            const text = decoder.decode(fs.readFileSync(f)); // throws on invalid bytes
            expect(text, rel(f)).not.toContain("�");
        }
    });
});

describe("typography", () => {
    const css = read(path.join(SRC, "index.css"));
    it("uses the self-hosted Atkinson Hyperlegible Next family for the whole UI", () => {
        expect(css).toMatch(/--font-sans:\s*"Atkinson Hyperlegible Next Variable"/);
        expect(css).toMatch(/--font-display:\s*var\(--font-sans\)/);
        const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)/g)].map((m) => m[1]);
        expect(urls.length).toBeGreaterThan(0);
        for (const u of urls) expect(u, u).toMatch(/^\.\.\/node_modules\/@fontsource-variable\/atkinson-hyperlegible-next\//);
    });
    it("has a metric-matched fallback so the font swap causes no layout shift", () => {
        expect(css).toMatch(/font-family:\s*"Atkinson Fallback"[\s\S]*?size-adjust:[\s\S]*?ascent-override:[\s\S]*?descent-override:/);
        expect(css).toMatch(/--font-sans:\s*"Atkinson Hyperlegible Next Variable",\s*"Atkinson Fallback"/);
    });
    it("loads no fonts or styles from a third-party host", () => {
        for (const f of files) expect(read(f), rel(f)).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
        expect(read(path.join(ROOT, "index.html"))).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
        expect(read(path.join(ROOT, "DEPLOYMENT.md"))).not.toMatch(/style-src[^;]*fonts\.googleapis\.com|font-src[^;]*fonts\.gstatic\.com/);
    });
});
