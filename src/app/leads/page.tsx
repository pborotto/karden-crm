import AppShell from "@/components/AppShell";
import KanbanBoard from "@/components/KanbanBoard";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LeadsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <AppShell>
      <div className="h-full flex flex-col">
        <header className="px-6 py-4 border-b border-gray-800/50 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-semibold">Pipeline</h2>
            <p className="text-sm text-gray-500">
              {session.role === "admin" ? "Todos os leads" : `Leads de ${session.nome}`}
            </p>
          </div>
        </header>
        <KanbanBoard session={session} />
      </div>
    </AppShell>
  );
}
