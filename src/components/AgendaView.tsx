"use client";

import { useState, useEffect } from "react";
import type { Lead } from "@/lib/types";

interface Props {
  session: { nome: string; role: string };
}

const DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex"];

export default function AgendaView({ session }: Props) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leads")
      .then((r) => r.json())
      .then((data: Lead[]) => {
        setLeads(data.filter((l) => l.stage === "agendado" && l.dataReuniao));
      })
      .finally(() => setLoading(false));
  }, []);

  // Group by day of week
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const weekDays = DAYS.map((label, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];

    const dayLeads = leads.filter((l) => l.dataReuniao?.startsWith(dateStr));

    return { label, date, dateStr, leads: dayLeads };
  });

  if (loading) {
    return <div className="flex-1 flex items-center justify-center text-gray-500">Carregando...</div>;
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="grid grid-cols-5 gap-3 h-full min-h-[400px]">
        {weekDays.map((day) => {
          const isToday = day.dateStr === today.toISOString().split("T")[0];
          return (
            <div
              key={day.dateStr}
              className={`flex flex-col rounded-xl border ${
                isToday ? "border-[#00e5a0]/30 bg-[#00e5a0]/5" : "border-gray-800/30 bg-[#0d0f14]"
              }`}
            >
              <div className="px-3 py-2 border-b border-gray-800/30 text-center">
                <span className={`text-sm font-medium ${isToday ? "text-[#00e5a0]" : "text-gray-400"}`}>
                  {day.label}
                </span>
                <span className="text-xs text-gray-600 block">
                  {day.date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                </span>
              </div>
              <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                {day.leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-[#141720] border border-gray-800/50 rounded-lg p-2"
                  >
                    <p className="text-xs font-medium text-white truncate">{lead.nome}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {lead.dataReuniao?.split("T")[1]?.slice(0, 5) || ""}
                    </p>
                    {lead.consultor && (
                      <span className="text-[10px] text-gray-600">{lead.consultor.split(" ")[0]}</span>
                    )}
                  </div>
                ))}
                {day.leads.length === 0 && (
                  <div className="text-center py-4 text-gray-700 text-xs">—</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
