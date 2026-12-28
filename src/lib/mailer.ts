import nodemailer from "nodemailer";

export interface EmailDispatchResult {
  sent: boolean;
  messageId?: string;
  error?: string;
}

export function getPublicBaseUrl(requestUrl?: string): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (envUrl && /^https?:\/\/[^/\s]+/i.test(envUrl)) {
    return envUrl;
  }
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      // Fallback below
    }
  }
  return "https://achucomputers.vercel.app";
}

function getGmailTransport() {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "").trim();

  if (!user || !pass || user.includes("REPLACE_WITH") || pass.includes("REPLACE_WITH")) {
    return null;
  }

return {
    user,
    transporter: nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === "production",
      },
    }),
  };
}

export async function sendWelcomeEmail({
  to,
  fullName,
  baseUrl,
}: {
  to: string;
  fullName: string;
  baseUrl: string;
}): Promise<EmailDispatchResult> {
  const smtp = getGmailTransport();
  if (!smtp) {
    const msg = "GMAIL_USER or GMAIL_APP_PASSWORD is missing or still set to placeholder.";
    console.warn(`[MAILER WARN] Welcome email skipped for ${to}: ${msg}`);
    return { sent: false, error: msg };
  }

  const signInUrl = `${baseUrl}/account`;
  console.log(`[MAILER] Sending welcome email to ${to} via ${smtp.user}...`);

  try {
    const info = await smtp.transporter.sendMail({
      from: `"Achu & Sons Computer Complex" <${smtp.user}>`,
      to,
      subject: "Welcome to Achu & Sons Computer Complex — Account Created",
      text: `Hi ${fullName},\n\nYour Achu & Sons Computer Complex account has been created.\n\nRegistered Email: ${to}\nSign In Here: ${signInUrl}\n\nBranches:\n- Marshalltown CBD: Swart Building, 26 Von Brandis St, Johannesburg\n- Panorama Flea Market, Mulbarton\n\nWhatsApp Sales: 081 051 9223 | Tel: (+27) 010 980 5194`,
      html: `
        <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;padding:24px;">
          <div style="background:#0f172a;color:#ffffff;padding:24px;border-radius:12px 12px 0 0;">
            <h1 style="margin:0;font-size:20px;color:#f59e0b;">Achu &amp; Sons Computer Complex</h1>
            <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Johannesburg Laptops, Desktops &amp; IT Hardware</p>
          </div>
          <div style="background:#ffffff;padding:24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;color:#0f172a;">
            <h2 style="margin-top:0;font-size:18px;">Welcome, ${fullName}!</h2>
            <p style="font-size:14px;line-height:1.6;color:#334155;">
              Your customer account is now active. You can sign in anytime to save your delivery details and view your orders.
            </p>
            <div style="background:#f1f5f9;border-radius:8px;padding:14px;margin:16px 0;font-size:14px;">
              <strong>Login Email:</strong> ${to}
            </div>
            <p style="margin:24px 0;">
              <a href="${signInUrl}" style="display:inline-block;background:#f59e0b;color:#0f172a;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:14px;">
                Sign In to Your Account
              </a>
            </p>
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
            <p style="font-size:12px;color:#64748b;margin:0;">
              Marshalltown CBD (Swart Building, 26 Von Brandis St) &bull; Panorama Flea Market<br />
              WhatsApp: 081 051 9223 &bull; Landline: (+27) 010 980 5194
            </p>
          </div>
        </div>
      `,
    });

    console.log(`[MAILER OK] Welcome email delivered to ${to} (messageId: ${info.messageId})`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error(`[MAILER ERROR] Failed sending welcome email to ${to}:`, errorMsg);
    return { sent: false, error: errorMsg };
  }
}

export async function sendPasswordResetEmail({
  to,
  fullName,
  resetUrl,
}: {
  to: string;
  fullName: string;
  resetUrl: string;
}): Promise<EmailDispatchResult> {
  const smtp = getGmailTransport();
  if (!smtp) {
    const msg = "GMAIL_USER or GMAIL_APP_PASSWORD is missing or still set to placeholder.";
    console.warn(`[MAILER WARN] Reset email skipped for ${to}: ${msg}`);
    return { sent: false, error: msg };
  }

  console.log(`[MAILER] Sending password reset email to ${to} via ${smtp.user}...`);

  try {
    const info = await smtp.transporter.sendMail({
      from: `"Achu & Sons Computer Complex" <${smtp.user}>`,
      to,
      subject: "Reset Your Password — Achu & Sons Computer Complex",
      text: `Hi ${fullName},\n\nWe received a request to reset your password for Achu & Sons Computer Complex.\n\nReset your password here (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
      html: `
        <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;padding:24px;">
          <div style="background:#0f172a;color:#ffffff;padding:24px;border-radius:12px 12px 0 0;">
            <h1 style="margin:0;font-size:20px;color:#f59e0b;">Achu &amp; Sons Computer Complex</h1>
            <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Password Reset Request</p>
          </div>
          <div style="background:#ffffff;padding:24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;color:#0f172a;">
            <h2 style="margin-top:0;font-size:18px;">Hi ${fullName},</h2>
            <p style="font-size:14px;line-height:1.6;color:#334155;">
              Click the button below to set a new password for your account (<strong>${to}</strong>). This link expires in 1 hour.
            </p>
            <p style="margin:24px 0;">
              <a href="${resetUrl}" style="display:inline-block;background:#f59e0b;color:#0f172a;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:14px;">
                Reset My Password
              </a>
            </p>
            <p style="font-size:12px;color:#64748b;word-break:break-all;">
              Or copy this link into your browser:<br />${resetUrl}
            </p>
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
            <p style="font-size:12px;color:#64748b;margin:0;">
              If you did not request a password reset, you can safely ignore this email.
            </p>
          </div>
        </div>
      `,
    });

    console.log(`[MAILER OK] Reset email delivered to ${to} (messageId: ${info.messageId})`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error(`[MAILER ERROR] Failed sending reset email to ${to}:`, errorMsg);
    return { sent: false, error: errorMsg };
  }
}