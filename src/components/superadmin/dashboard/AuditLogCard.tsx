"use client";

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import { prefetchWithCache } from "@/lib/dataCache";
import {
  ShieldCheck,
  Activity,
  UserCheck,
  Calendar,
  Briefcase,
  FileText,
  UserPlus,
  ArrowRight,
} from "lucide-react";

export interface AuditLogItem {
  id: string;
  adminId?: string | null;
  adminName: string;
  adminEmail: string;
  adminRole: "ADMIN" | "SUPER_ADMIN";
  action: string;
  targetType: string;
  targetName?: string | null;
  details: string;
  ipAddress?: string | null;
  createdAt: string;
}

interface Props {
  logs: AuditLogItem[];
  limit?: number;
}

export default function AuditLogCard({ logs, limit = 5 }: Props) {
  const router = useRouter();
  const displayLogs = limit ? logs.slice(0, limit) : logs;

  function getActionMeta(action: string) {
    switch (action.toUpperCase()) {
      case "CREATE_JOB":
        return {
          label: "Buat Lowongan",
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: Briefcase,
        };
      case "UPDATE_STATUS":
        return {
          label: "Ubah Status",
          bg: "bg-blue-50 text-blue-700 border-blue-200",
          icon: UserCheck,
        };
      case "SCHEDULE_INTERVIEW":
        return {
          label: "Jadwal Interview",
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          icon: Calendar,
        };
      case "PARSE_CV":
        return {
          label: "AI Parsing CV",
          bg: "bg-purple-50 text-purple-700 border-purple-200",
          icon: FileText,
        };
      case "INVITE_ADMIN":
        return {
          label: "Undang Admin",
          bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
          icon: UserPlus,
        };
      default:
        return {
          label: action,
          bg: "bg-slate-100 text-slate-700 border-slate-200",
          icon: Activity,
        };
    }
  }

  function formatDate(iso: string) {
    try {
      const date = new Date(iso);
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  return (
    <div id="audit" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
              Aktivitas Sistem Terkini
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Ringkasan 5 aktivitas administratif dan rekaman audit sistem terakhir.
          </p>
        </div>

        <Link
          href="/superadmin/audit"
          onMouseEnter={() => {
            router.prefetch("/superadmin/audit");
            const token = getAuthToken();
            if (token) prefetchWithCache(`${API_URL}/dashboard/super-admin`, token);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-blue-600 transition self-start sm:self-auto cursor-pointer"
        >
          Lihat Semua Audit Log
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-2.5 px-4">Waktu</th>
              <th className="py-2.5 px-4">Admin</th>
              <th className="py-2.5 px-4">Aksi</th>
              <th className="py-2.5 px-4">Target Objek</th>
              <th className="py-2.5 px-4">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400 text-xs">
                  Belum ada rekaman audit log.
                </td>
              </tr>
            ) : (
              displayLogs.map((log) => {
                const meta = getActionMeta(log.action);
                const ActionIcon = meta.icon;

                return (
                  <tr key={log.id} className="hover:bg-slate-50/75 transition">
                    <td className="py-2.5 px-4 whitespace-nowrap text-slate-500 font-medium text-[11px]">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800">{log.adminName}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider ${
                            log.adminRole === "SUPER_ADMIN"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {log.adminRole === "SUPER_ADMIN" ? "Super" : "Admin"}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${meta.bg}`}
                      >
                        <ActionIcon className="h-2.5 w-2.5 shrink-0" />
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap font-semibold text-slate-700 text-xs">
                      {log.targetName || log.targetType || "—"}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 max-w-sm truncate text-xs" title={log.details}>
                      {log.details}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
