"use client";

import Link from "next/link";
import { BrandAvatar } from "@/components/BrandAvatar";
import { InstallAppButton } from "@/components/InstallAppButton";
import { LocalizedContent, useLanguage } from "@/components/LanguageProvider";
import { usePathname, useRouter } from "next/navigation";

type NavItem = { href: string; label: string; ownerOnly?: boolean; icon?: "settings" };

function SettingsIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M9.4 2.6a1.8 1.8 0 0 1 5.2 0l.6 1.5c.35.12.68.27 1 .45l1.5-.55a1.8 1.8 0 0 1 2.25 2.25l-.55 1.5c.18.32.33.65.45 1l1.59.6a1.8 1.8 0 0 1 0 5.2l-1.59.6c-.12.35-.27.68-.45 1l.55 1.5A1.8 1.8 0 0 1 17.7 21.3l-1.5-.55c-.32.18-.65.33-1 .45l-.6 1.59a1.8 1.8 0 0 1-5.2 0l-.6-1.59c-.35-.12-.68-.27-1-.45l-1.5.55A1.8 1.8 0 0 1 4.05 19l.55-1.5c-.18-.32-.33-.65-.45-1l-1.59-.6a1.8 1.8 0 0 1 0-5.2l1.59-.6c.12-.35.27-.68.45-1L4.05 7.6A1.8 1.8 0 0 1 6.3 5.35l1.5.55c.32-.18.65-.33 1-.45l.6-1.5Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12" r="5.1" fill="none" stroke="var(--icon-cutout, white)" strokeWidth="2.4" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", ownerOnly: true },
  { href: "/sales/new", label: "New Sale" },
  { href: "/products", label: "Products" },
  { href: "/purchases", label: "Purchases" },
  { href: "/debts", label: "Customer debts", ownerOnly: true },
  { href: "/reports", label: "Reports", ownerOnly: true },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export function AppShell({
  role,
  name,
  shopName,
  children,
}: {
  role: "OWNER" | "EMPLOYEE";
  name: string;
  shopName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const items = NAV_ITEMS.filter((item) => !item.ownerOnly || role === "OWNER");

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile top bar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-brand text-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <BrandAvatar size={32} />
          <div>
            <p className="font-bold leading-tight">DukaSmart</p>
            <p className="text-[11px] text-teal-100 leading-tight">{shopName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleLogout}
            className="text-xs bg-white/15 px-3 py-1.5 rounded-lg"
          >
            {t("Logout")}
          </button>
        </div>
      </header>

      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex md:flex-col md:w-56 bg-brand-dark text-white px-4 py-6 shrink-0">
        <div className="mb-8 flex items-center gap-2">
          <BrandAvatar />
          <div>
            <p className="text-lg font-bold">DukaSmart</p>
            <p className="text-xs text-teal-100">{shopName}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                pathname.startsWith(item.href)
                  ? "bg-white/15 font-medium"
                  : "hover:bg-white/10 text-teal-50"
              }`}
            >
              {item.icon === "settings" && <SettingsIcon className="mr-2 inline-block h-4 w-4 align-[-0.125em]" />}
              {t(item.label)}
            </Link>
          ))}
        </nav>
        <div className="mb-4">
          <InstallAppButton />
        </div>
        <div className="pt-4 border-t border-white/10">
          <p className="text-xs text-teal-100 mb-2">
            {name} · {t(role === "OWNER" ? "Owner" : "Employee")}
          </p>
          <button
            onClick={handleLogout}
            className="text-xs bg-white/10 hover:bg-white/20 w-full text-left px-3 py-2 rounded-lg"
          >
            {t("Logout")}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 pb-20 md:pb-6"><LocalizedContent>{children}</LocalizedContent></main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-start overflow-x-auto py-2 z-10">
        <InstallAppButton compact />
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`shrink-0 whitespace-nowrap text-[11px] px-3 py-1 rounded-lg ${
              pathname.startsWith(item.href)
                ? "text-brand font-semibold"
                : "text-slate-500"
            }`}
          >
            {item.icon === "settings" && <SettingsIcon className="mr-1 inline-block h-3.5 w-3.5 align-[-0.125em]" />}
            {t(item.label)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
