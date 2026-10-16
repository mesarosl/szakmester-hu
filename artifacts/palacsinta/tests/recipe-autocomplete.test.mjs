// Run with: node artifacts/palacsinta/tests/recipe-autocomplete.test.mjs
// Requires the palacsinta preview and Chromium; no additional npm packages.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const profile = await mkdtemp(join(tmpdir(), "recipe-autocomplete-"));
const port = 19223;
const browser = spawn(process.env.CHROMIUM_BIN || "chromium", [
  "--headless", "--no-sandbox", "--disable-dev-shm-usage",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });
browser.on("error", (error) => console.error("Chromium launch failed:", error.message));
let socket;
let sequence = 0;
const pending = new Map();
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(check, label) {
  for (let attempt = 0; attempt < 600; attempt++) {
    if (await check()) return;
    await delay(100);
  }
  throw new Error(`Timed out: ${label}`);
}

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const response = await send("Runtime.evaluate", { expression, returnByValue: true });
  assert.ok(!response.exceptionDetails, JSON.stringify(response.exceptionDetails));
  return response.result.value;
}

const base = process.env.PALACSINTA_TEST_URL || "http://127.0.0.1/palacsinta";
async function visit() {
  await send("Page.navigate", { url: `${base}/receptek` });
  try {
    await waitFor(() => evaluate('!!document.querySelector("[role=combobox]")'), "recipe page");
  } catch (error) {
    throw new Error(`${error.message}: ${await evaluate('location.href + " " + document.body.innerText.slice(0, 500)')}`);
  }
}
async function fill(value) {
  await evaluate(`(() => {
    const input = document.querySelector("[role=combobox]");
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new Event("input", { bubbles: true }));
  })()`);
  await delay(100);
}
async function key(value) {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: value });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: value });
  await delay(100);
}
const optionCount = () => evaluate('document.querySelectorAll("[role=option]").length');
const selectedTitle = () => evaluate('document.querySelector("[aria-selected=true]")?.textContent.trim()');

try {
  let target;
  await waitFor(async () => {
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json())
        .find((entry) => entry.type === "page" && entry.url === "about:blank");
      return !!target;
    } catch { return false; }
  }, "Chromium startup");
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
  socket.addEventListener("message", ({ data }) => {
    const response = JSON.parse(data);
    if (!pending.has(response.id)) return;
    const request = pending.get(response.id);
    pending.delete(response.id);
    if (response.error) request.reject(new Error(response.error.message));
    else request.resolve(response.result);
  });
  await visit();
  await fill("   ");
  assert.equal(await optionCount(), 0, "Whitespace must not show suggestions");
  await fill("PALACSINTA");
  assert.equal(await optionCount(), 5, "Suggestions are case-insensitive and capped at five");
  await key("ArrowDown");
  assert.equal(await selectedTitle(), "Klasszikus édes palacsinta");
  await key("ArrowUp");
  assert.equal(await selectedTitle(), "Almás-fahéjas palacsinta", "Up wraps to last suggestion");
  await key("Escape");
  assert.equal(await optionCount(), 0);
  assert.equal(await evaluate('document.querySelector("[role=combobox]").value'), "PALACSINTA");
  await key("ArrowDown");
  await key("ArrowDown");
  await key("Enter");
  await waitFor(() => evaluate('location.pathname.endsWith("/receptek/hortobagy-palacsinta")'), "keyboard navigation");
  await visit();
  await fill(" gUnDeL ");
  assert.equal(await optionCount(), 1);
  const point = await evaluate(`(() => {
    const rect = document.querySelector("[role=option]").getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  })()`);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", button: "left", clickCount: 1, ...point });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", button: "left", clickCount: 1, ...point });
  await waitFor(() => evaluate('location.pathname.endsWith("/receptek/gundel-palacsinta")'), "click navigation");
  await visit();
  await fill("palacsinta");
  await evaluate('document.querySelector("[role=combobox]").blur()');
  await delay(100);
  assert.equal(await optionCount(), 0, "Leaving input dismisses suggestions");
  await fill("nonexistent-recipe");
  assert.equal(await optionCount(), 0);
  await fill("tej");
  assert.equal(await optionCount(), 0, "Only recipe titles are suggested");
  assert.ok(await evaluate('document.querySelector("[role=status]").textContent.trim() !== "0 találat"'), "Ingredient filtering still works");
  await fill("");
  assert.equal(await optionCount(), 0);
  await evaluate('Array.from(document.querySelectorAll("button")).find(b => b.textContent.trim() === "Sós Palacsinta").click()');
  await fill("palacsinta");
  assert.equal(await optionCount(), 2, "Suggestions respect category filter");
  console.log("PASS: limit, title matching, category filter, click/keyboard navigation, Escape, blur, empty/no matches, ingredient filtering");
} finally {
  socket?.close();
  browser.kill("SIGKILL");
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
