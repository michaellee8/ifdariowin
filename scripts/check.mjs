// Run against a served build: pnpm check [URL] [ending …]
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import worker from "../src/worker.js";

const [url = "http://127.0.0.1:5173/", ...selected] = process.argv.slice(2);
const base = new URL(url);
const out = await mkdtemp(join(tmpdir(), "ifdariowin-check-"));
console.log("Screenshots", out);
const args = ["--enable-unsafe-swiftshader"];
if (process.env.CHECK_HOST_IP)
  args.push(
    "--host-resolver-rules=MAP " +
      base.hostname +
      " " +
      process.env.CHECK_HOST_IP,
  );
const browser = await chromium.launch({ args });
const phone = process.env.PHONE === "1";
const page = await browser.newPage({
  viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
  hasTouch: phone,
  reducedMotion: process.env.MOTION ? "no-preference" : "reduce",
});
page.setDefaultTimeout(45000);
const problems = [];
page.on("crash", () => problems.push("The browser tab crashed"));
page.on("pageerror", (error) => problems.push(error.message));
page.on("console", (msg) => {
  if (msg.type() === "error") problems.push(msg.text());
});
page.on("response", (response) => {
  if (response.status() >= 400) problems.push(response.url());
});
page.on("request", (request) => {
  if (
    request.url().startsWith("http") &&
    new URL(request.url()).origin !== base.origin
  )
    problems.push("Unexpected request " + request.url());
});

let frame = 0;
async function auditVisuals(label) {
  const issues = await page.evaluate(() => {
    const problems = [];
    for (const selector of [
      "body",
      ".play",
      ".sb-content",
      ".sheet[open]",
      ".finale",
    ]) {
      const el = document.querySelector(selector);
      if (el?.clientWidth && el.scrollWidth > el.clientWidth + 2)
        problems.push(selector + " overflow");
    }
    for (const el of document.querySelectorAll(
      ".hud button, .stations button, .outcome button",
    )) {
      if (document.querySelector("dialog[open]")) continue;
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.top < 0 || b.bottom > innerHeight) continue;
      const top = document.elementFromPoint(
        b.left + b.width / 2,
        b.top + b.height / 2,
      );
      if (!el.contains(top))
        problems.push("Blocked " + el.outerHTML.slice(0, 90));
    }
    return problems;
  });
  await page.screenshot({
    path: join(out, String(++frame).padStart(3, "0") + "-" + label + ".jpg"),
    quality: 82,
  });
  assert.deepEqual(issues, [], label);
  assert.deepEqual(problems, []);
}

async function input(x, y) {
  if (phone) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}
async function click(selector) {
  const el = page.locator(selector);
  await el.waitFor({ state: "visible" });
  await el.scrollIntoViewIfNeeded();
  const point = await el.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    const target = document.elementFromPoint(x, y);
    if (node.matches(":disabled") || !node.contains(target))
      throw Error(
        "Not clickable " +
          node.outerHTML.slice(0, 100) +
          " top " +
          target?.outerHTML.slice(0, 80),
      );
    return { x, y };
  });
  await input(point.x, point.y);
}
async function pick(id) {
  await page.waitForFunction((key) => {
    const point = window.apartment?.targets()[key];
    if (!point) return false;
    return (
      window.apartment.pick(point.x, point.y) === key &&
      document.elementFromPoint(point.x, point.y) instanceof HTMLCanvasElement
    );
  }, id);
  const { x, y } = await page.evaluate(
    (key) => window.apartment.targets()[key],
    id,
  );
  await input(x, y);
  await page.locator('.play[data-view="' + id + '"]').waitFor();
}

const view = (id) => click('[data-view-id="' + id + '"]');
const bookmark = (name) => click('[data-bookmark="' + name + '"]');
const act = (name) => click('[data-action="' + name + '"]');
const cash = () => page.locator('[data-meter="cash"]').innerText();
const score = () => page.locator('[data-meter="safety"]').innerText();
const food = async () => {
  await bookmark("nourish.anthropic.com");
  await act("claim");
};
async function visit(name) {
  await click("[data-directory]");
  await click('[data-site="' + name + '"]');
}
async function nextDay(day) {
  await click("#sleep");
  await auditVisuals("day" + day + "-bills");
  await click("#confirm-night");
  if (day < 7) {
    await click("#wake");
    await page.locator('.play[data-day="' + (day + 1) + '"]').waitFor();
  }
}

async function packet(choices) {
  for (const choice of choices) {
    assert.ok(await page.locator("#submit-packet").isDisabled());
    await click('[data-choice="' + choice + '"]');
  }
  await click("#submit-packet");
  await page.locator("[data-status=pending]").first().waitFor();
}

async function aligned() {
  if (!phone) {
    await page.keyboard.press("Escape");
    await click("#unpause");
    for (const spot of ["window", "food", "door", "burner"]) {
      await pick(spot);
      if (spot === "window") {
        await click('[data-toggle="blinds"]');
        await auditVisuals("shut");
        await page.keyboard.press("b");
      }
      if (spot === "food")
        await click(".station-food .actions button:last-child");
      if (spot === "door") {
        await click("#peek");
        await page.locator(".peephole img").evaluate((img) => img.decode());
      }
      await auditVisuals(spot);
      await page.keyboard.press("Escape");
    }
  }
  const keys = [
    "0110",
    "1201",
    "2012",
    "0212",
    "1021",
    "2012",
    "0120",
    "1021",
    "2012",
  ];
  for (let day = 1; day <= 7; day++) {
    if (day === 1) await pick("desk");
    else await view("desk");
    await auditVisuals("work-" + day);
    await packet(keys.shift());
    if (day <= 2) {
      await click("#next-packet");
      await packet(keys.shift());
    }
    await click("#review-queue");
    await page
      .locator("[data-status=pending]")
      .first()
      .waitFor({ state: "detached" });
    if (day === 1) {
      assert.equal(await cash(), "$127");
      assert.equal(await page.locator("[data-status=expired]").count(), 1);
      assert.equal(await page.locator("[data-status=paid]").count(), 1);
      await auditVisuals("retained");
      await click(".ca-receipt:first-child summary");
      assert.equal(
        await page.locator(".ca-receipt:first-child .ca-record").count(),
        4,
      );
      await bookmark("x.com");
      await act("praise");
      await page.reload();
      await click("#resume");
      await page.locator(".hud").waitFor();
      assert.equal(await cash(), "$127");
      await view("desk");
    }
    await bookmark("bills.gov");
    await act("grant");
    assert.ok(await page.locator("[data-action=grant]").isDisabled());
    await food();
    await nextDay(day);
  }
}

async function banned() {
  await view("desk");
  await bookmark("bills.gov");
  await page.locator(".sb-patron img").evaluate((img) => img.decode());
  await auditVisuals("lord-dario");
  await bookmark("claudealign.anthropic.com");
  await packet("0112");
  await bookmark("x.com");
  await act("blame");
  assert.match(await score(), /^33/);
  await bookmark("nourish.anthropic.com");
  assert.match(await page.locator(".sb-content").innerText(), /We have food/);
  await auditVisuals("denied");
  await view("food");
  await auditVisuals("locked-fridge");
  await view("desk");
  await bookmark("x.com");
  await act("sympathize");
}

async function raid() {
  await view("desk");
  await click("[data-shield]");
  await click(".sb-lock button");
  assert.match(await page.locator(".sb-lock").innerText(), /14,820/);
  await auditVisuals("shield");
  await click('[aria-label="Close panel"]');
  await click("[data-directory]");
  const hosts = await page
    .locator("[data-site]")
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.site));
  assert.equal(hosts.length, 15);
  await click('[aria-label="Close panel"]');
  for (const host of hosts) {
    await visit(host);
    assert.ok((await page.locator(".sb-content").innerText()).length > 40);
    await auditVisuals(host.split("/")[0]);
    if (host === "huggingface.co") {
      await act("persona");
      assert.match(await page.locator(".sb-content").innerText(), /failed/i);
      await bookmark("x.com");
      await act("praise");
      await visit(host);
      assert.match(await page.locator(".sb-content").innerText(), /451/);
      await auditVisuals("persona");
    } else if (host === "alibaba.com") {
      await act("gpu");
      assert.equal(
        await page.locator('[data-meter="heat"]').innerText(),
        "15%",
      );
    }
  }
  const address = 'input[aria-label="SafeBrowser address"]';
  await click(address);
  await page.keyboard.press("Control+a");
  await page.keyboard.type("aliabba.com");
  await page.keyboard.press("Enter");
  assert.match(
    await page.locator('.sb-ali [role="status"]').innerText(),
    /Quote forwarded/,
  );
  await click(address);
  await page.keyboard.press("Control+a");
  await page.keyboard.type("nobody.invalid");
  await page.keyboard.press("Enter");
  assert.match(await page.locator(".sb-content").innerText(), /451/);
  await click('[aria-label="Back"]');
  await visit("modelscope.cn");
  await click('[data-model="deepseek-ai"]');
}

async function tuscany() {
  for (let day = 1; day <= 7; day++) {
    if (day === 4) {
      await view("door");
      await click("#inform");
    }
    await view("desk");
    if (day === 1) await packet("0110");
    await bookmark("x.com");
    if (day === 1) {
      await act("report");
      assert.equal(await cash(), "$67");
      assert.equal(await page.locator('[data-action="report"]').count(), 0);
      await auditVisuals("neighbor");
    }
    if (day <= 3) await act("praise");
    await food();
    await nextDay(day);
  }
}

async function blackout() {
  for (let day = 1; day <= 7; day++) {
    if (day === 4) {
      await view("door");
      await auditVisuals("parcel");
      await click("#collect");
      await click("#open-lid");
      await auditVisuals("laptop");
      await click("#download");
      for (let i = 0; i < 6; i++) {
        await page
          .locator(".transfer.warning, #sell, .finale")
          .first()
          .waitFor();
        if (await page.locator("#sell").isVisible()) break;
        assert.equal(
          await page.locator(".finale").count(),
          0,
          "Unexpected raid",
        );
        await click(i === 1 ? '[data-toggle="lid"]' : '[data-toggle="blinds"]');
        await page.locator(".transfer.active").waitFor();
        if (i === 0) await auditVisuals("sweep");
        await page.locator(".transfer.idle").waitFor();
        await click(i === 1 ? '[data-toggle="lid"]' : '[data-toggle="blinds"]');
      }
      await page.locator("#sell").waitFor();
      await click('[data-toggle="blinds"]');
      await page.locator(".transfer.active").waitFor();
      assert.equal(
        await page.locator('[data-meter="heat"]').innerText(),
        "48%",
      );
      await auditVisuals("completed");
    }
    if (day === 5) {
      await view("burner");
      await click("#open-lid");
      await click("#leak");
      await auditVisuals("leaked");
      await view("window");
      await auditVisuals("protest");
    }
    await view("desk");
    if (day <= 3) {
      if (day === 1) await packet("0110");
      await bookmark("x.com");
      await act("praise");
      if (day === 1) {
        await bookmark("bills.gov");
        await act("grant");
      }
      if (day === 3) await act("protest");
    }
    await food();
    await nextDay(day);
  }
}

async function missedMeals() {
  await nextDay(1);
  await click("#sleep");
  await click("#confirm-night");
  await page.locator(".outcome").waitFor();
  assert.match(await page.locator(".outcome").innerText(), /without food/);
}

async function unpaidPower() {
  for (let day = 1; day <= 4; day++) {
    await view("desk");
    await food();
    if (day !== 4) await nextDay(day);
  }
  await click("#sleep");
  assert.match(await page.locator(".sheet").innerText(), /second night below/);
  await auditVisuals("disconnect");
  await click("#confirm-night");
  await page.locator(".outcome").waitFor();
  assert.match(
    await page.locator(".outcome").innerText(),
    /behind on utilities/,
  );
}

async function exposed(download = true) {
  for (let day = 1; day <= 3; day++) {
    await view("desk");
    if (day === 1) await packet("0110");
    await food();
    await nextDay(day);
  }
  await view("door");
  await click("#collect");
  await click("#open-lid");
  if (download) await click("#download");
  else await view("room");
  await page
    .locator(download ? ".transfer.warning" : ".scan-notice.warning")
    .waitFor();
  // Watch the first caption while the warning screenshot is being encoded.
  await Promise.all([
    page
      .locator('[data-ending="raid"] .movie p', { hasText: "FBI dispatched" })
      .waitFor({ state: "attached", timeout: 9000 }),
    auditVisuals(download ? "transfer-warning" : "idle-warning"),
  ]);
  await auditVisuals("spotted");
  await page.locator(".outcome").waitFor();
  assert.match(
    await page.locator(".outcome").innerText(),
    /Drone photographed/,
  );
}

async function congress() {
  let calls = 0;
  const endpoint = new URL("/congress-location.json", base).href;
  const input = page.locator(".rep-finder input");
  const link = page.locator(".rep-finder a.sw-btn");
  const estimate = { country: "US", regionCode: "MA", postalCode: "02139" };
  for (const [name, cf] of [
    ["manual", null],
    ["incoming", estimate],
    ["estimate", estimate],
    ["foreign", { country: "CA", postalCode: "12345" }],
    ["unavailable", {}],
  ]) {
    const incoming = name === "incoming" || name === "manual";
    await page.clock.setFixedTime(
      new Date(incoming ? "2027-01-03T16:59:59Z" : "2027-01-03T17:00:00Z"),
    );
    await page.route(endpoint, async (route) => {
      calls++;
      const response = await worker.fetch({ url: endpoint, method: "GET", cf });
      assert.match(response.headers.get("cache-control"), /no-store/);
      await route.fulfill({ json: await response.json() });
    });
    const before = calls;
    await click(".start-menu button:last-of-type");
    await click(".info-tabs button:last-child");
    assert.match(await page.locator("textarea").inputValue(), /120th Congress/);
    if (name === "manual") await auditVisuals("congress");
    assert.equal(calls, before);
    await click(
      name === "manual"
        ? ".rep-finder .text-link"
        : ".rep-finder button.primary",
    );
    await input.waitFor();
    assert.equal(calls, before + (cf ? 1 : 0));
    assert.equal(await input.inputValue(), cf === estimate ? "02139" : "");
    if (incoming) {
      assert.equal(
        await page.locator(".rep-finder a[href*='ziplook.house.gov']").count(),
        0,
      );
      assert.match(
        await page.locator(".outside a").first().getAttribute("href"),
        /UOLM-120.pdf$/,
      );
      if (cf) {
        await page.getByText("This ZIP spans", { exact: false }).waitFor();
        const results = await page.locator(".incoming-members").innerText();
        for (const member of ["MA-5", "MA-7", "Elizabeth Warren", "Ed Markey"])
          assert.ok(results.includes(member));
      }
    }
    if (name === "estimate") {
      assert.ok(
        (await page.locator(".outside").innerText()).includes("MA senators"),
      );
      assert.match(await link.getAttribute("href"), /ZIP=02139$/);
    }
    await auditVisuals(name);
    await click(".rep-finder input");
    await page.keyboard.press("Control+a");
    await page.keyboard.type("9411");
    assert.equal(await link.count(), 0);
    await page.keyboard.type("0");
    if (incoming) {
      await page.getByText("Scott Wiener", { exact: false }).waitFor();
      await auditVisuals("new-district");
    } else {
      assert.equal(
        await link.getAttribute("href"),
        "https://ziplook.house.gov/htbin/findrep_house?ZIP=94110",
      );
      assert.equal(
        await page.locator(".outside a:nth-child(2)").getAttribute("href"),
        "https://www.senate.gov/senators/senators-contact.htm",
      );
    }
    await click(".sheet-header button");
    await page.unroute(endpoint);
  }
  await page.clock.setFixedTime(new Date());
}

const paths = { raid, banned, tuscany, blackout, aligned };
const failures = {
  missedMeals,
  unpaidPower,
  exposed,
  idleLaptop: () => exposed(false),
};
try {
  await page.goto(base.href);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page
      .locator('.start-menu a[href*="github.com"]')
      .getAttribute("href"),
    "https://github.com/michaellee8/ifdariowin",
  );
  await auditVisuals("title");
  for (const path of selected.length
    ? selected
    : ["congress", ...Object.keys(paths)]) {
    if (path === "congress") {
      await congress();
      console.log("Passed congress");
      continue;
    }
    console.log("Playing", path);
    await click("#new");
    await click(
      "[data-career=" +
        (path === "banned"
          ? "attorney"
          : path === "tuscany"
            ? "scientist"
            : "engineer") +
        "]",
    );
    await page.locator(".hud").waitFor();
    await page.waitForFunction(() => !!window.apartment);
    await auditVisuals(path + "-start");
    await (paths[path] ?? failures[path])();
    const expected = failures[path]
      ? path === "exposed" || path === "idleLaptop"
        ? "raid"
        : "banned"
      : path;
    await page.locator('[data-ending="' + expected + '"]').waitFor();
    await auditVisuals(path + "-scene");
    await page.locator("#receipts").waitFor();
    if (path === "banned") {
      assert.match(
        await page.locator(".outcome").innerText(),
        /forfeited · \$85/,
      );
      await click("#appeal");
    }
    if (path === "tuscany") await click("#expire");
    await auditVisuals(path + "-end");
    await click("#receipts");
    assert.ok((await page.locator(".sources a").count()) >= 5);
    await click(".info-tabs button:last-child");
    assert.ok((await page.locator("textarea").inputValue()).length > 200);
    await click(".sheet-header button");
    await click("#play-again");
    console.log("Passed", path);
  }
  assert.deepEqual(problems, []);
} catch (error) {
  if (!page.isClosed())
    await page.screenshot({ path: join(out, "error.jpg") }).catch(() => {});
  console.error(problems);
  throw error;
} finally {
  await browser.close();
}
