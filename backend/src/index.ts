import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

const port = Number(process.env.PORT) || 4000;

const allowedOrigins = Array.from(
  new Set(
    [
      process.env.FRONTEND_URL?.trim().replace(/\/+$/, ""),
      "http://localhost:3000",
    ].filter((origin): origin is string => Boolean(origin))
  )
);

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function createSmtpTransporter() {
  const host = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  const transportOptions: SMTPTransport.Options & { family?: 4 | 6 } = {
    host,
    port: smtpPort,
    secure: Number(process.env.SMTP_PORT) === 465,
    family: 4,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user,
      pass,
    },
  };

  return nodemailer.createTransport(transportOptions);
}

const app = new Elysia()
  .use(
    cors({
      origin: allowedOrigins,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    })
  )
  .get("/health", () => ({ status: "ok" }))
  .post(
    "/api/book-viewing",
    async ({ body, set }) => {
      const transporter = createSmtpTransporter();
      const recipient =
        process.env.RECIPIENT_EMAIL || process.env.SMTP_USER || "";

      if (!transporter || !recipient) {
        set.status = 500;
        return {
          success: false,
          message:
            "Email service is not configured yet. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and RECIPIENT_EMAIL in backend/.env.",
        };
      }

      const safeName = escapeHtml(body.name.trim());
      const safeEmail = escapeHtml(body.email.trim());
      const safePhone = escapeHtml(body.phone.trim());
      const safeDate = escapeHtml(body.preferredDate.trim());
      const safeUnit = escapeHtml(
        body.unitInfo?.trim() || "General Residences Private Tour"
      );
      const safeMessage = escapeHtml(
        body.message?.trim() || "No additional notes provided."
      );

      const senderAddress = `"Aurelia Residences Concierge" <${process.env.SMTP_USER}>`;

      try {
        await transporter.sendMail({
          from: senderAddress,
          to: recipient,
          replyTo: body.email.trim(),
          subject: `New Private Viewing Request — ${body.unitInfo?.trim() || "Aurelia Residences"}`,
          html: `
            <div style="background:#0B0F17;color:#F8FAFC;font-family:Arial,sans-serif;padding:32px;border-radius:12px;border:1px solid #D4AF37;">
              <p style="color:#D4AF37;font-size:11px;letter-spacing:3px;text-transform:uppercase;margin:0 0 8px;">Aurelia Residences &bull; Private Sales Inquiry</p>
              <h2 style="margin:0 0 20px;font-weight:400;color:#F8FAFC;">New Viewing Request</h2>
              <table style="width:100%;border-collapse:collapse;font-size:14px;">
                <tr><td style="padding:8px 0;color:#94A3B8;width:150px;">Visitor Name</td><td style="padding:8px 0;color:#F8FAFC;font-weight:600;">${safeName}</td></tr>
                <tr><td style="padding:8px 0;color:#94A3B8;">Email</td><td style="padding:8px 0;color:#F8FAFC;">${safeEmail}</td></tr>
                <tr><td style="padding:8px 0;color:#94A3B8;">Phone</td><td style="padding:8px 0;color:#F8FAFC;">${safePhone}</td></tr>
                <tr><td style="padding:8px 0;color:#94A3B8;">Preferred Date</td><td style="padding:8px 0;color:#D4AF37;font-weight:600;">${safeDate}</td></tr>
                <tr><td style="padding:8px 0;color:#94A3B8;">Selected Residence</td><td style="padding:8px 0;color:#D4AF37;font-weight:600;">${safeUnit}</td></tr>
                <tr><td style="padding:8px 0;color:#94A3B8;vertical-align:top;">Message</td><td style="padding:8px 0;color:#F8FAFC;">${safeMessage}</td></tr>
              </table>
            </div>
          `,
        });

        await transporter.sendMail({
          from: senderAddress,
          to: body.email.trim(),
          subject: "Your Private Viewing Request — Aurelia Residences",
          html: `
            <div style="background:#0B0F17;color:#F8FAFC;font-family:Arial,sans-serif;padding:36px;border-radius:12px;border:1px solid #D4AF37;">
              <p style="color:#D4AF37;font-size:11px;letter-spacing:3px;text-transform:uppercase;margin:0 0 8px;">Aurelia Residences</p>
              <h1 style="margin:0 0 12px;font-size:24px;font-weight:300;color:#F8FAFC;">Sculpted Living Above the Skyline</h1>
              <p style="color:#CBD5E1;font-size:14px;line-height:1.6;">Dear ${safeName},</p>
              <p style="color:#CBD5E1;font-size:14px;line-height:1.6;">
                Thank you for requesting a private viewing at <strong style="color:#F8FAFC;">Aurelia Residences</strong>. Our private sales concierge has received your inquiry and will confirm your appointment shortly.
              </p>
              <div style="margin:24px 0;padding:18px;background:#131926;border:1px solid rgba(212,175,55,0.4);border-radius:8px;">
                <p style="margin:0 0 6px;color:#D4AF37;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Viewing Summary</p>
                <p style="margin:4px 0;font-size:14px;color:#F8FAFC;"><strong>Residence:</strong> ${safeUnit}</p>
                <p style="margin:4px 0;font-size:14px;color:#F8FAFC;"><strong>Preferred Date:</strong> ${safeDate}</p>
              </div>
              <p style="color:#94A3B8;font-size:12px;margin-top:24px;">Aurelia Residences Private Sales Gallery</p>
            </div>
          `,
        });

        return {
          success: true,
          message: "Viewing request confirmed!",
        };
      } catch (error) {
        console.error("SMTP dispatch failed:", error);
        set.status = 500;
        return {
          success: false,
          message:
            "Unable to dispatch your viewing request at the moment. Please verify SMTP settings or try again shortly.",
        };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2 }),
        email: t.String({ format: "email" }),
        phone: t.String({ minLength: 6 }),
        preferredDate: t.String({ minLength: 1 }),
        message: t.Optional(t.String()),
        unitInfo: t.Optional(t.String()),
      }),
    }
  )
  .listen({
    port,
    hostname: "0.0.0.0",
  });

console.log(
  `Aurelia Residences API running at http://${app.server?.hostname}:${app.server?.port}`
);

export type App = typeof app;
