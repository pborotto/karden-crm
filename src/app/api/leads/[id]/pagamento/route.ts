import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { registerPayment, getLead } from "@/lib/notion";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { valor } = await req.json();

  await registerPayment(id, valor);

  const lead = await getLead(id);
  return NextResponse.json(lead);
}
