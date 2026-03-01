const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const viewports = [
  { name: "mobile-320x568", width: 320, height: 568 },
  { name: "mobile-360x640", width: 360, height: 640 },
  { name: "mobile-375x667", width: 375, height: 667 },
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "mobile-414x896", width: 414, height: 896 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "tablet-820x1180", width: 820, height: 1180 },
  { name: "laptop-1024x768", width: 1024, height: 768 },
  { name: "laptop-1280x800", width: 1280, height: 800 },
  { name: "laptop-1366x768", width: 1366, height: 768 },
  { name: "desktop-1440x900", width: 1440, height: 900 },
  { name: "desktop-1920x1080", width: 1920, height: 1080 },
  { name: "ultrawide-2560x1440", width: 2560, height: 1440 }
];

(async () => {
  const outDir = path.resolve("responsive-audit");
  const browser = await chromium.launch({ headless: true });
  const report = [];

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    try {
      await page.goto("http://127.0.0.1:3005", { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForTimeout(2500);

      const analysis = await page.evaluate(() => {
        const vw = window.innerWidth;
        const horizontalOverflow = document.documentElement.scrollWidth - vw;

        const candidates = [];
        const elements = Array.from(document.querySelectorAll("body *"));
        for (const el of elements) {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const style = window.getComputedStyle(el);
          if (style.visibility === "hidden" || style.display === "none") continue;

          const leftOverflow = Math.max(0, -rect.left);
          const rightOverflow = Math.max(0, rect.right - vw);
          if (leftOverflow > 2 || rightOverflow > 2) {
            candidates.push({
              tag: el.tagName.toLowerCase(),
              className: (el.className || "").toString().slice(0, 120),
              leftOverflow: Number(leftOverflow.toFixed(2)),
              rightOverflow: Number(rightOverflow.toFixed(2)),
              rectWidth: Number(rect.width.toFixed(2))
            });
          }
        }

        candidates.sort((a, b) => (b.leftOverflow + b.rightOverflow) - (a.leftOverflow + a.rightOverflow));
        return {
          horizontalOverflow: Number(horizontalOverflow.toFixed(2)),
          offenders: candidates.slice(0, 8),
          totalOffenders: candidates.length
        };
      });

      await page.screenshot({ path: path.join(outDir, `${vp.name}.png`), fullPage: true });

      report.push({
        viewport: vp,
        pass: analysis.horizontalOverflow <= 2,
        horizontalOverflow: analysis.horizontalOverflow,
        totalOffenders: analysis.totalOffenders,
        offenders: analysis.offenders,
        error: null
      });
    } catch (err) {
      report.push({
        viewport: vp,
        pass: false,
        horizontalOverflow: null,
        totalOffenders: null,
        offenders: [],
        error: err.message
      });
    }

    await context.close();
  }

  await browser.close();

  const summary = {
    testedAt: new Date().toISOString(),
    url: "http://127.0.0.1:3005",
    totalViewports: report.length,
    passed: report.filter(r => r.pass).length,
    failed: report.filter(r => !r.pass).length,
    results: report
  };

  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(summary, null, 2), "utf8");

  const lines = [];
  lines.push(`# Landing Page Responsive Audit`);
  lines.push("");
  lines.push(`- Tested at: ${summary.testedAt}`);
  lines.push(`- URL: ${summary.url}`);
  lines.push(`- Viewports: ${summary.totalViewports}`);
  lines.push(`- Passed: ${summary.passed}`);
  lines.push(`- Failed: ${summary.failed}`);
  lines.push("");

  for (const r of report) {
    lines.push(`## ${r.viewport.name} (${r.viewport.width}x${r.viewport.height})`);
    lines.push(`- Status: ${r.pass ? "PASS" : "FAIL"}`);
    if (r.error) {
      lines.push(`- Error: ${r.error}`);
      lines.push("");
      continue;
    }
    lines.push(`- Horizontal overflow: ${r.horizontalOverflow}px`);
    lines.push(`- Overflowing elements detected: ${r.totalOffenders}`);
    if (r.offenders.length) {
      lines.push(`- Top offenders:`);
      for (const o of r.offenders.slice(0, 5)) {
        lines.push(`  - <${o.tag}> .${o.className || "(no-class)"} | left ${o.leftOverflow}px | right ${o.rightOverflow}px | width ${o.rectWidth}px`);
      }
    }
    lines.push("");
  }

  fs.writeFileSync(path.join(outDir, "report.md"), lines.join("\n"), "utf8");
  console.log(JSON.stringify({ passed: summary.passed, failed: summary.failed }, null, 2));
})();
