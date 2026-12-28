import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  await clearSessionCookie();
  console.log("[AUTH LOGOUT] Session cookie cleared.");
  return NextResponse.json({ ok: true });
}