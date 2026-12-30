"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2, UserPlus, Users, X, XCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AdminRole, AdminUserItem, apiMobile } from "@/lib/apiMobile";
import { UsersSkeleton } from "@/components/mobile/MobileSkeletons";
import { MobileSuccessModal } from "@/components/mobile/MobileSuccessModal";
import { MobileConfirmModal } from "@/components/mobile/MobileConfirmModal";

const ROLE_FILTERS = [
  { key: "ALL", label: "Semua" },
  { key: "SUPER_ADMIN", label: "Super Admin" },
  { key: "ADMIN", label: "Admin" },
] as const;

export default function MobileUsersPage() {
  const router = useRouter();
  const { token, user, isRestoring } = useAuth();
  const [admins, setAdmins] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | AdminRole>("ALL");
  const [errorMsg, setErrorMsg] = useState("");

  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("ADMIN");
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({ visible: false, title: "", message: "" });

  useEffect(() => {
    if (!isRestoring && (!token || !user)) {
      router.replace("/mobile/login");
    } else if (!isRestoring && user && user.role !== "SUPER_ADMIN") {
      router.replace("/mobile/dashboard");
    }
  }, [isRestoring, token, user, router]);

  const loadAdmins = useCallback(
    async (silent = false) => {
      if (!token) return;
      try {
        if (!silent) setLoading(true);
        setErrorMsg("");
        const res = await apiMobile.getAdmins(token);
        setAdmins(res.data || []);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat pengguna"
        );
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (token && user?.role === "SUPER_ADMIN") {
      loadAdmins();
    }
  }, [token, user, loadAdmins]);

  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admins.filter((a) => {
      if (roleFilter !== "ALL" && a.role !== roleFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)
      );
    });
  }, [admins, search, roleFilter]);

  async function handleInvite() {
    if (!token || !name.trim() || !email.trim()) {
      setErrorMsg("Nama dan email wajib diisi");
      return;
    }
    setSubmitting(true);
    setErrorMsg("");
    try {
      await apiMobile.inviteAdmin(token, {
        name: name.trim(),
        email: email.trim(),
        role,
      });
      const invitedEmail = email.trim();
      setName("");
      setEmail("");
      setRole("ADMIN");
      setInviteOpen(false);
      setSuccessInfo({
        visible: true,
        title: "Undangan Terkirim",
        message: `Undangan aktivasi akun telah dikirim ke ${invitedEmail}.`,
      });
      await loadAdmins(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengundang admin"
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function executeDelete() {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    try {
      await apiMobile.deleteAdmin(token, deleteTarget.id);
      const deletedEmail = deleteTarget.email;
      setDeleteTarget(null);
      setSuccessInfo({
        visible: true,
        title: "Akun Admin Dihapus",
        message: `Akun ${deletedEmail} berhasil dihapus dari sistem.`,
      });
      await loadAdmins(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menghapus akun");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (!token || !user || user.role !== "SUPER_ADMIN") return null;

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F6FB] pb-[108px]">
      <header className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#F1F5F9]">
        <div>
          <h1 className="text-[19px] font-extrabold text-[#0F172A]">
            Kelola Pengguna
          </h1>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            {admins.length} akun administrator
          </p>
        </div>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-1.5 bg-[#2563EB] text-white px-3.5 py-2 rounded-full text-[13px] font-bold shadow-[0_6px_14px_rgba(37,99,235,0.28)] cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Undang</span>
        </button>
      </header>

      <div className="bg-white px-4 pt-2.5 pb-3 border-b border-[#F1F5F9] flex flex-col gap-2.5">
        <div className="flex items-center gap-2 bg-[#F3F6FB] border border-[#E2E8F0] rounded-[14px] px-3 h-11">
          <Search className="w-[18px] h-[18px] text-[#94A3B8] shrink-0" />
          <input
            type="text"
            placeholder="Cari nama atau email admin..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] outline-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-[#94A3B8] cursor-pointer"
            >
              <XCircle className="w-[18px] h-[18px]" />
            </button>
          ) : null}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {ROLE_FILTERS.map((f) => {
            const active = roleFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setRoleFilter(f.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full border text-[12px] font-bold cursor-pointer ${
                  active
                    ? "bg-[#2563EB] border-[#2563EB] text-white"
                    : "bg-[#F3F6FB] border-[#E2E8F0] text-[#64748B]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg ? (
        <div className="mx-4 mt-3 bg-[#FFF1F2] border border-[#FECDD3] rounded-[14px] p-3 text-[12px] font-semibold text-[#BE123C]">
          {errorMsg}
        </div>
      ) : null}

      {loading ? (
        <UsersSkeleton />
      ) : filteredAdmins.length === 0 ? (
        <div className="flex flex-col items-center py-12 gap-2.5 text-[#94A3B8]">
          <Users className="w-8 h-8" />
          <p className="text-[13px] text-[#64748B]">
            Tidak ada pengguna yang sesuai.
          </p>
        </div>
      ) : (
        <div className="p-4 flex flex-col gap-3">
          {filteredAdmins.map((item) => {
            const isSuper = item.role === "SUPER_ADMIN";
            return (
              <div
                key={item.id}
                className="bg-white rounded-[20px] border border-[#F1F5F9] p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-[46px] h-[46px] rounded-[15px] flex items-center justify-center shrink-0 ${
                      isSuper ? "bg-[#FAF5FF]" : "bg-[#EFF6FF]"
                    }`}
                  >
                    <span
                      className={`text-[17px] font-extrabold ${
                        isSuper ? "text-[#9333EA]" : "text-[#2563EB]"
                      }`}
                    >
                      {item.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-extrabold text-[#0F172A] truncate">
                      {item.name}
                    </p>
                    <p className="text-[12px] text-[#64748B] truncate mt-0.5">
                      {item.email}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          isSuper
                            ? "bg-[#FAF5FF] text-[#7E22CE]"
                            : "bg-[#EFF6FF] text-[#1D4ED8]"
                        }`}
                      >
                        {isSuper ? "SUPER ADMIN" : "ADMIN"}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          item.isVerified
                            ? "bg-[#ECFDF5] text-[#047857]"
                            : "bg-[#FFFBEB] text-[#B45309]"
                        }`}
                      >
                        {item.isVerified ? "Terverifikasi" : "Menunggu Aktivasi"}
                      </span>
                    </div>
                  </div>
                  {item.id !== user?.id ? (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="w-[38px] h-[38px] rounded-[12px] bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] flex items-center justify-center shrink-0 cursor-pointer"
                      title="Hapus admin"
                    >
                      <Trash2 className="w-[17px] h-[17px]" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {inviteOpen ? (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-end justify-center">
          <div className="w-full max-w-[480px] bg-white rounded-t-[28px] p-5 pt-3 pb-8">
            <div className="w-[42px] h-1 rounded-full bg-[#E2E8F0] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[17px] font-extrabold text-[#0F172A]">
                Undang Admin Baru
              </h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="w-[34px] h-[34px] rounded-full bg-[#F3F6FB] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col">
              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-2">
                Nama Lengkap *
              </label>
              <input
                type="text"
                placeholder="Nama Administrator"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none focus:border-[#2563EB]"
              />

              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-3">
                Email *
              </label>
              <input
                type="email"
                placeholder="admin@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none focus:border-[#2563EB]"
              />

              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-3">
                Peran (Role)
              </label>
              <div className="flex gap-2.5">
                {(["ADMIN", "SUPER_ADMIN"] as AdminRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`flex-1 py-2.5 rounded-[13px] border text-[12px] font-bold cursor-pointer ${
                      role === r
                        ? "bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]"
                        : "bg-[#F3F6FB] border-[#E2E8F0] text-[#64748B]"
                    }`}
                  >
                    {r === "SUPER_ADMIN" ? "SUPER ADMIN" : "ADMIN"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleInvite}
                disabled={submitting}
                className="mt-5 h-[50px] rounded-[14px] bg-[#2563EB] text-white text-[15px] font-bold shadow-[0_8px_16px_rgba(37,99,235,0.28)] cursor-pointer disabled:opacity-70"
              >
                {submitting ? "Mengirim..." : "Kirim Undangan Aktivasi"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <MobileConfirmModal
        visible={Boolean(deleteTarget)}
        title="Hapus Admin"
        message={`Hapus akun ${deleteTarget?.email || ""}?`}
        confirmText="Hapus"
        destructive
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={executeDelete}
      />

      <MobileSuccessModal
        visible={successInfo.visible}
        title={successInfo.title}
        message={successInfo.message}
        onClose={() => setSuccessInfo((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
