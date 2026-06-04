import { Router, type Request, type Response } from "express";
import { appendFileSync, mkdirSync } from "fs";
import { resolve } from "path";

const router = Router();

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/newsletter", (req: Request, res: Response) => {
  const { email, name } = req.body as { email?: string; name?: string };

  if (typeof email !== "string" || !isValidEmail(email) || email.length > 200) {
    res.status(400).json({ error: "Érvénytelen e-mail cím." });
    return;
  }

  const dataDir = resolve(process.cwd(), "data");
  mkdirSync(dataDir, { recursive: true });

  const entry = JSON.stringify({
    email: email.trim(),
    name: typeof name === "string" ? name.trim().slice(0, 100) : undefined,
    subscribedAt: new Date().toISOString(),
  });

  try {
    appendFileSync(resolve(dataDir, "newsletter.jsonl"), entry + "\n", "utf-8");
  } catch (err) {
    req.log.error({ err }, "Failed to save newsletter subscription");
  }

  req.log.info({ email }, "Newsletter subscription");
  res.json({ ok: true, message: "Sikeresen feliratkozott!" });
});

export default router;
