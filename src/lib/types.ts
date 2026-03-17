export type Stage =
  | "lead"
  | "referido"
  | "contato"
  | "agendado"
  | "reuniao"
  | "venda"
  | "ghost"
  | "nao";

export type LeadSource = "trafego" | "indicacao" | "social_selling" | "organico" | "outro";

export interface Lead {
  id: string; // Notion page ID
  nome: string;
  whatsapp: string;
  email: string;
  instagram: string;
  faturamento: string;
  dataCriacao: string;
  consultor: string;
  valorPago: number;
  stage: Stage;
  source: LeadSource;
  // Info do lead
  cargo: string;
  desafios: string;
  comoVende: string;
  investimentoTrafego: string;
  colaboradores: string;
  tempoEmpresa: string;
  metaFaturamento: string;
  tipoSolucao: string;
  // CRM fields
  notasCrm: string;
  motivoPerda: string;
  dataReuniao: string;
  neetocalId: string;
  // UTMs (admin only)
  utmCampaign: string;
  utmContent: string;
  utmMedium: string;
  utmTerm: string;
  utmSource: string;
}

export interface Vendedor {
  id: string;
  nome: string;
  initials: string;
  color: string;
  pin: string;
  neetocalEmail: string;
  metaSemanal: number;
  metaMensal: number;
  metaReferidos: number;
  ativo: boolean;
  role: "closer" | "admin";
}

export interface Pagamento {
  valorTotal: number;
  valorPago: number;
  parcial: boolean;
  dataProximoPagamento?: string;
}

export const STAGES: { key: Stage; label: string; color: string }[] = [
  { key: "lead", label: "Lead", color: "#4dabf7" },
  { key: "referido", label: "Referido", color: "#ffd166" },
  { key: "contato", label: "Contato", color: "#b197fc" },
  { key: "agendado", label: "Agendado", color: "#ff922b" },
  { key: "reuniao", label: "Reunião", color: "#00e5a0" },
  { key: "venda", label: "Venda", color: "#51cf66" },
  { key: "ghost", label: "Ghost", color: "#868e96" },
  { key: "nao", label: "Não", color: "#ff6b6b" },
];

// Pipeline columns shown in Kanban (ghost and nao are exit states)
export const PIPELINE_COLUMNS: Stage[] = [
  "lead",
  "contato",
  "agendado",
  "reuniao",
  "venda",
];

export const MOTIVOS_PERDA = [
  "Sem dinheiro",
  "Não viu valor",
  "Fechou com concorrente",
  "Timing ruim",
  "Não respondeu mais",
  "Não compareceu à reunião",
  "Outro",
];

// Vendedores config (will be loaded from Notion or env)
export const VENDEDORES_DEFAULT: Omit<Vendedor, "pin">[] = [
  { id: "pb", nome: "Pedro Borotto", initials: "PB", color: "#00e5a0", neetocalEmail: "", metaSemanal: 0, metaMensal: 0, metaReferidos: 0, ativo: true, role: "admin" },
  { id: "aa", nome: "Arthur Almeida", initials: "AA", color: "#ffd166", neetocalEmail: "", metaSemanal: 0, metaMensal: 0, metaReferidos: 0, ativo: true, role: "closer" },
  { id: "tb", nome: "Thiago Barcelos", initials: "TB", color: "#4dabf7", neetocalEmail: "", metaSemanal: 0, metaMensal: 0, metaReferidos: 0, ativo: true, role: "closer" },
  { id: "te", nome: "Thiago Eliel", initials: "TE", color: "#b197fc", neetocalEmail: "", metaSemanal: 0, metaMensal: 0, metaReferidos: 0, ativo: true, role: "closer" },
  { id: "ds", nome: "Daniel Sousa", initials: "DS", color: "#ff922b", neetocalEmail: "", metaSemanal: 0, metaMensal: 0, metaReferidos: 0, ativo: true, role: "closer" },
];
