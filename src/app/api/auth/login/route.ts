import { NextRequest, NextResponse } from "next/server";
import { validatePin, createToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { vendedorId, pin } = await req.json();

  const session = validatePin(vendedorId, pin);
  if (!session) {
    return NextResponse.json({ error: "PIN inválido" }, { status: 401 });
  }

  const token = await createToken(session);

  const res = NextResponse.json({ ok: true, session });
  res.cookies.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  return res;
}
