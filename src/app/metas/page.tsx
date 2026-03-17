import AppShell from "@/components/AppShell";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function MetasPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/leads");

  return (
    <AppShell>
      <div className="h-full flex flex-col">
        <header className="px-6 py-4 border-b border-gray-800/50">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <span>🎯</span> Metas
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Definir metas semanais e mensais por vendedor
          </p>
        </header>
        <div className="flex-1 flex items-center justify-center text-gray-600">
          <p>Em breve — metas serao configuradas aqui</p>
        </div>
      </div>
    </AppShell>
  );
}
