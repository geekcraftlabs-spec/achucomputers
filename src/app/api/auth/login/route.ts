import { NextResponse } from "next/server";
import { ensureDbSchema, getSql } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    console.log(`[AUTH LOGIN] Attempt for email=${email}`);

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    await ensureDbSchema();
    const sql = getSql();

    const rows = await sql`
      SELECT id, full_name, email, phone, password_hash, street_address, suburb, city, province, postal_code
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;

    if (rows.length === 0) {
      console.warn(`[AUTH LOGIN] User not found: ${email}`);
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = rows[0];
    const valid = await verifyPassword(password, String(user.password_hash));

    if (!valid) {
      console.warn(`[AUTH LOGIN] Incorrect password for ${email}`);
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setSessionCookie(Number(user.id), String(user.email));
    console.log(`[AUTH LOGIN OK] Signed in user id=${user.id} email=${user.email}`);

    return NextResponse.json({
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
    });
  } catch (err) {
    console.error("[AUTH LOGIN ERROR]", err);
    return NextResponse.json(
      { error: "Sign in failed. Please check server logs." },
      { status: 500 }
    );
  }
}