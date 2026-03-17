import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getLeads, createLead } from "@/lib/notion";
import type { LeadSource } from "@/lib/types";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const consultorFilter = session.role === "admin" ? undefined : session.nome;
  const leads = await getLeads(consultorFilter);

  return NextResponse.json(leads);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const lead = await createLead({
    nome: body.nome,
    whatsapp: body.whatsapp,
    email: body.email,
    consultor: session.role === "admin" && body.consultor ? body.consultor : session.nome,
    source: (body.source as LeadSource) || "trafego",
  });

  return NextResponse.json(lead, { status: 201 });
}
