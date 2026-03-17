"use client";

import type { Lead } from "@/lib/types";

interface Props {
  lead: Lead;
  onDragStart: () => void;
  onClick: () => void;
  onAction: (action: string) => void;
}

export default function LeadCard({ lead, onDragStart, onClick, onAction }: Props) {
  const isReferido = lead.source === "indicacao" || lead.stage === "referido";

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      className="bg-[#141720] border border-gray-800/50 rounded-lg p-3 cursor-pointer hover:border-gray-700 transition-all hover:shadow-lg group"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-white truncate">{lead.nome}</h4>
        {isReferido && (
          <span className="text-[10px] bg-[#ffd166]/20 text-[#ffd166] px-1.5 py-0.5 rounded font-medium shrink-0">
            Indicacao
          </span>
        )}
      </div>

      {/* Info */}
      <div className="mt-2 space-y-1">
        {lead.whatsapp && (
          <p className="text-xs text-gray-500 truncate">{lead.whatsapp}</p>
        )}
        {lead.tipoSolucao && (
          <p className="text-xs text-gray-600 truncate">{lead.tipoSolucao}</p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[10px] text-gray-600">
          {lead.dataCriacao
            ? new Date(lead.dataCriacao).toLocaleDateString("pt-BR")
            : ""}
        </span>
        {lead.consultor && (
          <span className="text-[10px] bg-white/5 text-gray-500 px-1.5 py-0.5 rounded">
            {lead.consultor.split(" ")[0]}
          </span>
        )}
      </div>

      {/* Quick actions on hover */}
      {lead.stage === "reuniao" && (
        <div className="mt-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onAction("venda"); }}
            className="flex-1 text-[10px] bg-[#00e5a0]/10 text-[#00e5a0] py-1 rounded hover:bg-[#00e5a0]/20"
          >
            Vendeu!
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onAction("ghost"); }}
            className="flex-1 text-[10px] bg-gray-800 text-gray-400 py-1 rounded hover:bg-gray-700"
          >
            Nao vendeu
          </button>
        </div>
      )}

      {lead.stage === "agendado" && (
        <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onAction("reuniao"); }}
            className="w-full text-[10px] bg-[#00e5a0]/10 text-[#00e5a0] py-1 rounded hover:bg-[#00e5a0]/20"
          >
            Reuniao realizada
          </button>
        </div>
      )}

      {/* Valor pago badge for sales */}
      {lead.stage === "venda" && lead.valorPago > 0 && (
        <div className="mt-2">
          <span className="text-xs text-[#00e5a0] font-medium">
            R$ {lead.valorPago.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </span>
        </div>
      )}
    </div>
  );
}
