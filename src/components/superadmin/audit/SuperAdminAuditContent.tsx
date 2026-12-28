"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Calendar,
  Briefcase,
  FileText,
  UserPlus,
  Activity,
} from "lucide-react";
import SuperAdminSidebar from "@/components/superadmin/dashboard/SuperAdminSidebar";
import Alert from "@/components/shared/Alert";
import { TableRowsSkeleton } from "@/components/shared/Skeleton";
import { getAuthToken, clearAuthToken, getAdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData } from "@/lib/dataCache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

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

export default function SuperAdminAuditContent() {
  const router = useRouter();
  const dashboardUrl = `${API_URL}/dashboard/super-admin`;

  const [logs, setLogs] = useState<AuditLogItem[]>(() => {
    const cached = getCachedData<{ data?: { auditLogs?: AuditLogItem[] } }>(
      dashboardUrl,
      getAuthToken()
    );
    return cached?.data?.auditLogs || [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    return !getCachedData(dashboardUrl, getAuthToken());
  });
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterAction, setFilterAction] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  async function fetchAuditLogs(forceRefresh = false) {
    try {
      const token = getAuthToken();
      if (!token) {
        router.push("/admin/login");
        return;
      }

      const hasCached = Boolean(getCachedData(dashboardUrl, token));
      if (hasCached) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const result = await fetchWithCache<{ data?: { auditLogs?: AuditLogItem[] } }>(
        dashboardUrl,
        { token, force: forceRefresh }
      );

      setLogs(result.data?.auditLogs || []);
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 403) {
        router.replace("/admin/dashboard");
        return;
      }
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data audit log"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const role = getAdminRole();
    if (role && role !== "SUPER_ADMIN") {
      router.replace("/admin/dashboard");
      return;
    }
    const token = getAuthToken();
    fetchAuditLogs(Boolean(getCachedData(dashboardUrl, token)));
  }, [router]);

  function handleLogout() {
    clearAuthToken();
    router.push("/admin/login");
  }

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

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.adminName.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      (log.targetName && log.targetName.toLowerCase().includes(search.toLowerCase())) ||
      log.action.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filterAction === "ALL" || log.action === filterAction;

    return matchesSearch && matchesFilter;
  });

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  function handleSearchChange(val: string) {
    setSearch(val);
    setCurrentPage(1);
  }

  function handleFilterChange(val: string) {
    setFilterAction(val);
    setCurrentPage(1);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <SuperAdminSidebar onLogout={handleLogout} />

      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Audit Log & Aktivitas Sistem
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Pencatatan lengkap seluruh aktivitas administratif, interview, seleksi, dan perubahan data secara terperinci.
              </p>
            </div>

            <button
              onClick={() => fetchAuditLogs(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 transition cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh Data
            </button>
          </div>

          {error && <Alert type="error" message={error} />}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex items-center min-w-[240px] flex-1 max-w-md">
                <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Cari aktivitas, admin, atau objek..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="relative flex items-center">
                <Filter className="absolute left-3 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                <select
                  value={filterAction}
                  onChange={(e) => handleFilterChange(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-600 focus:bg-white"
                >
                  <option value="ALL">Semua Aksi</option>
                  <option value="UPDATE_STATUS">Ubah Status</option>
                  <option value="SCHEDULE_INTERVIEW">Interview</option>
                  <option value="CREATE_JOB">Buat Lowongan</option>
                  <option value="PARSE_CV">AI Parse</option>
                  <option value="INVITE_ADMIN">Undang Admin</option>
                </select>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Total: <span className="font-bold text-slate-800">{filteredLogs.length}</span> aktivitas tercatat
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Waktu</th>
                    <th className="py-3.5 px-4">Admin / Aktor</th>
                    <th className="py-3.5 px-4">Tipe Aksi</th>
                    <th className="py-3.5 px-4">Target Objek</th>
                    <th className="py-3.5 px-4">Detail Aktivitas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && logs.length === 0 ? (
                    <TableRowsSkeleton rows={6} cols={5} />
                  ) : currentLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">
                        {search || filterAction !== "ALL"
                          ? "Tidak ada audit log yang sesuai dengan filter pencarian."
                          : "Belum ada rekaman audit log sistem."}
                      </td>
                    </tr>
                  ) : (
                    currentLogs.map((log) => {
                      const meta = getActionMeta(log.action);
                      const ActionIcon = meta.icon;

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/75 transition">
                          <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 font-medium">
                            {formatDate(log.createdAt)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{log.adminName}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                  log.adminRole === "SUPER_ADMIN"
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {log.adminRole === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block">{log.adminEmail}</span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${meta.bg}`}
                            >
                              <ActionIcon className="h-3 w-3 shrink-0" />
                              {meta.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-slate-700">
                            {log.targetName || log.targetType || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 max-w-lg leading-relaxed">
                            {log.details}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {filteredLogs.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 border-t border-slate-100 bg-slate-50/50 text-xs">
                <div className="text-slate-500">
                  Menampilkan{" "}
                  <span className="font-semibold text-slate-800">
                    {startIndex + 1}
                  </span>{" "}
                  –{" "}
                  <span className="font-semibold text-slate-800">
                    {Math.min(startIndex + itemsPerPage, filteredLogs.length)}
                  </span>{" "}
                  dari{" "}
                  <span className="font-semibold text-slate-800">
                    {filteredLogs.length}
                  </span>{" "}
                  aktivitas
                </div>

                <div className="flex items-center gap-1.5 self-center sm:self-auto">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Sebelumnya
                  </button>

                  <div className="flex items-center gap-1 px-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-7 w-7 rounded-lg text-xs font-bold transition cursor-pointer ${
                          currentPage === page
                            ? "bg-blue-600 text-white shadow-xs"
                            : "text-slate-600 hover:bg-slate-200/60"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
                  >
                    Selanjutnya
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
