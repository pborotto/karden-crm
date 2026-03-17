import { Client } from "@notionhq/client";
import type { Lead, Stage, LeadSource } from "./types";

const notion = new Client({ auth: process.env.NOTION_TOKEN });
const LEADS_DB = process.env.NOTION_LEADS_DB!;

// Map CRM stage → Notion Status + Status Comercial
const STAGE_TO_NOTION: Record<Stage, { status?: string; statusComercial?: string }> = {
  lead: { status: "Lead" },
  referido: { status: "ReferLeads" },
  contato: { status: "Entrar em contato" },
  agendado: { status: "Agendado", statusComercial: "Agendado" },
  reuniao: { status: "Agendado", statusComercial: "Agendado" },
  venda: { status: "Agendado", statusComercial: "Comprou" },
  ghost: { status: "Agendado perdido", statusComercial: "Pensando" },
  nao: { status: "Agendado perdido", statusComercial: "Não" },
};

// Map Notion → CRM stage (reverse)
// Status Comercial: Agendado, No-show, Pensando, Remarque, Comprou, Não, Reembolsado, Cancelado
// Status: Lead, ReferLeads, Lead Social Selling, Entrar em contato, Agendado, Agendado perdido, Perdido
function notionToStage(status: string, statusComercial: string): Stage {
  if (statusComercial === "Comprou") return "venda";
  if (statusComercial === "Não" || statusComercial === "No-show") return "nao";
  if (statusComercial === "Pensando" || statusComercial === "Remarque") return "ghost";

  switch (status) {
    case "Lead": return "lead";
    case "ReferLeads": return "referido";
    case "Lead Social Selling": return "lead";
    case "Entrar em contato": return "contato";
    case "Agendado": return "agendado";
    case "Agendado perdido": return "ghost";
    case "Perdido": return "nao";
    default: return "lead";
  }
}

function notionToSource(status: string): LeadSource {
  switch (status) {
    case "ReferLeads": return "indicacao";
    case "Lead Social Selling": return "social_selling";
    case "Lead": return "trafego";
    default: return "outro";
  }
}

function getText(prop: any): string {
  if (!prop) return "";
  if (prop.type === "title") return prop.title?.[0]?.plain_text || "";
  if (prop.type === "rich_text") return prop.rich_text?.[0]?.plain_text || "";
  if (prop.type === "phone_number") return prop.phone_number || "";
  if (prop.type === "email") return prop.email || "";
  if (prop.type === "url") return prop.url || "";
  if (prop.type === "number") return prop.number?.toString() || "";
  if (prop.type === "select") return prop.select?.name || "";
  if (prop.type === "status") return prop.status?.name || "";
  if (prop.type === "date") return prop.date?.start || "";
  if (prop.type === "created_time") return prop.created_time || "";
  if (prop.type === "relation") return prop.relation?.[0]?.id || "";
  if (prop.type === "checkbox") return prop.checkbox ? "true" : "";
  return "";
}

function getNumber(prop: any): number {
  if (!prop || prop.type !== "number") return 0;
  return prop.number || 0;
}

function pageToLead(page: any): Lead {
  const p = page.properties;
  const status = getText(p["Status"]);
  const statusComercial = getText(p["Status Comercial"]);

  return {
    id: page.id,
    nome: getText(p["Nome"]),
    whatsapp: getText(p["WhatsApp"]),
    email: getText(p["Email"]),
    instagram: getText(p["@ Instagram Loja"]),
    faturamento: getText(p["🚨 Faturamento"]),
    dataCriacao: getText(p["Data de Criação"]),
    consultor: getText(p["Consultor"]),
    valorPago: getNumber(p["✅ Valor Pago (R$)"]),
    stage: notionToStage(status, statusComercial),
    source: notionToSource(status),
    cargo: getText(p["Cargo Tally"]),
    desafios: getText(p["Desafios"]),
    comoVende: getText(p["Como vende"]),
    investimentoTrafego: getText(p["Investimento tráfego"]),
    colaboradores: getText(p["Colaboradores"]),
    tempoEmpresa: getText(p["Tempo de empresa"]),
    metaFaturamento: getText(p["Meta de faturamento"]),
    tipoSolucao: getText(p["Tipo de solução"]),
    notasCrm: getText(p["Notas CRM"]),
    motivoPerda: getText(p["Motivo Perda"]),
    dataReuniao: getText(p["Data Reunião"]),
    neetocalId: getText(p["NeetoCal ID"]),
    utmCampaign: getText(p["utm_campaign"]),
    utmContent: getText(p["utm_content"]),
    utmMedium: getText(p["utm_medium"]),
    utmTerm: getText(p["utm_term"]),
    utmSource: getText(p["utm_source"]),
  };
}

export async function getLeads(consultorFilter?: string): Promise<Lead[]> {
  const filter: any = consultorFilter
    ? { property: "Consultor", select: { equals: consultorFilter } }
    : undefined;

  const res = await notion.databases.query({
    database_id: LEADS_DB,
    page_size: 100,
    ...(filter ? { filter } : {}),
    sorts: [{ property: "Data de Criação", direction: "descending" }],
  });

  return res.results
    .map(pageToLead)
    .filter((l) => l.stage !== "lead" || true); // keep all for now
}

export async function getLead(id: string): Promise<Lead> {
  const page = await notion.pages.retrieve({ page_id: id });
  return pageToLead(page);
}

export async function updateLeadStage(id: string, stage: Stage, extra?: Record<string, any>) {
  const mapping = STAGE_TO_NOTION[stage];
  const properties: Record<string, any> = {};

  if (mapping.status) {
    properties["Status"] = { status: { name: mapping.status } };
  }
  if (mapping.statusComercial) {
    properties["Status Comercial"] = { status: { name: mapping.statusComercial } };
  }

  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      properties[key] = value;
    }
  }

  await notion.pages.update({ page_id: id, properties });
}

export async function updateLeadProperties(id: string, properties: Record<string, any>) {
  await notion.pages.update({ page_id: id, properties });
}

export async function createLead(data: {
  nome: string;
  whatsapp?: string;
  email?: string;
  consultor: string;
  source: LeadSource;
}) {
  const status = data.source === "indicacao" ? "ReferLeads" : "Lead";

  const properties: Record<string, any> = {
    Nome: { title: [{ text: { content: data.nome } }] },
    Status: { status: { name: status } },
    Consultor: { select: { name: data.consultor } },
  };

  if (data.whatsapp) {
    properties["WhatsApp"] = { phone_number: data.whatsapp };
  }
  if (data.email) {
    properties["Email"] = { email: data.email };
  }

  const page = await notion.pages.create({
    parent: { database_id: LEADS_DB },
    properties,
  });

  return pageToLead(page);
}

export async function registerSale(id: string, valorTotal: number, valorPago: number) {
  await updateLeadStage(id, "venda", {
    "✅ Valor Pago (R$)": { number: valorPago },
  });
}

export async function registerPayment(id: string, valor: number) {
  const lead = await getLead(id);
  const novoTotal = lead.valorPago + valor;

  await updateLeadProperties(id, {
    "✅ Valor Pago (R$)": { number: novoTotal },
  });
}

export async function markGhostOrLost(id: string, type: "ghost" | "nao", motivo: string) {
  await updateLeadStage(id, type, {
    "Motivo Perda": { select: { name: motivo } },
  });
}

export async function addNote(id: string, note: string) {
  await updateLeadProperties(id, {
    "Notas CRM": { rich_text: [{ text: { content: note } }] },
  });
}

export async function getGhostLeads(consultorFilter?: string): Promise<Lead[]> {
  const leads = await getLeads(consultorFilter);
  return leads.filter((l) => l.stage === "ghost");
}
