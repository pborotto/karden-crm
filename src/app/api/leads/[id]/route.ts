import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getLead, updateLeadStage, addNote } from "@/lib/notion";
import type { Stage } from "@/lib/types";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const lead = await getLead(id);

  // Closer can only see their own leads
  if (session.role !== "admin" && lead.consultor !== session.nome) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(lead);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  if (body.stage) {
    await updateLeadStage(id, body.stage as Stage);
  }

  if (body.notasCrm !== undefined) {
    await addNote(id, body.notasCrm);
  }

  const lead = await getLead(id);
  return NextResponse.json(lead);
}
