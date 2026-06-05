import { Router, type Request, type Response } from "express";
import { newsletterStorage } from "../lib/storage.js";

const router = Router();

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/newsletter", async (req: Request, res: Response) => {
  const { email, name } = req.body as { email?: string; name?: string };

  if (typeof email !== "string" || !isValidEmail(email) || email.length > 200) {
    res.status(400).json({ error: "Érvénytelen e-mail cím." });
    return;
  }

  try {
    await newsletterStorage.insertIfNew(email.trim(), typeof name === "string" ? name.trim().slice(0, 100) : undefined);
  } catch (err) {
    req.log.error({ err }, "Failed to save newsletter subscription");
  }

  req.log.info({ email }, "Newsletter subscription");
  res.json({ ok: true, message: "Sikeresen feliratkozott!" });
});

export default router;
