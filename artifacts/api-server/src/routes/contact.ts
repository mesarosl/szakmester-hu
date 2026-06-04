import { Router } from "express";
import nodemailer from "nodemailer";

const router = Router();

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/contact", async (req, res) => {
  const { name, email, subject, message } = req.body ?? {};

  if (
    typeof name !== "string" || name.trim().length < 1 || name.length > 100 ||
    typeof email !== "string" || !isValidEmail(email) ||
    typeof subject !== "string" || subject.trim().length < 1 || subject.length > 200 ||
    typeof message !== "string" || message.trim().length < 1 || message.length > 5000
  ) {
    res.status(400).json({ error: "Érvénytelen adatok. Töltsd ki az összes mezőt." });
    return;
  }

  const smtpHost = process.env["SMTP_HOST"];
  const smtpPort = Number(process.env["SMTP_PORT"] ?? "587");
  const smtpUser = process.env["SMTP_USER"];
  const smtpPass = process.env["SMTP_PASS"];
  const contactEmail = process.env["CONTACT_EMAIL"] ?? "kontakt@fagyi.com";

  if (!smtpHost || !smtpUser || !smtpPass) {
    req.log.warn("SMTP not configured — contact form submission logged only");
    req.log.info({ name, email, subject }, "Contact form submission (no SMTP)");
    res.json({ ok: true, message: "Üzenet fogadva." });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  try {
    await transporter.sendMail({
      from: `"fagyi.com kapcsolat" <${smtpUser}>`,
      to: contactEmail,
      replyTo: `"${name}" <${email}>`,
      subject: `[fagyi.com] ${subject}`,
      text: `Feladó: ${name} <${email}>\n\n${message}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#ff5fa0;padding:24px;border-radius:12px 12px 0 0">
            <h1 style="color:white;margin:0;font-size:20px">🍦 fagyi.com – Új üzenet</h1>
          </div>
          <div style="background:#fff;padding:24px;border:1px solid #eee;border-radius:0 0 12px 12px">
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px 0;color:#666;font-size:13px;width:100px">Feladó</td><td style="padding:8px 0;font-weight:bold">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#666;font-size:13px">E-mail</td><td style="padding:8px 0"><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:8px 0;color:#666;font-size:13px">Tárgy</td><td style="padding:8px 0;font-weight:bold">${subject}</td></tr>
            </table>
            <hr style="border:none;border-top:1px solid #eee;margin:16px 0"/>
            <p style="white-space:pre-wrap;color:#333;line-height:1.6">${message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
          </div>
        </div>
      `,
    });

    req.log.info({ name, email, subject }, "Contact email sent");
    res.json({ ok: true, message: "Üzenet elküldve!" });
  } catch (err) {
    req.log.error({ err }, "Failed to send contact email");
    res.status(500).json({ error: "Email küldés sikertelen. Kérjük próbáld újra." });
  }
});

export default router;
