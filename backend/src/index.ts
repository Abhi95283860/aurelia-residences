import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";

const port = Number(process.env.PORT) || 4000;
const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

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

interface BrevoEmailParams {
  apiKey: string;
  senderEmail: string;
  toEmail: string;
  replyToEmail?: string;
  subject: string;
  htmlContent: string;
}

async function sendBrevoEmail({
  apiKey,
  senderEmail,
  toEmail,
  replyToEmail,
  subject,
  htmlContent,
}: BrevoEmailParams): Promise<void> {
  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      sender: {
        name: "Aurelia Residences",
        email: senderEmail,
      },
      to: [{ email: toEmail }],
      ...(replyToEmail ? { replyTo: { email: replyToEmail } } : {}),
      subject,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(
      `Brevo API error (${response.status}):`,
      errorBody || response.statusText
    );
    throw new Error(
      `Email delivery failed with status ${response.status}. Please try again shortly.`
    );
  }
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
      const apiKey = process.env.BREVO_API_KEY?.trim();
      const recipient = process.env.RECIPIENT_EMAIL?.trim();

      if (!apiKey || !recipient) {
        set.status = 500;
        return {
          success: false,
          message:
            "Email service is not configured yet. Please set BREVO_API_KEY and RECIPIENT_EMAIL in the backend environment.",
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

      try {
        await sendBrevoEmail({
          apiKey,
          senderEmail: recipient,
          toEmail: recipient,
          replyToEmail: body.email.trim(),
          subject: `New Private Viewing Request — ${body.unitInfo?.trim() || "Aurelia Residences"}`,
          htmlContent: `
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

        await sendBrevoEmail({
          apiKey,
          senderEmail: recipient,
          toEmail: body.email.trim(),
          subject: "Your Private Viewing Request — Aurelia Residences",
          htmlContent: `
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
        console.error("Brevo email dispatch failed:", error);
        set.status = 500;
        return {
          success: false,
          message:
            error instanceof Error
              ? error.message
              : "Unable to dispatch your viewing request at the moment. Please try again shortly.",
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
