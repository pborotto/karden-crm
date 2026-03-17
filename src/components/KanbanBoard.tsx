"use client";

import { useState, useEffect, useCallback } from "react";
import type { Lead, Stage } from "@/lib/types";
import { PIPELINE_COLUMNS, STAGES } from "@/lib/types";
import LeadCard from "./LeadCard";
import NewLeadModal from "./NewLeadModal";
import SaleModal from "./SaleModal";
import LostModal from "./LostModal";
import LeadDetail from "./LeadDetail";

interface Props {
  session: { vendedorId: string; nome: string; role: string };
}

export default function KanbanBoard({ session }: Props) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<Stage | null>(null);
  const [showNewLead, setShowNewLead] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [saleTarget, setSaleTarget] = useState<Lead | null>(null);
  const [lostTarget, setLostTarget] = useState<Lead | null>(null);
  const [filterCloser, setFilterCloser] = useState<string>("");

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/leads");
      if (res.ok) {
        const data = await res.json();
        setLeads(Array.isArray(data) ? data : []);
      } else {
        console.error("Failed to fetch leads:", res.status);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  async function moveToStage(leadId: string, newStage: Stage) {
    // Optimistic update
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: newStage } : l))
    );

    await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    });
  }

  function handleDragStart(leadId: string) {
    setDragging(leadId);
  }

  function handleDragOver(e: React.DragEvent, stage: Stage) {
    e.preventDefault();
    setDragOver(stage);
  }

  function handleDrop(stage: Stage) {
    if (dragging) {
      const lead = leads.find((l) => l.id === dragging);
      if (lead) {
        if (stage === "venda") {
          setSaleTarget(lead);
        } else {
          moveToStage(dragging, stage);
        }
      }
    }
    setDragging(null);
    setDragOver(null);
  }

  function handleAction(lead: Lead, action: string) {
    switch (action) {
      case "venda":
        setSaleTarget(lead);
        break;
      case "ghost":
      case "nao":
        setLostTarget(lead);
        break;
      case "reuniao":
        moveToStage(lead.id, "reuniao");
        break;
      default:
        break;
    }
  }

  const filteredLeads = filterCloser
    ? leads.filter((l) => l.consultor === filterCloser)
    : leads;

  const closers = [...new Set(leads.map((l) => l.consultor).filter(Boolean))];

  // Group leads: "lead" and "referido" share the first column
  function getColumnLeads(stage: Stage): Lead[] {
    if (stage === "lead") {
      return filteredLeads.filter((l) => l.stage === "lead" || l.stage === "referido");
    }
    return filteredLeads.filter((l) => l.stage === stage);
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-500">Carregando leads...</div>
      </div>
    );
  }

  return (
    <>
      {/* Toolbar */}
      <div className="px-6 py-3 flex items-center gap-3 border-b border-gray-800/30 shrink-0">
        <button
          onClick={() => setShowNewLead(true)}
          className="bg-[#00e5a0] text-[#0a0c10] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#00cc8e] transition-colors"
        >
          + Novo Lead
        </button>

        {session.role === "admin" && closers.length > 0 && (
          <select
            value={filterCloser}
            onChange={(e) => setFilterCloser(e.target.value)}
            className="bg-[#141720] border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300"
          >
            <option value="">Todos os closers</option>
            {closers.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        )}

        <span className="text-xs text-gray-600 ml-auto">
          {filteredLeads.length} leads
        </span>
      </div>

      {/* Kanban */}
      <div className="flex-1 overflow-x-auto p-4">
        <div className="flex gap-3 h-full min-w-max">
          {PIPELINE_COLUMNS.map((stage) => {
            const stageInfo = STAGES.find((s) => s.key === stage)!;
            const columnLeads = getColumnLeads(stage);
            const isOver = dragOver === stage;

            return (
              <div
                key={stage}
                className={`w-72 flex flex-col bg-[#0d0f14] rounded-xl border transition-colors ${
                  isOver
                    ? "border-[#00e5a0]/50 bg-[#00e5a0]/5"
                    : "border-gray-800/30"
                }`}
                onDragOver={(e) => handleDragOver(e, stage)}
                onDragLeave={() => setDragOver(null)}
                onDrop={() => handleDrop(stage)}
              >
                {/* Column header */}
                <div className="px-3 py-3 border-b border-gray-800/30 flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: stageInfo.color }}
                  />
                  <span className="text-sm font-medium text-gray-300">
                    {stage === "lead" ? "Lead / Referido" : stageInfo.label}
                  </span>
                  <span className="text-xs text-gray-600 ml-auto">
                    {columnLeads.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {columnLeads.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      onDragStart={() => handleDragStart(lead.id)}
                      onClick={() => setSelectedLead(lead)}
                      onAction={(action) => handleAction(lead, action)}
                    />
                  ))}
                  {columnLeads.length === 0 && (
                    <div className="text-center py-8 text-gray-700 text-xs">
                      Nenhum lead
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modals */}
      {showNewLead && (
        <NewLeadModal
          session={session}
          onClose={() => setShowNewLead(false)}
          onCreated={(lead) => {
            setLeads((prev) => [lead, ...prev]);
            setShowNewLead(false);
          }}
        />
      )}

      {selectedLead && (
        <LeadDetail
          lead={selectedLead}
          session={session}
          onClose={() => setSelectedLead(null)}
          onUpdate={(updated) => {
            setLeads((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
            setSelectedLead(updated);
          }}
          onAction={(action) => {
            handleAction(selectedLead, action);
            setSelectedLead(null);
          }}
        />
      )}

      {saleTarget && (
        <SaleModal
          lead={saleTarget}
          onClose={() => setSaleTarget(null)}
          onSold={(updated) => {
            setLeads((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
            setSaleTarget(null);
          }}
        />
      )}

      {lostTarget && (
        <LostModal
          lead={lostTarget}
          onClose={() => setLostTarget(null)}
          onLost={(updated) => {
            setLeads((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
            setLostTarget(null);
          }}
        />
      )}
    </>
  );
}
