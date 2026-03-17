"use client";

import { useState, useEffect } from "react";
import type { Lead } from "@/lib/types";

interface Props {
  lead: Lead;
  onClose: () => void;
  onSold: (lead: Lead) => void;
}

export default function SaleModal({ lead, onClose, onSold }: Props) {
  const [valorTotal, setValorTotal] = useState("");
  const [parcial, setParcial] = useState(false);
  const [valorEntrada, setValorEntrada] = useState("");
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const total = parseFloat(valorTotal.replace(/\./g, "").replace(",", ".")) || 0;
    const pago = parcial
      ? parseFloat(valorEntrada.replace(/\./g, "").replace(",", ".")) || 0
      : total;

    const res = await fetch(`/api/leads/${lead.id}/venda`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ valorTotal: total, valorPago: pago }),
    });

    if (res.ok) {
      setShowConfetti(true);
      const updated = await res.json();
      setTimeout(() => onSold(updated), 2500);
    }
    setLoading(false);
  }

  if (showConfetti) {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
        <div className="text-center">
          <div className="text-8xl mb-4 animate-bounce">🎉</div>
          <h2 className="text-3xl font-bold text-[#00e5a0] mb-2">VENDEU!</h2>
          <p className="text-white text-lg">{lead.nome}</p>
          <p className="text-[#00e5a0] text-2xl font-bold mt-2">
            R$ {valorTotal}
          </p>
          {/* Confetti particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full animate-confetti"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-5%`,
                  backgroundColor: ["#00e5a0", "#ffd166", "#4dabf7", "#b197fc", "#ff922b", "#ff6b6b"][i % 6],
                  animationDelay: `${Math.random() * 1}s`,
                  animationDuration: `${1.5 + Math.random() * 1.5}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#141720] border border-gray-800 rounded-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🎉</div>
          <h3 className="text-lg font-semibold">Registrar Venda</h3>
          <p className="text-sm text-gray-500">{lead.nome}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Valor total da venda (R$) *</label>
            <input
              value={valorTotal}
              onChange={(e) => setValorTotal(e.target.value)}
              required
              className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2.5 text-sm text-white text-center text-lg focus:outline-none focus:border-[#00e5a0]"
              placeholder="10.000,00"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setParcial(false)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                !parcial
                  ? "bg-[#00e5a0]/20 text-[#00e5a0] border border-[#00e5a0]/30"
                  : "bg-white/5 text-gray-400 border border-transparent"
              }`}
            >
              Recebeu 100%
            </button>
            <button
              type="button"
              onClick={() => setParcial(true)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                parcial
                  ? "bg-[#ffd166]/20 text-[#ffd166] border border-[#ffd166]/30"
                  : "bg-white/5 text-gray-400 border border-transparent"
              }`}
            >
              Parcial
            </button>
          </div>

          {parcial && (
            <div>
              <label className="block text-xs text-gray-400 mb-1">Valor da entrada (R$)</label>
              <input
                value={valorEntrada}
                onChange={(e) => setValorEntrada(e.target.value)}
                className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2.5 text-sm text-white text-center focus:outline-none focus:border-[#00e5a0]"
                placeholder="5.000,00"
              />
            </div>
          )}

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
              disabled={loading || !valorTotal}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-[#00e5a0] text-[#0a0c10] hover:bg-[#00cc8e] disabled:opacity-50"
            >
              {loading ? "Salvando..." : "Registrar Venda"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
