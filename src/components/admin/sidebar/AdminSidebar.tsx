"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  LogOut,
  Layers,
  Menu,
  X,
} from "lucide-react";
import { clearAuthToken, getAdminUser, getAuthToken, AuthAdminUser } from "@/lib/auth";
import { API_URL } from "@/lib/api";
import { prefetchWithCache } from "@/lib/dataCache";

interface AdminSidebarProps {
  onLogout?: () => void;
}

export default function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminName, setAdminName] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const user = getAdminUser<AuthAdminUser>();
    if (user?.name) setAdminName(user.name);
    else if (user?.email) setAdminName(user.email);

    router.prefetch("/admin/dashboard");
    router.prefetch("/admin/lowongan");
    router.prefetch("/admin/calendar");
  }, [router]);

  const menuItems = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Lowongan", href: "/admin/lowongan", icon: Briefcase },
    { label: "Kalender Interview", href: "/admin/calendar", icon: Calendar },
  ];

  function handlePrefetchRoute(href: string) {
    router.prefetch(href);
    const token = getAuthToken();
    if (!token) return;

    if (href === "/admin/dashboard") {
      prefetchWithCache(`${API_URL}/dashboard/admin`, token);
    } else if (href === "/admin/lowongan") {
      prefetchWithCache(`${API_URL}/jobs`, token);
      prefetchWithCache(`${API_URL}/dashboard/admin`, token);
    } else if (href === "/admin/calendar") {
      prefetchWithCache(`${API_URL}/jobs`, token);
      prefetchWithCache(`${API_URL}/interviews`, token);
    }
  }

  function handleLogout() {
    if (onLogout) {
      onLogout();
    } else {
      clearAuthToken();
      router.push("/admin/login");
    }
  }

  const initial = adminName ? adminName.charAt(0).toUpperCase() : "A";

  const renderNavLinks = () => (
    <nav className="space-y-1">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href === "/admin/lowongan" && pathname.startsWith("/admin/jobs")) ||
          (item.href !== "/admin/dashboard" &&
            pathname.startsWith(item.href.split("#")[0]) &&
            !item.href.includes("#"));

        return (
          <Link
            key={item.href}
            href={item.href}
            onMouseEnter={() => handlePrefetchRoute(item.href)}
            onFocus={() => handlePrefetchRoute(item.href)}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-extrabold text-sm shadow-sm shrink-0">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <span className="text-sm font-extrabold text-slate-900 leading-tight block">
              Web Lamaran Kerja
            </span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              Admin Panel
            </span>
          </div>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-64 max-w-[80vw] h-full bg-white flex flex-col justify-between p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-extrabold text-sm shadow-sm">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-extrabold text-slate-900 leading-tight">
                      Web Lamaran
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Admin
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">
                Menu Utama
              </p>

              {renderNavLinks()}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 shrink-0">
                  <span className="text-xs font-bold text-blue-700">{initial}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {adminName || "Admin"}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-0.5 rounded-full bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[9px] font-bold text-blue-700 uppercase tracking-wider">
                    Admin
                  </span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar Akun
              </button>
            </div>
          </div>
        </div>
      )}

      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white h-screen sticky top-0">
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-100">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-extrabold text-sm shadow-sm shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-extrabold text-slate-900 leading-tight truncate">
              Web Lamaran Kerja
            </span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Admin Panel
            </span>
          </div>
        </div>

        <div className="px-4 pt-4 pb-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
            Menu Utama
          </p>
        </div>

        <div className="flex-1 px-3 overflow-y-auto">
          {renderNavLinks()}
        </div>

        <div className="border-t border-slate-100 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 shrink-0">
              <span className="text-xs font-bold text-blue-700">{initial}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {adminName || "Admin"}
              </p>
              <span className="inline-flex items-center gap-1 mt-0.5 rounded-full bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[9px] font-bold text-blue-700 uppercase tracking-wider">
                Admin
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Akun
          </button>
        </div>
      </aside>
    </>
  );
}
