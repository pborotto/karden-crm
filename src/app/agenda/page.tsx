import AppShell from "@/components/AppShell";
import AgendaView from "@/components/AgendaView";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AgendaPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <AppShell>
      <div className="h-full flex flex-col">
        <header className="px-6 py-4 border-b border-gray-800/50">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <span>📅</span> Agenda
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Reunioes agendadas da semana
          </p>
        </header>
        <AgendaView session={session} />
      </div>
    </AppShell>
  );
}
