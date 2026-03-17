"use client";

import { useState } from "react";
import type { Lead } from "@/lib/types";

interface Props {
  session: { nome: string; role: string };
  onClose: () => void;
  onCreated: (lead: Lead) => void;
}

export default function NewLeadModal({ session, onClose, onCreated }: Props) {
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [source, setSource] = useState<"trafego" | "indicacao">("trafego");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, whatsapp, email, source }),
    });

    if (res.ok) {
      const lead = await res.json();
      onCreated(lead);
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#141720] border border-gray-800 rounded-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Novo Lead</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Source toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSource("trafego")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                source === "trafego"
                  ? "bg-[#4dabf7]/20 text-[#4dabf7] border border-[#4dabf7]/30"
                  : "bg-white/5 text-gray-400 border border-transparent"
              }`}
            >
              Lead
            </button>
            <button
              type="button"
              onClick={() => setSource("indicacao")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                source === "indicacao"
                  ? "bg-[#ffd166]/20 text-[#ffd166] border border-[#ffd166]/30"
                  : "bg-white/5 text-gray-400 border border-transparent"
              }`}
            >
              Referido
            </button>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Nome *</label>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#00e5a0]"
              placeholder="Nome do lead"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">WhatsApp</label>
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#00e5a0]"
              placeholder="(11) 99999-9999"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0d0f14] border border-gray-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#00e5a0]"
              placeholder="email@exemplo.com"
            />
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
              disabled={loading || !nome}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-[#00e5a0] text-[#0a0c10] hover:bg-[#00cc8e] disabled:opacity-50"
            >
              {loading ? "Criando..." : "Criar Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
