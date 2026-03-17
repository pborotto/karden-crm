"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/leads", label: "Pipeline", icon: "📊" },
  { href: "/agenda", label: "Agenda", icon: "📅" },
  { href: "/ghost", label: "Ghost", icon: "👻" },
  { href: "/metas", label: "Metas", icon: "🎯", adminOnly: true },
];

export default function Sidebar({
  session,
}: {
  session: { nome: string; role: string; vendedorId: string };
}) {
  const pathname = usePathname();
  const router = useRouter();

  const initials = session.nome
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  async function handleLogout() {
    await fetch("/api/auth/login", { method: "DELETE" });
    document.cookie = "session=; path=/; max-age=0";
    router.push("/login");
  }

  return (
    <aside className="w-16 lg:w-56 bg-[#0d0f14] border-r border-gray-800/50 flex flex-col h-screen shrink-0">
      {/* Logo */}
      <div className="p-4 border-b border-gray-800/50">
        <h1 className="text-lg font-bold tracking-tight hidden lg:block">
          Karden<span className="text-[#00e5a0]">CRM</span>
        </h1>
        <span className="text-[#00e5a0] font-bold text-lg lg:hidden block text-center">K</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          if (item.adminOnly && session.role !== "admin") return null;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-[#00e5a0]/10 text-[#00e5a0]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-gray-800/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#00e5a0]/20 text-[#00e5a0] flex items-center justify-center text-xs font-bold shrink-0">
            {initials}
          </div>
          <div className="hidden lg:block flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{session.nome}</p>
            <p className="text-xs text-gray-500">{session.role === "admin" ? "Admin" : "Closer"}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-2 w-full text-xs text-gray-500 hover:text-red-400 transition-colors hidden lg:block text-left"
        >
          Sair
        </button>
      </div>
    </aside>
  );
}
