import { NextResponse } from "next/server";
import { ensureDbSchema, getSql } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ orders: [] });
    }

    await ensureDbSchema();
    const sql = getSql();

    const rows = await sql`
      SELECT
        order_number,
        customer_name,
        customer_email,
        customer_phone,
        shipping_name,
        shipping_address,
        payment_method,
        status,
        order_note,
        items_json,
        subtotal,
        discount,
        shipping_cost,
        total,
        created_at
      FROM orders
      WHERE user_id = ${session.userId} OR customer_email = ${session.email}
      ORDER BY created_at DESC
      LIMIT 30
    `;

    return NextResponse.json({ orders: rows });
  } catch (err) {
    console.error("[ORDERS GET ERROR]", err);
    return NextResponse.json({ orders: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const session = await getCurrentSession();

    await ensureDbSchema();
    const sql = getSql();

    const orderNumber = String(body.orderNumber ?? "");
    const customer = body.customer ?? {};
    const shipping = body.shipping ?? {};
    const items = Array.isArray(body.items) ? body.items : [];

    if (!orderNumber || !customer.email || items.length === 0) {
      return NextResponse.json({ error: "Invalid order payload." }, { status: 400 });
    }

    await sql`
      INSERT INTO orders (
        order_number,
        user_id,
        customer_email,
        customer_name,
        customer_phone,
        shipping_name,
        shipping_address,
        payment_method,
        status,
        order_note,
        items_json,
        subtotal,
        discount,
        shipping_cost,
        total
      )
      VALUES (
        ${orderNumber},
        ${session?.userId ?? null},
        ${String(customer.email).toLowerCase()},
        ${String(customer.fullName ?? "")},
        ${String(customer.phone ?? "")},
        ${String(shipping.name ?? "")},
        ${String(customer.streetAddress ?? "")},
        ${String(body.paymentMethod ?? "Yoco Card")},
        ${String(body.status ?? "Paid (Yoco Test Demo)")},
        ${String(body.orderNote ?? "")},
        ${JSON.stringify(items)}::jsonb,
        ${Number(body.subtotal ?? 0)},
        ${Number(body.discount ?? 0)},
        ${Number(body.shippingCost ?? 0)},
        ${Number(body.total ?? 0)}
      )
      ON CONFLICT (order_number) DO NOTHING
    `;

    console.log(`[ORDER SAVED] ${orderNumber} for ${customer.email} (R ${body.total})`);

    return NextResponse.json({ ok: true, orderNumber }, { status: 201 });
  } catch (err) {
    console.error("[ORDER POST ERROR]", err);
    return NextResponse.json({ error: "Failed to persist order." }, { status: 500 });
  }
}