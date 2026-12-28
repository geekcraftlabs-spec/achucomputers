import { NextResponse } from "next/server";
import { ensureDbSchema, getSql } from "@/lib/db";
import { clearSessionCookie, getCurrentSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    await ensureDbSchema();
    const sql = getSql();

    const rows = await sql`
      SELECT id, full_name, email, phone, street_address, suburb, city, province, postal_code
      FROM users
      WHERE id = ${session.userId}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ user: null });
    }

    const u = rows[0];
    return NextResponse.json({
      user: {
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        phone: u.phone,
        streetAddress: u.street_address,
        suburb: u.suburb,
        city: u.city,
        province: u.province,
        postalCode: u.postal_code,
      },
    });
  } catch (err) {
    console.error("[AUTH ME ERROR]", err);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const streetAddress = String(body.streetAddress ?? "").trim();
    const suburb = String(body.suburb ?? "").trim();
    const city = String(body.city ?? "Johannesburg").trim();
    const province = String(body.province ?? "Gauteng").trim();
    const postalCode = String(body.postalCode ?? "").trim();

    await ensureDbSchema();
    const sql = getSql();

    const updated = await sql`
      UPDATE users
      SET
        full_name = ${fullName},
        phone = ${phone},
        street_address = ${streetAddress},
        suburb = ${suburb},
        city = ${city},
        province = ${province},
        postal_code = ${postalCode}
      WHERE id = ${session.userId}
      RETURNING id, full_name, email, phone, street_address, suburb, city, province, postal_code
    `;

    const u = updated[0];
    console.log(`[AUTH PROFILE UPDATE] Updated profile for user id=${u.id}`);

    return NextResponse.json({
      user: {
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        phone: u.phone,
        streetAddress: u.street_address,
        suburb: u.suburb,
        city: u.city,
        province: u.province,
        postalCode: u.postal_code,
      },
    });
  } catch (err) {
    console.error("[AUTH PROFILE UPDATE ERROR]", err);
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    await ensureDbSchema();
    const sql = getSql();

    await sql`
      DELETE FROM users WHERE id = ${session.userId}
    `;

    await clearSessionCookie();
    console.log(`[AUTH DELETE] Deleted account id=${session.userId} (${session.email})`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[AUTH DELETE ERROR]", err);
    return NextResponse.json(
      { error: "Unable to delete account right now." },
      { status: 500 }
    );
  }
}