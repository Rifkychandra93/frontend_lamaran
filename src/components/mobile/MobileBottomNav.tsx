"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Briefcase, Calendar, Users, Activity } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const TAB_ROUTES = [
  "/mobile/dashboard",
  "/mobile/jobs",
  "/mobile/interviews",
  "/mobile/users",
  "/mobile/audit",
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, token } = useAuth();

  if (!token || !user || !TAB_ROUTES.includes(pathname)) {
    return null;
  }

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  const items = [
    { href: "/mobile/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/mobile/jobs", label: "Lowongan", icon: Briefcase },
    { href: "/mobile/interviews", label: "Interview", icon: Calendar },
    ...(isSuperAdmin
      ? [
          { href: "/mobile/users", label: "Pengguna", icon: Users },
          { href: "/mobile/audit", label: "Audit", icon: Activity },
        ]
      : []),
  ];

  return (
    <nav className="fixed bottom-3.5 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[444px] z-40">
      <div className="rounded-[16px] border border-[#0F172A]/10 bg-white/85 backdrop-blur-md shadow-[0_8px_24px_rgba(15,23,42,0.10)] px-1.5 py-1.5 flex items-center justify-around">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex-1 flex flex-col items-center justify-center py-0.5 rounded-[10px]"
            >
              <div
                className={`w-[42px] h-[28px] rounded-[10px] flex items-center justify-center transition-colors ${
                  active ? "bg-[#2563EB]/15 text-[#2563EB]" : "text-[#0F172A]"
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
              </div>
              <span
                className={`text-[10px] font-bold mt-0.5 ${
                  active ? "text-[#2563EB]" : "text-[#0F172A]"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
