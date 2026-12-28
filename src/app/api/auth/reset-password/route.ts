import { NextResponse } from "next/server";
import { ensureDbSchema, getSql } from "@/lib/db";
import { hashPassword, hashResetToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = String(body.token ?? "").trim();
    const newPassword = String(body.password ?? "");

    if (!token) {
      return NextResponse.json(
        { error: "Missing password reset token." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    await ensureDbSchema();
    const sql = getSql();
    const tokenHash = hashResetToken(token);

    const rows = await sql`
      SELECT t.id, t.user_id, u.email
      FROM password_reset_tokens t
      JOIN users u ON u.id = t.user_id
      WHERE t.token_hash = ${tokenHash}
        AND t.used_at IS NULL
        AND t.expires_at > NOW()
      LIMIT 1
    `;

    if (rows.length === 0) {
      console.warn("[AUTH RESET] Invalid or expired password reset token.");
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 }
      );
    }

    const row = rows[0];
    const newHash = await hashPassword(newPassword);

    await sql`
      UPDATE users SET password_hash = ${newHash} WHERE id = ${row.user_id}
    `;

    await sql`
      UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ${row.id}
    `;

    console.log(`[AUTH RESET OK] Password updated for user id=${row.user_id} (${row.email})`);

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. You can now sign in with your new password.",
    });
  } catch (err) {
    console.error("[AUTH RESET ERROR]", err);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 }
    );
  }
}