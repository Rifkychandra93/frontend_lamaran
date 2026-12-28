"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, UserPlus, Shield, Users, RefreshCw } from "lucide-react";
import SuperAdminSidebar from "@/components/superadmin/dashboard/SuperAdminSidebar";
import Alert from "@/components/shared/Alert";
import InviteModal from "@/components/admin/users/InviteModal";
import ConfirmModal from "@/components/shared/ConfirmModal";
import { TableRowsSkeleton } from "@/components/shared/Skeleton";
import { getAuthToken, clearAuthToken, getAdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData, invalidateCache } from "@/lib/dataCache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
  isVerified: boolean;
  createdAt: string;
}

export default function SuperAdminUsersContent() {
  const router = useRouter();
  const adminsUrl = `${API_URL}/auth/admins`;

  const [admins, setAdmins] = useState<AdminUser[]>(() => {
    const cached = getCachedData<{ data?: AdminUser[] }>(adminsUrl, getAuthToken());
    return cached?.data || [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    return !getCachedData(adminsUrl, getAuthToken());
  });
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [targetDeleteAdmin, setTargetDeleteAdmin] = useState<AdminUser | null>(null);

  async function fetchAdmins(forceRefresh = false) {
    try {
      const token = getAuthToken();

      if (!token) {
        router.push("/admin/login");
        return;
      }

      const hasCached = Boolean(getCachedData(adminsUrl, token));
      if (hasCached) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const result = await fetchWithCache<{ data?: AdminUser[] }>(adminsUrl, {
        token,
        force: forceRefresh,
      });

      setAdmins(result.data || []);
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 403) {
        router.replace("/admin/dashboard");
        return;
      }
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data"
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
    fetchAdmins(Boolean(getCachedData(adminsUrl, token)));
  }, [router]);

  async function handleDeleteConfirm() {
    if (!targetDeleteAdmin) return;

    try {
      setDeletingId(targetDeleteAdmin.id);
      setError("");
      setSuccessMsg("");

      const token = getAuthToken();

      const response = await fetch(
        `${API_URL}/auth/admins/${targetDeleteAdmin.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus admin");
      }

      setSuccessMsg(result.message || "Admin berhasil dihapus");
      setTargetDeleteAdmin(null);
      invalidateCache("/auth/admins");
      invalidateCache("/dashboard");
      await fetchAdmins(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus admin");
    } finally {
      setDeletingId(null);
    }
  }

  function handleLogout() {
    clearAuthToken();
    router.push("/admin/login");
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
                  Kelola Pengguna
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Kelola hak akses administrator dan undang tim recruiter baru ke sistem.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => fetchAdmins(true)}
                disabled={loading || refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 transition cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                Refresh
              </button>

              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Undang Admin Baru
              </button>
            </div>
          </div>

          {successMsg && (
            <Alert
              type="success"
              message={successMsg}
            />
          )}

          {error && (
            <Alert type="error" message={error} />
          )}

          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Nama Lengkap</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role Hak Akses</th>
                    <th className="py-3 px-4">Status Akun</th>
                    <th className="py-3 px-4">Tanggal Dibuat</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && admins.length === 0 ? (
                    <TableRowsSkeleton rows={5} cols={6} />
                  ) : admins.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        Belum ada data admin terdaftar.
                      </td>
                    </tr>
                  ) : (
                    admins.map((adm) => (
                      <tr key={adm.id} className="hover:bg-slate-50/75 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {adm.name}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                          {adm.email}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                              adm.role === "SUPER_ADMIN"
                                ? "bg-purple-50 text-purple-700 border-purple-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}
                          >
                            {adm.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              adm.isVerified
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {adm.isVerified ? "Aktif" : "Menunggu Aktivasi"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                          {new Date(adm.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => setTargetDeleteAdmin(adm)}
                            disabled={deletingId === adm.id}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      <InviteModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => {
          setSuccessMsg("Email undangan admin berhasil dikirimkan!");
          invalidateCache("/auth/admins");
          invalidateCache("/dashboard");
          fetchAdmins(true);
        }}
      />

      <ConfirmModal
        show={Boolean(targetDeleteAdmin)}
        title="Hapus Akun Administrator"
        message={`Apakah Anda yakin ingin menghapus akun ${targetDeleteAdmin?.name} (${targetDeleteAdmin?.email})? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus Akun"
        cancelLabel="Batal"
        loading={Boolean(deletingId)}
        onConfirm={handleDeleteConfirm}
        onClose={() => setTargetDeleteAdmin(null)}
      />
    </div>
  );
}
