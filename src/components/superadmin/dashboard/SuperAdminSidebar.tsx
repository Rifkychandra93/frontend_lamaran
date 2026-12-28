"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Calendar,
  LogOut,
  Activity,
  Layers,
} from "lucide-react";
import { clearAuthToken, getAdminUser, getAuthToken, AuthAdminUser } from "@/lib/auth";
import { API_URL } from "@/lib/api";
import { prefetchWithCache } from "@/lib/dataCache";

interface SuperAdminSidebarProps {
  onLogout?: () => void;
}

export default function SuperAdminSidebar({ onLogout }: SuperAdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminName, setAdminName] = useState<string>("");

  useEffect(() => {
    const user = getAdminUser<AuthAdminUser>();
    if (user?.name) setAdminName(user.name);
    else if (user?.email) setAdminName(user.email);

    router.prefetch("/superadmin/dashboard");
    router.prefetch("/superadmin/users");
    router.prefetch("/superadmin/jobs");
    router.prefetch("/superadmin/calendar");
    router.prefetch("/superadmin/audit");
  }, [router]);

  const menuItems = [
    { label: "Dashboard", href: "/superadmin/dashboard", icon: LayoutDashboard },
    { label: "Kelola Pengguna", href: "/superadmin/users", icon: Users },
    { label: "Kelola Lowongan", href: "/superadmin/jobs", icon: Briefcase },
    { label: "Kalender Interview", href: "/superadmin/calendar", icon: Calendar },
    { label: "Audit Sistem", href: "/superadmin/audit", icon: Activity },
  ];

  function handlePrefetchRoute(href: string) {
    router.prefetch(href);
    const token = getAuthToken();
    if (!token) return;

    if (href === "/superadmin/dashboard" || href === "/superadmin/audit") {
      prefetchWithCache(`${API_URL}/dashboard/super-admin`, token);
    } else if (href === "/superadmin/users") {
      prefetchWithCache(`${API_URL}/auth/admins`, token);
    } else if (href === "/superadmin/jobs") {
      prefetchWithCache(`${API_URL}/jobs`, token);
    } else if (href === "/superadmin/calendar") {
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

  const initial = adminName ? adminName.charAt(0).toUpperCase() : "S";

  return (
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
            Super Admin
          </span>
        </div>
      </div>

      <div className="px-4 pt-4 pb-2">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
          Menu Super Admin
        </p>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/superadmin/dashboard" &&
              pathname.startsWith(item.href.split("#")[0]) &&
              !item.href.includes("#"));

          return (
            <Link
              key={item.href}
              href={item.href}
              onMouseEnter={() => handlePrefetchRoute(item.href)}
              onFocus={() => handlePrefetchRoute(item.href)}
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

      <div className="border-t border-slate-100 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 shrink-0">
            <span className="text-xs font-bold text-blue-700">{initial}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate">
              {adminName || "Super Admin"}
            </p>
            <span className="inline-flex items-center gap-1 mt-0.5 rounded-full bg-purple-50 border border-purple-200 px-1.5 py-0.5 text-[9px] font-bold text-purple-700 uppercase tracking-wider">
              Super Admin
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
  );
}