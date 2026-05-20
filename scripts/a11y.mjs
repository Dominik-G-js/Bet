import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.A11Y_BASE_URL ?? "http://localhost:3000";

const routes = [
  { name: "dashboard", path: "/" },
  { name: "leaderboard", path: "/leaderboard" },
  { name: "profile", path: "/profile" }
];

const viewports = [
  { name: "desktop", width: 1680, height: 1050 },
  { name: "mobile", width: 390, height: 844 }
];

const browser = await chromium.launch();
const context = await browser.newContext();
await context.addInitScript(() => {
  try {
    window.localStorage.setItem("rift-picks-onboarding-dismissed", "true");
  } catch {}
});
const page = await context.newPage();

// Resolve a real match detail URL from the sitemap.
try {
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const match = sitemap.match(/\/matches\/[a-z0-9]+/i);
  if (match) routes.push({ name: "match-detail", path: match[0] });
} catch {}

let totalViolations = 0;
const summary = [];

for (const route of routes) {
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(BASE + route.path, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(500);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    totalViolations += serious.length;
    summary.push(`${route.name} (${vp.name}): ${serious.length} serious/critical, ${results.violations.length} total`);

    for (const v of serious) {
      console.log(`\n[${v.impact}] ${route.name}/${vp.name} — ${v.id}: ${v.help}`);
      console.log(`  ${v.helpUrl}`);
      for (const node of v.nodes.slice(0, 3)) {
        console.log(`  → ${node.target.join(" ")}`);
      }
    }
  }
}

await browser.close();

console.log("\n=== a11y summary ===");
for (const line of summary) console.log(line);
console.log(`\nTotal serious/critical violations: ${totalViolations}`);
process.exit(totalViolations > 0 ? 1 : 0);
