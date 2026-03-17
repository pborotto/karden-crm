"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const VENDEDORES = [
  { id: "pb", nome: "Pedro Borotto" },
  { id: "aa", nome: "Arthur" },
  { id: "tb", nome: "Thiago" },
  { id: "te", nome: "Thiago Eliel" },
  { id: "ds", nome: "Daniel" },
];

export default function LoginPage() {
  const router = useRouter();
  const [vendedorId, setVendedorId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendedorId, pin }),
      });

      if (!res.ok) {
        setError("PIN inválido");
        setLoading(false);
        return;
      }

      router.push("/leads");
    } catch {
      setError("Erro ao conectar");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Karden<span className="text-[#00e5a0]">CRM</span>
          </h1>
          <p className="text-gray-500 mt-2 text-sm">Painel comercial</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">
              Vendedor
            </label>
            <select
              value={vendedorId}
              onChange={(e) => setVendedorId(e.target.value)}
              required
              className="w-full bg-[#141720] border border-gray-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00e5a0] transition-colors"
            >
              <option value="">Selecione...</option>
              {VENDEDORES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">
              PIN
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              required
              maxLength={6}
              className="w-full bg-[#141720] border border-gray-800 rounded-lg px-4 py-3 text-white text-center text-2xl tracking-[0.5em] focus:outline-none focus:border-[#00e5a0] transition-colors"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !vendedorId || !pin}
            className="w-full bg-[#00e5a0] text-[#0a0c10] font-semibold py-3 rounded-lg hover:bg-[#00cc8e] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
