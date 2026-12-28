import React from "react";
import Link from "next/link";
import { UserCheck } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/logo-fps.png"
            alt="Logo FPS"
            className="h-9 w-9 object-contain rounded-lg"
          />
          <span className="text-sm font-extrabold text-slate-900">
            Web Lamaran Kerja
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm font-medium text-slate-600 hover:text-blue-600 transition"
          >
            Lowongan Pekerjaan
          </Link>
          <Link
            href="/admin/login"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-600 transition"
          >
            <UserCheck className="h-4 w-4 text-blue-600" />
            Portal Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
