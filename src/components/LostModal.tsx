"use client";

import { useState } from "react";
import type { Lead, Stage } from "@/lib/types";
import { MOTIVOS_PERDA } from "@/lib/types";

interface Props {
  lead: Lead;
  onClose: () => void;
  onLost: (lead: Lead) => void;
}

export default function LostModal({ lead, onClose, onLost }: Props) {
  const [type, setType] = useState<"ghost" | "nao">("ghost");
  const [motivo, setMotivo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!motivo) return;
    setLoading(true);

    const res = await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: type }),
    });

    // Also save motivo
    await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notasCrm: `Motivo: ${motivo}` }),
    });

    if (res.ok) {
      const updated = await res.json();
      updated.stage = type;
      updated.motivoPerda = motivo;
      onLost(updated);
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#141720] border border-gray-800 rounded-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-1">Nao vendeu</h3>
        <p className="text-sm text-gray-500 mb-4">{lead.nome}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType("ghost")}
              className={`flex-1 py-3 rounded-lg text-sm font-medium transition-colors ${
                type === "ghost"
                  ? "bg-gray-700/50 text-white border border-gray-600"
                  : "bg-white/5 text-gray-400 border border-transparent"
              }`}
            >
              <div className="text-xl mb-1">👻</div>
              Ghost
              <div className="text-[10px] text-gray-500 mt-0.5">Da pra recuperar</div>
            </button>
            <button
              type="button"
              onClick={() => setType("nao")}
              className={`flex-1 py-3 rounded-lg text-sm font-medium transition-colors ${
                type === "nao"
                  ? "bg-red-500/10 text-red-400 border border-red-500/30"
                  : "bg-white/5 text-gray-400 border border-transparent"
              }`}
            >
              <div className="text-xl mb-1">❌</div>
              Nao
              <div className="text-[10px] text-gray-500 mt-0.5">Perdido total</div>
            </button>
          </div>

          {/* Motivo (obrigatorio) */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Motivo *
            </label>
            <select
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required
              className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#00e5a0]"
            >
              <option value="">Selecione o motivo...</option>
              {MOTIVOS_PERDA.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg text-sm text-gray-400 bg-white/5 hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !motivo}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-50"
            >
              {loading ? "Salvando..." : "Confirmar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
