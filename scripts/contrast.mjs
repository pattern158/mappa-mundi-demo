// WCAG 2.x contrast check for src/themes.css. Usage: node scripts/contrast.mjs [--md]
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../src/themes.css", import.meta.url), "utf8");
const themes = {};
for (const m of css.matchAll(/(?::root, )?\[data-theme="(\w+)"\]\s*\{([^}]*)\}/g))
  themes[m[1]] = Object.fromEntries([...m[2].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((x) => [x[1], x[2]]));
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const L = (h) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// [fg, bg, minimum, label]
const pairs = [
  ["ink", "bg", 4.5, "body text on page"], ["ink", "card", 4.5, "body text on panel"],
  ["muted", "bg", 4.5, "muted text on page"], ["muted", "card", 4.5, "muted text on panel"],
  ["accent", "bg", 4.5, "accent text on page"], ["accent", "btn-bg", 4.5, "button text"],
  ["on-accent", "accent", 4.5, "pressed button text"], ["link", "bg", 4.5, "link on page"], ["link", "card", 4.5, "link on panel"],
  ["banner-fg", "banner-bg", 4.5, "banner text"], ["ink", "metric-bg", 4.5, "metric text"],
  ["tag-ink", "tag-bg", 4.5, "tag text"], ["tag-ink", "tag-show", 4.5, "showcase tag text"], ["tag-ink", "tag-review", 4.5, "review tag text"],
  ["focus", "bg", 3, "focus ring on page"], ["focus", "card", 3, "focus ring on panel"],
  ["accent", "bg", 3, "button border on page"], ["line", "bg", 1, "panel border (decorative)"],
  ["g-rim", "bg", 3, "globe rim on page"], ["g-feat", "g-ocean", 3, "featured fill vs ocean"],
  ["g-sel", "g-ocean", 3, "selected fill vs ocean"], ["g-feat-line", "g-land", 3, "featured outline vs plain land"], ["g-feat-line", "g-ocean", 3, "featured outline vs ocean"],
  ["g-sel-line", "g-sel", 3, "selected outline vs fill"], ["g-feat", "g-land", 3, "featured fill vs plain land"],
  ["g-sel", "g-feat", 1, "selected vs featured fill (info; also hatch + thick outline)"], ["g-land", "g-ocean", 1.3, "land vs ocean (info)"],
];
let fail = 0;
for (const [t, v] of Object.entries(themes)) {
  console.log(`\n### ${t}\n| pair | ratio | min | ok |\n|---|---|---|---|`);
  let worst = [99, ""];
  for (const [f, b, min, label] of pairs) {
    const r = ratio(v[f], v[b]); const ok = r >= min; if (!ok) fail++;
    if (min >= 3 && r / min < worst[0]) worst = [r / min, `${label} ${r.toFixed(2)}`];
    console.log(`| ${label} (${v[f]} on ${v[b]}) | ${r.toFixed(2)} | ${min} | ${ok ? "pass" : "FAIL"} |`);
  }
  const lo = pairs.filter((p) => p[2] >= 3).map((p) => ratio(v[p[0]], v[p[1]])); console.log(`lowest ratio among required pairs: ${Math.min(...lo).toFixed(2)}; tightest vs its minimum: ${worst[1]}`);
}
process.exit(fail ? 1 : 0);
