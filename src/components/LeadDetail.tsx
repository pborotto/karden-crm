"use client";

import { useState } from "react";
import type { Lead } from "@/lib/types";

interface Props {
  lead: Lead;
  session: { nome: string; role: string };
  onClose: () => void;
  onUpdate: (lead: Lead) => void;
  onAction: (action: string) => void;
}

export default function LeadDetail({ lead, session, onClose, onUpdate, onAction }: Props) {
  const [notes, setNotes] = useState(lead.notasCrm || "");
  const [savingNotes, setSavingNotes] = useState(false);

  async function saveNotes() {
    setSavingNotes(true);
    const res = await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notasCrm: notes }),
    });
    if (res.ok) {
      const updated = await res.json();
      onUpdate(updated);
    }
    setSavingNotes(false);
  }

  const infoFields = [
    { label: "WhatsApp", value: lead.whatsapp, link: lead.whatsapp ? `https://wa.me/${lead.whatsapp.replace(/\D/g, "")}` : null },
    { label: "Email", value: lead.email },
    { label: "Instagram", value: lead.instagram, link: lead.instagram ? `https://instagram.com/${lead.instagram.replace("@", "")}` : null },
    { label: "Faturamento", value: lead.faturamento },
    { label: "Cargo", value: lead.cargo },
    { label: "Como vende", value: lead.comoVende },
    { label: "Desafios", value: lead.desafios },
    { label: "Inv. Trafego", value: lead.investimentoTrafego },
    { label: "Colaboradores", value: lead.colaboradores },
    { label: "Tempo empresa", value: lead.tempoEmpresa },
    { label: "Meta Fat.", value: lead.metaFaturamento },
    { label: "Solucao", value: lead.tipoSolucao },
    { label: "Consultor", value: lead.consultor },
  ];

  // UTMs only for admin
  const utmFields = session.role === "admin" ? [
    { label: "Campaign", value: lead.utmCampaign },
    { label: "Content", value: lead.utmContent },
    { label: "Medium", value: lead.utmMedium },
    { label: "Term", value: lead.utmTerm },
    { label: "Source", value: lead.utmSource },
  ] : [];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[#141720] border border-gray-800 rounded-t-xl sm:rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-[#141720] border-b border-gray-800/50 px-6 py-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold">{lead.nome}</h3>
              {(lead.source === "indicacao" || lead.stage === "referido") && (
                <span className="text-[10px] bg-[#ffd166]/20 text-[#ffd166] px-1.5 py-0.5 rounded font-medium">
                  Indicacao
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Criado em {lead.dataCriacao ? new Date(lead.dataCriacao).toLocaleDateString("pt-BR") : "—"}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">&times;</button>
        </div>

        <div className="p-6 space-y-6">
          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3">
            {infoFields.filter((f) => f.value).map((f) => (
              <div key={f.label}>
                <span className="text-[10px] text-gray-600 uppercase tracking-wider">{f.label}</span>
                {f.link ? (
                  <a href={f.link} target="_blank" rel="noopener noreferrer" className="block text-sm text-[#4dabf7] hover:underline truncate">
                    {f.value}
                  </a>
                ) : (
                  <p className="text-sm text-gray-300 truncate">{f.value}</p>
                )}
              </div>
            ))}
          </div>

          {/* UTMs (admin) */}
          {utmFields.some((f) => f.value) && (
            <div>
              <h4 className="text-xs text-gray-600 uppercase tracking-wider mb-2">UTMs</h4>
              <div className="grid grid-cols-2 gap-2">
                {utmFields.filter((f) => f.value).map((f) => (
                  <div key={f.label}>
                    <span className="text-[10px] text-gray-600">{f.label}</span>
                    <p className="text-xs text-gray-400 truncate">{f.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Valor pago */}
          {lead.valorPago > 0 && (
            <div className="bg-[#00e5a0]/10 border border-[#00e5a0]/20 rounded-lg p-3">
              <span className="text-xs text-gray-400">Valor Pago</span>
              <p className="text-lg font-bold text-[#00e5a0]">
                R$ {lead.valorPago.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            </div>
          )}

          {/* Motivo perda */}
          {lead.motivoPerda && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <span className="text-xs text-gray-400">Motivo da perda</span>
              <p className="text-sm text-red-400">{lead.motivoPerda}</p>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs text-gray-600 uppercase tracking-wider mb-2">
              Anotacoes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00e5a0] resize-none"
              placeholder="Adicionar anotacao..."
            />
            {notes !== (lead.notasCrm || "") && (
              <button
                onClick={saveNotes}
                disabled={savingNotes}
                className="mt-2 text-xs bg-[#00e5a0]/10 text-[#00e5a0] px-3 py-1.5 rounded hover:bg-[#00e5a0]/20"
              >
                {savingNotes ? "Salvando..." : "Salvar nota"}
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-2">
            {lead.stage === "agendado" && (
              <button
                onClick={() => onAction("reuniao")}
                className="w-full py-2.5 rounded-lg text-sm font-medium bg-[#00e5a0]/10 text-[#00e5a0] hover:bg-[#00e5a0]/20"
              >
                Reuniao Realizada
              </button>
            )}
            {lead.stage === "reuniao" && (
              <>
                <button
                  onClick={() => onAction("venda")}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#00e5a0] text-[#0a0c10] hover:bg-[#00cc8e]"
                >
                  Vendeu!
                </button>
                <button
                  onClick={() => onAction("ghost")}
                  className="w-full py-2.5 rounded-lg text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20"
                >
                  Nao vendeu
                </button>
              </>
            )}
            {lead.stage === "ghost" && (
              <button
                onClick={() => onAction("reuniao")}
                className="w-full py-2.5 rounded-lg text-sm font-medium bg-[#00e5a0]/10 text-[#00e5a0] hover:bg-[#00e5a0]/20"
              >
                Recuperar → Agendado
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
