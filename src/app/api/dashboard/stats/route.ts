import { NextRequest, NextResponse } from "next/server";
import { getLeads } from "@/lib/notion";
import { VENDEDORES_DEFAULT } from "@/lib/types";

// Cache for 60 seconds
let cache: { data: any; ts: number } | null = null;
const CACHE_TTL = 60_000;

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  const expectedToken = process.env.DASHBOARD_TOKEN || "karden-tv-2024";

  if (token !== expectedToken) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const period = req.nextUrl.searchParams.get("period") || "week";

  // Check cache
  if (cache && Date.now() - cache.ts < CACHE_TTL) {
    return NextResponse.json(cache.data);
  }

  const allLeads = await getLeads();

  // Date ranges
  const now = new Date();
  let start: Date, end: Date;

  if (period === "week") {
    // Commercial week: Tuesday to Monday
    const dayOfWeek = now.getDay();
    const diffToTuesday = dayOfWeek >= 2 ? dayOfWeek - 2 : dayOfWeek + 5;
    start = new Date(now);
    start.setDate(now.getDate() - diffToTuesday);
    start.setHours(0, 0, 0, 0);
    end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
  } else {
    // Month
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  }

  // Aggregate by vendor
  const vendorStats = VENDEDORES_DEFAULT.filter((v) => v.ativo).map((v) => {
    const vendorLeads = allLeads.filter((l) => l.consultor === v.nome);

    // Filter by period using creation date
    const periodLeads = vendorLeads.filter((l) => {
      if (!l.dataCriacao) return false;
      const d = new Date(l.dataCriacao);
      return d >= start && d <= end;
    });

    const referidos = periodLeads.filter(
      (l) => l.stage !== "nao"
    ).length;
    const agendamentos = periodLeads.filter(
      (l) => ["agendado", "reuniao", "venda", "ghost", "nao"].includes(l.stage)
    ).length;
    const reunioes = periodLeads.filter(
      (l) => ["reuniao", "venda"].includes(l.stage)
    ).length;
    const vendas = periodLeads.filter((l) => l.stage === "venda").length;
    const fatPago = periodLeads
      .filter((l) => l.stage === "venda")
      .reduce((sum, l) => sum + l.valorPago, 0);

    const noshow = agendamentos > 0 ? ((1 - reunioes / agendamentos) * 100) : 0;
    const conversao = reunioes > 0 ? ((vendas / reunioes) * 100) : 0;
    const ticket = vendas > 0 ? fatPago / vendas : 0;

    return {
      nome: v.nome,
      initials: v.initials,
      color: v.color,
      referidos,
      agendamentos,
      reunioes,
      vendas,
      fat_pago: fatPago,
      noshow_pct: Math.round(noshow),
      conversao_pct: Math.round(conversao),
      ticket_medio: Math.round(ticket),
      meta_fat: v.metaSemanal,
      meta_mensal: v.metaMensal,
    };
  });

  // Team totals
  const team = {
    referidos: vendorStats.reduce((s, v) => s + v.referidos, 0),
    agendamentos: vendorStats.reduce((s, v) => s + v.agendamentos, 0),
    reunioes: vendorStats.reduce((s, v) => s + v.reunioes, 0),
    vendas: vendorStats.reduce((s, v) => s + v.vendas, 0),
    fat_pago: vendorStats.reduce((s, v) => s + v.fat_pago, 0),
    meta: vendorStats.reduce(
      (s, v) => s + (period === "week" ? v.meta_fat : v.meta_mensal),
      0
    ),
  };

  const totalAg = team.agendamentos || 1;
  const totalRe = team.reunioes || 1;
  const data = {
    period,
    start: start.toISOString(),
    end: end.toISOString(),
    team: {
      ...team,
      noshow_pct: Math.round((1 - team.reunioes / totalAg) * 100),
      conversao_pct: Math.round((team.vendas / totalRe) * 100),
      ticket_medio: team.vendas > 0 ? Math.round(team.fat_pago / team.vendas) : 0,
    },
    vendors: vendorStats.filter((v) => v.referidos > 0 || v.agendamentos > 0 || v.vendas > 0),
  };

  cache = { data, ts: Date.now() };
  return NextResponse.json(data);
}
