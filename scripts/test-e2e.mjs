import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const SITE_DIR = path.resolve("_site");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".xml": "application/xml; charset=utf-8",
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url, "http://127.0.0.1");
    let pathname = decodeURIComponent(reqUrl.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";

    let filePath = path.join(SITE_DIR, pathname);
    if (!filePath.startsWith(SITE_DIR)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      const withIndex = path.join(filePath, "index.html");
      if (fs.existsSync(withIndex)) {
        filePath = withIndex;
      } else {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function attachErrorCollectors(page) {
  const errors = [];
  const failedRequests = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on("response", (res) => {
    if (res.url().startsWith("http://127.0.0.1") && res.status() >= 400) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });
  return { errors, failedRequests };
}

async function runDesktopTests(browser, baseUrl) {
  console.log("Running Desktop tests (1440x900 & 1080x800)...");
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const { errors, failedRequests } = attachErrorCollectors(page);

  // 1. Home page checks
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  const subjectIcons = await page.locator(".subject-card-icon svg").count();
  assert.ok(
    subjectIcons > 10,
    `Expected subject icons on home page, got ${subjectIcons}`,
  );

  const homeOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  assert.equal(
    homeOverflow,
    false,
    "Home page should not overflow horizontally on desktop",
  );

  // 2. Desktop header navigation links & inline search dropdown
  await assert.doesNotReject(() =>
    page.locator(".header-nav-link").first().waitFor({ state: "visible" }),
  );
  const headerSearch = page.locator(".header-search-input");
  await headerSearch.fill("spark");
  await page
    .locator(".header-search-dropdown.open .header-search-item")
    .first()
    .waitFor({ state: "visible" });
  const dropdownCount = await page
    .locator(".header-search-dropdown .header-search-item")
    .count();
  assert.ok(dropdownCount > 0, "Header search dropdown should show results");

  // Press Enter in header search -> navigates to /search/?q=spark
  await headerSearch.press("Enter");
  await page.waitForURL(/\/search\/\?q=spark/);
  await page
    .locator("#search-results .search-result")
    .first()
    .waitFor({ state: "visible" });

  // 3. Highlighting safety check for "mark" (previously corrupted <mark> tags)
  const searchInput = page.locator("#search-input");
  await searchInput.fill("mark data");
  await page.waitForTimeout(200);
  const brokenMarkCount = await page.evaluate(() => {
    const html = document.getElementById("search-results")?.innerHTML || "";
    return html.includes("<<mark>") || html.includes("&lt;mark");
  });
  assert.equal(
    brokenMarkCount,
    false,
    "Search highlighting must not corrupt HTML tags",
  );

  // 4. Note page with KaTeX + Mermaid + Theme toggle
  await page.goto(`${baseUrl}/notes/how-qkv-weights-are-trained/`, {
    waitUntil: "networkidle",
  });
  await page
    .locator(".mermaid svg")
    .first()
    .waitFor({ state: "visible", timeout: 10000 });
  await page.locator(".katex").first().waitFor({ state: "visible" });

  // Verify KaTeX CSS is loaded (katex-mathml should be visually clipped/1px height)
  const katexCssApplied = await page.evaluate(() => {
    const mathml = document.querySelector(".katex-mathml");
    if (!mathml) return false;
    return mathml.getBoundingClientRect().width <= 2;
  });
  assert.equal(
    katexCssApplied,
    true,
    "KaTeX CSS must be loaded so .katex-mathml is visually hidden",
  );

  // Verify Mermaid re-renders on theme toggle
  const mermaidSvgBefore = await page
    .locator(".mermaid svg")
    .first()
    .innerHTML();
  await page.locator(".theme-toggle").click();
  await page.waitForTimeout(400);
  const currentTheme = await page.evaluate(() =>
    document.documentElement.getAttribute("data-theme"),
  );
  assert.equal(currentTheme, "light", "Theme should toggle to light");
  const mermaidSvgAfter = await page
    .locator(".mermaid svg")
    .first()
    .innerHTML();
  assert.notEqual(
    mermaidSvgBefore,
    mermaidSvgAfter,
    "Mermaid SVG should re-render when theme changes",
  );

  // Reload and verify theme persistence without flash
  await page.reload({ waitUntil: "domcontentloaded" });
  const persistedTheme = await page.evaluate(() =>
    document.documentElement.getAttribute("data-theme"),
  );
  assert.equal(persistedTheme, "light", "Light theme should persist on reload");
  await page.locator(".theme-toggle").click(); // back to dark

  // 5. Sticky TOC & 3-column grid layout on Desktop (1440x900) and Tablet-Desktop boundary (1080x800)
  await page.goto(`${baseUrl}/notes/pyspark-join-strategies/`, {
    waitUntil: "networkidle",
  });
  const prismTokenCount = await page
    .locator(".code-block-wrapper .token")
    .count();
  assert.ok(
    prismTokenCount > 0,
    "Code blocks should have Prism syntax highlighting tokens",
  );

  // Verify prev/next arrow direction & placement
  const navCheck = await page.evaluate(() => {
    const prev = document.querySelector(".nav-link.prev");
    const next = document.querySelector(".nav-link.next");
    const prevSvg = prev?.querySelector("svg")?.getBoundingClientRect();
    const prevText = prev?.querySelector(".nav-text")?.getBoundingClientRect();
    const nextSvg = next?.querySelector("svg")?.getBoundingClientRect();
    const nextText = next?.querySelector(".nav-text")?.getBoundingClientRect();
    return {
      prevOk: Boolean(prevSvg && prevText && prevSvg.left < prevText.left),
      nextOk: Boolean(
        nextSvg && nextText && nextText.right <= nextSvg.left + 2,
      ),
    };
  });
  assert.equal(
    navCheck.prevOk,
    true,
    "Previous button arrow should be to the left of text",
  );
  assert.equal(
    navCheck.nextOk,
    true,
    "Next button arrow should be to the right of text",
  );

  // Scroll down and verify sticky TOC stays visible
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(150);
  const tocStickyTop = await page.evaluate(
    () =>
      document.querySelector(".toc-sidebar")?.getBoundingClientRect().top ?? -1,
  );
  assert.ok(
    tocStickyTop > 40 && tocStickyTop < 140,
    `Expected sticky TOC near top, got ${tocStickyTop}`,
  );

  // Verify '/' shortcut opens search modal immediately and does not insert '/'
  await page.keyboard.press("/");
  await page.locator(".search-modal.open").waitFor({ state: "visible" });
  const modalFocused = await page.evaluate(() =>
    document.activeElement?.classList.contains("search-modal-input"),
  );
  assert.equal(
    modalFocused,
    true,
    "Search modal input should be focused after pressing /",
  );
  const modalVal = await page.locator(".search-modal-input").inputValue();
  assert.equal(modalVal, "", "Search modal input should not contain '/'");
  await page.keyboard.press("Escape");

  // Check 1080x800 layout for no overlap / no overflow
  await page.setViewportSize({ width: 1080, height: 800 });
  await page.evaluate(() => window.scrollTo(0, 0));
  const overlap1080 = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth;
    const toc = document.querySelector(".toc-sidebar")?.getBoundingClientRect();
    const content = document
      .querySelector(".note-content")
      ?.getBoundingClientRect();
    const meta = document
      .querySelector(".meta-sidebar")
      ?.getBoundingClientRect();
    const nav = document.querySelector(".nav-links")?.getBoundingClientRect();
    return {
      overflow,
      tocContentOverlap: Boolean(
        toc && content && toc.right > content.left + 1,
      ),
      contentMetaOverlap: Boolean(
        content && meta && content.right > meta.left + 1,
      ),
      tocNavOverlap: Boolean(toc && nav && toc.bottom > nav.top + 1),
    };
  });
  assert.deepEqual(overlap1080, {
    overflow: false,
    tocContentOverlap: false,
    contentMetaOverlap: false,
    tocNavOverlap: false,
  });

  // Check Data Engineering Home wikilinks resolve cleanly
  await page.goto(`${baseUrl}/notes/data-engineering-home/`, {
    waitUntil: "networkidle",
  });
  const homeWikilinks = await page.locator("a.wikilink").count();
  assert.ok(
    homeWikilinks >= 10,
    `Expected resolved wikilinks on Data Engineering Home, got ${homeWikilinks}`,
  );

  assert.deepEqual(
    errors,
    [],
    `Desktop console/page errors: ${errors.join("; ")}`,
  );
  assert.deepEqual(
    failedRequests,
    [],
    `Desktop failed requests: ${failedRequests.join("; ")}`,
  );
  await context.close();
  console.log("Desktop tests passed!");
}

async function dispatchTouchSwipe(
  page,
  { targetSelector, startX, startY, endX, endY, durationMs, touchesCount = 1 },
) {
  await page.evaluate(
    async ({
      targetSelector,
      startX,
      startY,
      endX,
      endY,
      durationMs,
      touchesCount,
    }) => {
      const target = document.querySelector(targetSelector) || document.body;
      const makeTouch = (id, x, y) =>
        new Touch({
          identifier: id,
          target,
          clientX: x,
          clientY: y,
          screenX: x,
          screenY: y,
          pageX: x,
          pageY: y,
        });

      const startTouches = [makeTouch(1, startX, startY)];
      if (touchesCount > 1)
        startTouches.push(makeTouch(2, startX + 30, startY + 30));

      target.dispatchEvent(
        new TouchEvent("touchstart", {
          bubbles: true,
          cancelable: true,
          touches: startTouches,
          targetTouches: startTouches,
          changedTouches: startTouches,
        }),
      );

      await new Promise((r) => setTimeout(r, durationMs));

      const endTouch = makeTouch(1, endX, endY);
      target.dispatchEvent(
        new TouchEvent("touchend", {
          bubbles: true,
          cancelable: true,
          touches:
            touchesCount > 1 ? [makeTouch(2, startX + 30, startY + 30)] : [],
          targetTouches: [],
          changedTouches: [endTouch],
        }),
      );
      if (touchesCount > 1) {
        target.dispatchEvent(
          new TouchEvent("touchend", {
            bubbles: true,
            cancelable: true,
            touches: [],
            targetTouches: [],
            changedTouches: [makeTouch(2, startX + 30, startY + 30)],
          }),
        );
      }
    },
    { targetSelector, startX, startY, endX, endY, durationMs, touchesCount },
  );
}

async function runMobileTests(browser, baseUrl) {
  console.log("Running Mobile tests (375x812, touch enabled)...");
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const { errors, failedRequests } = attachErrorCollectors(page);

  const pagesToCheckOverflow = [
    "/",
    "/subjects/",
    "/tags/",
    "/search/",
    "/subjects/05-apache-spark-and-pyspark/",
    "/notes/pyspark-join-strategies/",
    "/notes/pyspark-reading-complex-json/",
    "/notes/how-qkv-weights-are-trained/",
    "/notes/master-index/",
    "/notes/data-engineering-home/",
  ];

  for (const route of pagesToCheckOverflow) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
    if (route.includes("how-qkv") || route.includes("master-index")) {
      await page
        .locator(".mermaid svg")
        .first()
        .waitFor({ state: "visible", timeout: 10000 });
    }
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.ok(
      overflow.scrollWidth <= overflow.innerWidth,
      `Mobile horizontal overflow on ${route}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`,
    );
  }

  // Test mobile note UI details
  await page.goto(`${baseUrl}/notes/pyspark-join-strategies/`, {
    waitUntil: "networkidle",
  });
  const metaSidebarVisible = await page.locator(".meta-sidebar").isVisible();
  assert.equal(
    metaSidebarVisible,
    false,
    "Duplicate .meta-sidebar should be hidden on mobile",
  );

  const mobileNavVisible = await page.locator("#mobile-nav").isVisible();
  assert.equal(
    mobileNavVisible,
    true,
    "Mobile bottom nav should be visible on mobile",
  );

  const copyBtnOpacity = await page.evaluate(() => {
    const btn = document.querySelector(".code-copy-btn");
    return btn ? parseFloat(getComputedStyle(btn).opacity) : 0;
  });
  assert.ok(
    copyBtnOpacity > 0.5,
    `Copy button should be visible on mobile, got opacity ${copyBtnOpacity}`,
  );

  // Mobile TOC bottom sheet open & close
  await page.locator("[data-toc-trigger]").click();
  await page.locator(".mobile-toc-sheet.open").waitFor({ state: "visible" });
  await page.locator(".mobile-toc-close").click();
  await page.waitForTimeout(250);
  const tocClosed = await page.evaluate(
    () =>
      !document.querySelector(".mobile-toc-sheet")?.classList.contains("open"),
  );
  assert.equal(tocClosed, true, "Mobile TOC sheet should close");

  // Mobile swipe navigation guard tests!
  const startUrl = page.url();

  // A. Horizontal swipe inside a code block must NOT navigate
  await dispatchTouchSwipe(page, {
    targetSelector: ".code-block-wrapper pre",
    startX: 300,
    startY: 300,
    endX: 80,
    endY: 305,
    durationMs: 120,
  });
  await page.waitForTimeout(250);
  assert.equal(
    page.url(),
    startUrl,
    "Swiping inside code block must NOT trigger page navigation",
  );

  // B. Horizontal swipe inside a table must NOT navigate
  await page.goto(`${baseUrl}/notes/pyspark-architecture/`, {
    waitUntil: "networkidle",
  });
  const archUrl = page.url();
  await dispatchTouchSwipe(page, {
    targetSelector: ".prose table",
    startX: 300,
    startY: 300,
    endX: 80,
    endY: 305,
    durationMs: 120,
  });
  await page.waitForTimeout(250);
  assert.equal(
    page.url(),
    archUrl,
    "Swiping inside table must NOT trigger page navigation",
  );

  // C. Multi-touch pinch gesture must NOT navigate
  await dispatchTouchSwipe(page, {
    targetSelector: ".prose p",
    startX: 300,
    startY: 250,
    endX: 80,
    endY: 255,
    durationMs: 120,
    touchesCount: 2,
  });
  await page.waitForTimeout(250);
  assert.equal(
    page.url(),
    archUrl,
    "Multi-touch pinch gesture must NOT trigger page navigation",
  );

  // D. Slow drag (> 500ms) must NOT navigate
  await dispatchTouchSwipe(page, {
    targetSelector: ".prose p",
    startX: 300,
    startY: 250,
    endX: 80,
    endY: 255,
    durationMs: 550,
  });
  await page.waitForTimeout(250);
  assert.equal(
    page.url(),
    archUrl,
    "Slow drag must NOT trigger page navigation",
  );

  // E. Diagonal scroll (diffY > 50) must NOT navigate
  await dispatchTouchSwipe(page, {
    targetSelector: ".prose p",
    startX: 300,
    startY: 250,
    endX: 120,
    endY: 330,
    durationMs: 120,
  });
  await page.waitForTimeout(250);
  assert.equal(
    page.url(),
    archUrl,
    "Diagonal scroll must NOT trigger page navigation",
  );

  // F. Simulated zoomed-in state (visualViewport.scale = 1.8) must NOT navigate
  await page.evaluate(() => {
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: { scale: 1.8, width: 208, height: 450 },
    });
  });
  await dispatchTouchSwipe(page, {
    targetSelector: ".prose p",
    startX: 320,
    startY: 250,
    endX: 80,
    endY: 255,
    durationMs: 120,
  });
  await page.waitForTimeout(250);
  assert.equal(
    page.url(),
    archUrl,
    "Swiping while zoomed in must NOT trigger page navigation",
  );

  // Restore scale to 1.0 and verify deliberate fast horizontal swipe DOES navigate
  await page.evaluate(() => {
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: { scale: 1, width: 375, height: 812 },
    });
  });
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle" }),
    dispatchTouchSwipe(page, {
      targetSelector: ".prose p",
      startX: 320,
      startY: 250,
      endX: 80,
      endY: 255,
      durationMs: 120,
    }),
  ]);
  assert.notEqual(
    page.url(),
    archUrl,
    "Deliberate fast horizontal swipe when unzoomed should navigate to next note",
  );

  assert.deepEqual(
    errors,
    [],
    `Mobile console/page errors: ${errors.join("; ")}`,
  );
  assert.deepEqual(
    failedRequests,
    [],
    `Mobile failed requests: ${failedRequests.join("; ")}`,
  );
  await context.close();
  console.log("Mobile tests passed!");
}

async function main() {
  const { server, baseUrl } = await startStaticServer();
  const browser = await chromium.launch();
  try {
    await runDesktopTests(browser, baseUrl);
    await runMobileTests(browser, baseUrl);
    console.log("All E2E desktop & mobile tests passed!");
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error("E2E test failed:", err);
  process.exit(1);
});
