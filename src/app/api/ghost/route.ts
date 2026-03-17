import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getGhostLeads } from "@/lib/notion";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const consultorFilter = session.role === "admin" ? undefined : session.nome;
  const ghosts = await getGhostLeads(consultorFilter);

  return NextResponse.json(ghosts);
}
