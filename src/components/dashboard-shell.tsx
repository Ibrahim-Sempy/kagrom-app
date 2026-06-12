"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, KeyRound, LogOut, Menu, Search, X } from "lucide-react";
import { Brand } from "@/components/brand";
import { navigationItems } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type DashboardShellProps = {
  children: ReactNode;
  role: string | null;
  userName: string;
  logoutAction: (formData: FormData) => void | Promise<void>;
  userPermissions?: string[];
};

export function DashboardShell({ children, role, userName, logoutAction, userPermissions = [] }: DashboardShellProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const items = navigationItems.filter((item) => {
    if (role && item.roles.includes(role)) return true;
    if (item.requiredPermissions && userPermissions.length > 0) {
      return item.requiredPermissions.some((perm) => userPermissions.includes(perm));
    }
    return false;
  });

  const sections = Array.from(new Set(items.map((item) => item.section).filter(Boolean)));
  const activeItem = items.find((item) => item.href === pathname);
  const pageTitle = activeItem ? activeItem.label : "Tableau de bord";

  const navLinkClass = (active: boolean) =>
    cn(
      "flex items-center gap-4 px-5 py-4 text-sm font-medium transition rounded-md",
      active
        ? "bg-[color:var(--brand-green)] text-white shadow-[0_14px_30px_rgba(56,91,42,0.35)]"
        : "text-[#9cadc7] hover:bg-[color:var(--brand-green)] hover:text-white",
      isCollapsed && "justify-center px-0"
    );

  const sidebarContent = (
    <>
      {/* Header sidebar */}
      <div className="flex items-center justify-between px-8 py-10">
        {!isCollapsed && <Brand />}
        {/* Desktop: bouton collapse */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn("hidden lg:block text-white/70 hover:text-white transition", isCollapsed && "mx-auto")}
        >
          <Menu className="h-6 w-6" />
        </button>
        {/* Mobile: bouton fermer */}
        <button
          onClick={() => setIsMobileOpen(false)}
          className="lg:hidden ml-auto text-white/70 hover:text-white transition"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="mt-10 space-y-6 flex-1">
        {items
          .filter((item) => item.section === null)
          .map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                onClick={() => setIsMobileOpen(false)}
                className={navLinkClass(pathname === item.href)}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}

        {sections.map((section) => (
          <div key={section} className="border-t border-white/10 pt-6">
            {!isCollapsed && (
              <p className="px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#5d6b87]">
                {section}
              </p>
            )}
            <div className="mt-4 space-y-2">
              {items
                .filter((item) => item.section === section)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={isCollapsed ? item.label : undefined}
                      onClick={() => setIsMobileOpen(false)}
                      className={navLinkClass(pathname === item.href)}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <form action={logoutAction} className="mb-8 px-8">
        <button
          type="submit"
          title={isCollapsed ? "Se déconnecter" : undefined}
          className={cn(
            "flex w-full items-center justify-center gap-2 border border-white/10 bg-white/5 py-4 text-sm font-semibold text-white transition hover:bg-[#385b2a] rounded-md",
            isCollapsed ? "px-0" : "px-5"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Se déconnecter</span>}
        </button>
      </form>
    </>
  );

  return (
    <div className="min-h-screen bg-[#eef3fb]">
      {/* Overlay mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <div
        className={cn(
          "grid min-h-screen w-full transition-[grid-template-columns] duration-300",
          isCollapsed
            ? "lg:grid-cols-[80px_minmax(0,1fr)]"
            : "lg:grid-cols-[280px_minmax(0,1fr)]"
        )}
      >
        {/* ── Sidebar desktop (sticky dans la grille) ── */}
        <aside className="hidden lg:flex flex-col bg-[#162032] text-white h-screen sticky top-0 overflow-y-auto scrollbar-hide">
          {sidebarContent}
        </aside>

        {/* ── Sidebar mobile (drawer fixe) ── */}
        <aside
          className={cn(
            "lg:hidden fixed inset-y-0 left-0 z-50 flex flex-col bg-[#162032] text-white w-[280px] overflow-y-auto scrollbar-hide",
            "transition-transform duration-300 ease-in-out",
            isMobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {sidebarContent}
        </aside>

        {/* ── Contenu principal ── */}
        <div className="min-w-0 flex flex-col h-screen overflow-y-auto">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#dbe4f1] bg-[#f8fbff]/95 px-6 py-6 backdrop-blur">
            <div className="flex items-center gap-3">
              {/* Hamburger visible seulement sur mobile */}
              <button
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden flex h-10 w-10 items-center justify-center text-[#475569] hover:text-[color:var(--brand-green)] transition rounded-md"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-6 w-6" />
              </button>
              <h1 className="text-xl font-bold text-[color:var(--foreground)]">{pageTitle}</h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-3 border border-[#d9e4f2] bg-white px-4 py-3 md:flex md:w-[380px] rounded-md">
                <Search className="h-5 w-5 text-[#94a3b8]" />
                <input
                  aria-label="Recherche globale"
                  placeholder="Rechercher..."
                  className="w-full border-none bg-transparent text-sm outline-none placeholder:text-[#94a3b8]"
                />
              </div>
              <Link
                href="/dashboard/change-password"
                title="Changer le mot de passe"
                className="flex h-12 w-12 shrink-0 items-center justify-center bg-white text-[#475569] shadow-[0_12px_24px_rgba(148,163,184,0.12)] rounded-md hover:text-[color:var(--brand-green)] transition"
              >
                <KeyRound className="h-5 w-5" />
              </Link>
              <button className="flex h-12 w-12 shrink-0 items-center justify-center bg-white text-[#475569] shadow-[0_12px_24px_rgba(148,163,184,0.12)] rounded-md">
                <Bell className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-4 bg-white px-5 py-3 shadow-[0_12px_24px_rgba(148,163,184,0.12)] rounded-md shrink-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[color:var(--brand-green)] text-sm font-bold text-white rounded-md">
                  {userName
                    .split(" ")
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join("")}
                </div>
                <div className="hidden sm:block">
                  <p className="text-base font-semibold text-[#0f172a]">{userName}</p>
                  <p className="text-sm text-[#64748b]">{role}</p>
                </div>
              </div>
            </div>
          </header>

          <main className="px-4 py-6 sm:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
