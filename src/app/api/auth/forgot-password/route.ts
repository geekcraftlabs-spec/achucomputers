import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureDbSchema, getSql } from "@/lib/db";
import { hashResetToken } from "@/lib/auth";
import { getPublicBaseUrl, sendPasswordResetEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();

    console.log(`[AUTH FORGOT] Password reset requested for email=${email}`);

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    await ensureDbSchema();
    const sql = getSql();

    const users = await sql`
      SELECT id, full_name, email FROM users WHERE email = ${email} LIMIT 1
    `;

    if (users.length === 0) {
      console.log(`[AUTH FORGOT] No account found for ${email} (returning generic success).`);
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a password reset link has been sent.",
      });
    }

    const user = users[0];
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await sql`
      INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
      VALUES (${user.id}, ${tokenHash}, ${expiresAt})
    `;

    const baseUrl = getPublicBaseUrl(req.url);
    const resetUrl = `${baseUrl}/account/reset-password?token=${rawToken}`;

    const emailResult = await sendPasswordResetEmail({
      to: String(user.email),
      fullName: String(user.full_name),
      resetUrl,
    });

    if (!emailResult.sent) {
      console.error(`[AUTH FORGOT ERROR] Email dispatch failed for ${email}: ${emailResult.error}`);
      return NextResponse.json(
        {
          error:
            "Reset token generated, but email sending failed. Check GMAIL_USER & GMAIL_APP_PASSWORD in server logs.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Password reset link sent! Please check your inbox (and spam folder).",
    });
  } catch (err) {
    console.error("[AUTH FORGOT ERROR]", err);
    return NextResponse.json(
      { error: "Unable to process password reset right now." },
      { status: 500 }
    );
  }
}