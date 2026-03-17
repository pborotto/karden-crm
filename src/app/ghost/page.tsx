import AppShell from "@/components/AppShell";
import GhostList from "@/components/GhostList";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function GhostPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <AppShell>
      <div className="h-full flex flex-col">
        <header className="px-6 py-4 border-b border-gray-800/50">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <span>👻</span> Farm de Ghost
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Leads para recuperar — ligue e tente trazer de volta
          </p>
        </header>
        <GhostList session={session} />
      </div>
    </AppShell>
  );
}
