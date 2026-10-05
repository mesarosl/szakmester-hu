import assert from "node:assert/strict";
import { test } from "node:test";

// Run against the dev preview. API interception is confined to this test browser;
// the app's authentication and server-side authorization are never bypassed in code.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
test("recipe file picker: create, preserve, replace and retry without duplicates", async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage();
    let recipes = [];
    let creates = 0, updates = 0, uploads = 0, failUpload = false;
    await page.route("**/palacsinta-api/admin/**", async route => {
      const request = route.request();
      const path = new URL(request.url()).pathname.replace("/palacsinta-api/admin", "");
      const respond = (body, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
      if (path === "/me") return respond({ authenticated: true, role: "admin", permissions: ["all"] });
      if (path === "/stats") return respond({ recipes: recipes.length });
      if (path === "/recipes" && request.method() === "GET") return respond(recipes);
      if (path === "/recipes" && request.method() === "POST") {
        creates++;
        const recipe = { ...request.postDataJSON(), id: creates };
        recipes.push(recipe);
        return respond(recipe, 201);
      }
      if (/^\/recipes\/\d+$/.test(path) && request.method() === "PUT") {
        updates++;
        assert.equal(request.postDataJSON().image, undefined, "metadata must not overwrite an uploaded image");
        const id = Number(path.split("/").pop());
        const recipe = recipes.find(r => r.id === id);
        Object.assign(recipe, request.postDataJSON());
        return respond(recipe);
      }
      if (/^\/upload\/recipe\/\d+$/.test(path)) {
        uploads++;
        assert.match(request.headers()["content-type"], /multipart\/form-data; boundary=/);
        assert.match(request.postDataBuffer().toString(), /name="image"; filename="recipe.png"/);
        if (failUpload) return respond({ error: "Test upload failure" }, 500);
        const recipe = recipes.find(r => r.id === Number(path.split("/").pop()));
        recipe.image = `/palacsinta-api/uploads/recipes/${recipe.id}-${uploads}.png`;
        return respond({ url: recipe.image });
      }
      return respond([]);
    });
    await page.goto(process.env.ADMIN_TEST_URL || "http://127.0.0.1:80/palacsinta-admin/");
    await page.getByRole("tab", { name: "Receptek", exact: true }).click();
    const file = { name: "recipe.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII=", "base64") };
    async function fillNew(title) {
      await page.getByRole("button", { name: "Új Recept", exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog.locator('[name="title"]').fill(title);
      await dialog.getByRole("combobox").nth(0).click();
      await page.getByRole("option", { name: "Klasszikus Palacsinta", exact: true }).click();
      await dialog.getByRole("combobox").nth(1).click();
      await page.getByRole("option", { name: "Könnyű", exact: true }).click();
      await dialog.locator('[name="time"]').fill("30 perc");
      await dialog.locator('[name="servings"]').fill("4");
      await dialog.locator('[name="description"]').fill("Test recipe description");
      await dialog.locator("#recipe-image").setInputFiles(file);
      assert.match(await dialog.locator('img[alt="Receptkép előnézete"]').getAttribute("src"), /^blob:/);
    }
    async function saveAndClose() {
      await page.getByRole("button", { name: "Mentés", exact: true }).click();
      await page.getByRole("dialog").waitFor({ state: "hidden" });
    }
    await fillNew("Test pancake");
    await saveAndClose();
    assert.equal(creates, 1);
    assert.equal(uploads, 1);
    const original = recipes[0].image;
    async function editFirst() {
      await page.getByRole("row").filter({ hasText: "Test pancake" }).getByRole("button").first().click();
    }
    await editFirst();
    assert.equal(await page.locator('img[alt="Receptkép előnézete"]').getAttribute("src"), original);
    await saveAndClose();
    assert.equal(uploads, 1);
    assert.equal(recipes[0].image, original);
    await editFirst();
    await page.locator("#recipe-image").setInputFiles(file);
    await saveAndClose();
    assert.equal(uploads, 2);
    assert.notEqual(recipes[0].image, original);
    failUpload = true;
    await fillNew("Retry pancake");
    await page.getByRole("button", { name: "Mentés", exact: true }).click();
    await page.getByText("A mentés nem fejeződött be", { exact: true }).waitFor();
    assert.equal(creates, 2);
    assert.equal(await page.getByRole("dialog").count(), 1);
    const updatesBeforeRetry = updates;
    failUpload = false;
    await saveAndClose();
    assert.equal(creates, 2, "retry must not create another recipe");
    assert.equal(updates, updatesBeforeRetry + 1);
    assert.equal(recipes.length, 2);
    assert.ok(recipes[1].image);
    await page.reload();
    await page.getByRole("tab", { name: "Receptek", exact: true }).click();
    await editFirst();
    assert.equal(await page.locator('img[alt="Receptkép előnézete"]').getAttribute("src"), recipes[0].image);
  } finally {
    await browser.close();
  }
});