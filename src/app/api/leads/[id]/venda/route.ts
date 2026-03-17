import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { registerSale, getLead } from "@/lib/notion";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { valorTotal, valorPago } = await req.json();

  await registerSale(id, valorTotal, valorPago);

  const lead = await getLead(id);
  return NextResponse.json(lead);
}
