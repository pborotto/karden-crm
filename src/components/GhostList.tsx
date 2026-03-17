"use client";

import { useState, useEffect } from "react";
import type { Lead } from "@/lib/types";

interface Props {
  session: { nome: string; role: string };
}

export default function GhostList({ session }: Props) {
  const [ghosts, setGhosts] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/ghost")
      .then((r) => r.json())
      .then(setGhosts)
      .finally(() => setLoading(false));
  }, []);

  async function recover(id: string) {
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "agendado" }),
    });
    setGhosts((prev) => prev.filter((g) => g.id !== id));
  }

  async function markLost(id: string) {
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "nao" }),
    });
    setGhosts((prev) => prev.filter((g) => g.id !== id));
  }

  if (loading) {
    return <div className="flex-1 flex items-center justify-center text-gray-500">Carregando...</div>;
  }

  if (ghosts.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-600">
        <div className="text-center">
          <div className="text-4xl mb-2">🎉</div>
          <p>Nenhum ghost no momento!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="space-y-3 max-w-2xl">
        {ghosts.map((ghost) => (
          <div
            key={ghost.id}
            className="bg-[#141720] border border-gray-800/50 rounded-lg p-4 flex items-center gap-4"
          >
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-white truncate">{ghost.nome}</h4>
              <div className="flex items-center gap-3 mt-1">
                {ghost.whatsapp && (
                  <a
                    href={`https://wa.me/${ghost.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#00e5a0] hover:underline"
                  >
                    WhatsApp
                  </a>
                )}
                {ghost.motivoPerda && (
                  <span className="text-xs text-gray-500">
                    Motivo: {ghost.motivoPerda}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-600 mt-1">
                {ghost.consultor} — {ghost.dataCriacao ? new Date(ghost.dataCriacao).toLocaleDateString("pt-BR") : ""}
              </p>
            </div>

            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => recover(ghost.id)}
                className="text-xs bg-[#00e5a0]/10 text-[#00e5a0] px-3 py-2 rounded-lg hover:bg-[#00e5a0]/20"
              >
                Recuperar
              </button>
              <button
                onClick={() => markLost(ghost.id)}
                className="text-xs bg-red-500/10 text-red-400 px-3 py-2 rounded-lg hover:bg-red-500/20"
              >
                Perdido
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
