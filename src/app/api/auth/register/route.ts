import { NextResponse } from "next/server";
import { ensureDbSchema, getSql } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { getPublicBaseUrl, sendWelcomeEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const password = String(body.password ?? "");

    console.log(`[AUTH REGISTER] Attempt for email=${email}`);

    if (!fullName || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid full name and email address." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    await ensureDbSchema();
    const sql = getSql();

    const existing = await sql`
      SELECT id FROM users WHERE email = ${email} LIMIT 1
    `;

    if (existing.length > 0) {
      console.warn(`[AUTH REGISTER] Duplicate email rejected: ${email}`);
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const inserted = await sql`
      INSERT INTO users (full_name, email, phone, password_hash)
      VALUES (${fullName}, ${email}, ${phone}, ${passwordHash})
      RETURNING id, full_name, email, phone, street_address, suburb, city, province, postal_code, created_at
    `;

    const user = inserted[0];
    await setSessionCookie(Number(user.id), String(user.email));
    console.log(`[AUTH REGISTER OK] Created user id=${user.id} email=${user.email}`);

    const baseUrl = getPublicBaseUrl(req.url);
    const emailResult = await sendWelcomeEmail({
      to: String(user.email),
      fullName: String(user.full_name),
      baseUrl,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone,
          streetAddress: user.street_address,
          suburb: user.suburb,
          city: user.city,
          province: user.province,
          postalCode: user.postal_code,
        },
        emailSent: emailResult.sent,
        emailWarning: emailResult.sent ? null : emailResult.error,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[AUTH REGISTER ERROR]", err);
    return NextResponse.json(
      { error: "Unable to create account right now. Please check server logs." },
      { status: 500 }
    );
  }
}