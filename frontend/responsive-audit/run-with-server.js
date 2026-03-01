const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");
const { chromium } = require("playwright");

const PORT = 3005;
const URL = `http://127.0.0.1:${PORT}`;
const outDir = path.resolve("responsive-audit");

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

function waitForServer(url, timeoutMs = 120000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode >= 200) return resolve();
        retry();
      });
      req.on("error", retry);
      req.setTimeout(2000, () => {
        req.destroy();
        retry();
      });
    };
    const retry = () => {
      if (Date.now() - start > timeoutMs) return reject(new Error("Server startup timeout"));
      setTimeout(check, 1000);
    };
    check();
  });
}

async function runAudit() {
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const report = [];

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    try {
      await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(2000);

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
          totalOffenders: candidates.length,
          offenders: candidates.slice(0, 8)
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
    url: URL,
    totalViewports: report.length,
    passed: report.filter((r) => r.pass).length,
    failed: report.filter((r) => !r.pass).length,
    results: report
  };

  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(summary, null, 2), "utf8");

  const md = [];
  md.push("# Landing Page Responsive Audit");
  md.push("");
  md.push(`- Tested at: ${summary.testedAt}`);
  md.push(`- URL: ${summary.url}`);
  md.push(`- Viewports: ${summary.totalViewports}`);
  md.push(`- Passed: ${summary.passed}`);
  md.push(`- Failed: ${summary.failed}`);
  md.push("");

  for (const r of report) {
    md.push(`## ${r.viewport.name} (${r.viewport.width}x${r.viewport.height})`);
    md.push(`- Status: ${r.pass ? "PASS" : "FAIL"}`);
    if (r.error) {
      md.push(`- Error: ${r.error}`);
    } else {
      md.push(`- Horizontal overflow: ${r.horizontalOverflow}px`);
      md.push(`- Overflowing elements detected: ${r.totalOffenders}`);
      if (r.offenders.length) {
        md.push("- Top offenders:");
        for (const o of r.offenders.slice(0, 5)) {
          md.push(`  - <${o.tag}> .${o.className || "(no-class)"} | left ${o.leftOverflow}px | right ${o.rightOverflow}px | width ${o.rectWidth}px`);
        }
      }
    }
    md.push("");
  }

  fs.writeFileSync(path.join(outDir, "report.md"), md.join("\n"), "utf8");
  return summary;
}

(async () => {
  const server = spawn("npm", ["run", "start", "--", "--hostname", "127.0.0.1", "--port", String(PORT)], {
    cwd: process.cwd(),
    shell: true,
    stdio: ["ignore", "pipe", "pipe"]
  });

  let serverLogs = "";
  server.stdout.on("data", (d) => (serverLogs += d.toString()));
  server.stderr.on("data", (d) => (serverLogs += d.toString()));

  try {
    await waitForServer(URL);
    const summary = await runAudit();
    console.log(JSON.stringify({ passed: summary.passed, failed: summary.failed }, null, 2));
  } catch (err) {
    console.error("Audit failed:", err.message);
    console.error(serverLogs.slice(-3000));
    process.exitCode = 1;
  } finally {
    if (!server.killed) {
      server.kill("SIGTERM");
      setTimeout(() => {
        if (!server.killed) server.kill("SIGKILL");
      }, 2000);
    }
  }
})();
