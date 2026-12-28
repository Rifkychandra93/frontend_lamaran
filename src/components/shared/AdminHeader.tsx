"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X, LayoutDashboard, Users, Calendar } from "lucide-react";
import { getAuthToken, getAdminRole, AdminRole } from "@/lib/auth";
import ConfirmModal from "@/components/shared/ConfirmModal";

interface AdminHeaderProps {
  onLogout: () => void;
}

export default function AdminHeader({ onLogout }: AdminHeaderProps) {
  const pathname = usePathname();
  const [adminName, setAdminName] = useState<string>("");
  const [role, setRole] = useState<AdminRole | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const allLinks = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, roles: ["ADMIN"] },
    { label: "Monitoring", href: "/superadmin/dashboard", icon: LayoutDashboard, roles: ["SUPER_ADMIN"] },
    { label: "Kalender", href: "/admin/calendar", icon: Calendar, roles: ["ADMIN", "SUPER_ADMIN"] },
    { label: "Pengguna", href: "/superadmin/users", icon: Users, roles: ["SUPER_ADMIN"] },
  ];

  const navLinks = allLinks.filter((link) => {
    if (!role) return link.href === "/admin/dashboard";
    return link.roles.includes(role);
  });

  const activeIndex = navLinks.findIndex((link) => {
    return (
      pathname === link.href ||
      (link.href !== "/admin/dashboard" && pathname.startsWith(link.href))
    );
  });

  useEffect(() => {
    if (navRef.current) {
      const activeIdx = activeIndex >= 0 ? activeIndex : 0;
      const targetLink = navRef.current.children[activeIdx + 1] as HTMLElement;
      if (targetLink) {
        setPillStyle({
          left: targetLink.offsetLeft,
          width: targetLink.offsetWidth,
          opacity: 1,
        });
      }
    }
  }, [pathname, activeIndex, role]);

  useEffect(() => {
    try {
      setRole(getAdminRole());

      const savedUser =
        localStorage.getItem("adminUser") ||
        sessionStorage.getItem("adminUser") ||
        localStorage.getItem("user");
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.name) {
          setAdminName(parsed.name);
          return;
        } else if (parsed.email) {
          setAdminName(parsed.email);
          return;
        }
      }

      const token = getAuthToken();
      if (token) {
        const payloadBase64 = token.split(".")[1];
        if (payloadBase64) {
          const decoded = JSON.parse(atob(payloadBase64));
          if (decoded.email) {
            setAdminName(decoded.email);
            return;
          }
        }
      }
    } catch (e) {
      console.error("Gagal membaca nama admin:", e);
    }
  }, []);

  const initialLetter = adminName ? adminName.charAt(0).toUpperCase() : "A";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md shadow-2xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-extrabold text-sm shadow-sm shrink-0">
            {initialLetter}
          </div>
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-bold text-slate-900 leading-tight truncate max-w-[120px] sm:max-w-[170px]">
              {adminName || "Admin"}
            </span>
            {role && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
              </span>
            )}
          </div>
        </div>

        <nav
          ref={navRef}
          className="hidden md:relative md:flex items-center rounded-2xl bg-slate-100/80 p-1.5 border border-slate-200/60 shadow-2xs"
        >
          <div
            className="absolute top-1.5 bottom-1.5 rounded-xl bg-blue-600 shadow-sm transition-all duration-300 cubic-bezier(0.4, 0, 0.2, 1)"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          {navLinks.map((link, idx) => {
            const isActive = activeIndex === idx;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative z-10 rounded-xl px-5 py-2 text-sm font-semibold transition-colors duration-200 ${
                  isActive
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center justify-end">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            suppressHydrationWarning
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>

        <div className="flex items-center md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 animate-in slide-in-from-top duration-200 shadow-lg">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/admin/dashboard" && pathname.startsWith(link.href));
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}

          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setShowLogoutConfirm(true);
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-100 transition"
            >
              <LogOut className="h-4 w-4" />
              Keluar dari Admin
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        show={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          onLogout();
        }}
        title="Keluar dari Admin?"
        message="Yakin ingin keluar?"
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        variant="primary"
      />
    </header>
  );
}