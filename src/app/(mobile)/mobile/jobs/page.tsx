"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Link2,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiMobile, getPublicJobUrl, JobItem } from "@/lib/apiMobile";
import { MobileStatusBadge } from "@/components/mobile/MobileStatusBadge";
import { JobsSkeleton } from "@/components/mobile/MobileSkeletons";
import { MobileSuccessModal } from "@/components/mobile/MobileSuccessModal";
import { MobileConfirmModal } from "@/components/mobile/MobileConfirmModal";

const JOB_FILTERS = [
  { key: "ALL", label: "Semua" },
  { key: "ACTIVE", label: "Aktif" },
  { key: "INACTIVE", label: "Ditutup" },
] as const;

export default function MobileJobsPage() {
  const router = useRouter();
  const { token, user, isRestoring } = useAuth();
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<JobItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [successInfo, setSuccessInfo] = useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({ visible: false, title: "", message: "" });

  useEffect(() => {
    if (!isRestoring && (!token || !user)) {
      router.replace("/mobile/login");
    }
  }, [isRestoring, token, user, router]);

  const loadJobs = useCallback(
    async (silent = false) => {
      if (!token) return;
      try {
        if (!silent) setLoading(true);
        setErrorMsg("");
        const res = await apiMobile.getJobs(token);
        setJobs(res.data || []);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Gagal memuat lowongan");
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (token && user) {
      loadJobs();
    }
  }, [token, user, loadJobs]);

  const counts = useMemo(() => {
    const active = jobs.filter((j) => j.isActive).length;
    return {
      ALL: jobs.length,
      ACTIVE: active,
      INACTIVE: jobs.length - active,
    };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (statusFilter === "ACTIVE" && !j.isActive) return false;
      if (statusFilter === "INACTIVE" && j.isActive) return false;
      if (!q) return true;
      return (
        j.title.toLowerCase().includes(q) ||
        (j.description || "").toLowerCase().includes(q)
      );
    });
  }, [jobs, search, statusFilter]);

  async function handleCreateJob() {
    if (!token || !title.trim()) {
      setErrorMsg("Judul lowongan wajib diisi");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    try {
      await apiMobile.createJob(token, {
        title: title.trim(),
        description: description.trim() || undefined,
        requirements: requirements.trim() || undefined,
      });
      const createdTitle = title.trim();
      setTitle("");
      setDescription("");
      setRequirements("");
      setModalOpen(false);
      setSuccessInfo({
        visible: true,
        title: "Lowongan Dipublikasikan",
        message: `Lowongan "${createdTitle}" berhasil dibuat dan siap menerima lamaran.`,
      });
      await loadJobs(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuat lowongan");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyLink(job: JobItem) {
    const url = getPublicJobUrl(job.slug);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
    setCopiedId(job.id);
    setSuccessInfo({
      visible: true,
      title: "Link Lowongan Tersalin",
      message: `Link untuk posisi "${job.title}" berhasil disalin ke clipboard.`,
    });
    setTimeout(() => {
      setCopiedId((prev) => (prev === job.id ? null : prev));
    }, 2000);
  }

  async function toggleJobActive(job: JobItem) {
    if (!token) return;
    try {
      const nextActive = !job.isActive;
      await apiMobile.updateJob(token, job.id, { isActive: nextActive });
      setSuccessInfo({
        visible: true,
        title: "Status Diperbarui",
        message: `Lowongan "${job.title}" sekarang ${nextActive ? "Aktif" : "Ditutup"}.`,
      });
      await loadJobs(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memperbarui status");
    }
  }

  async function executeDelete() {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    try {
      await apiMobile.deleteJob(token, deleteTarget.id);
      const deletedTitle = deleteTarget.title;
      setDeleteTarget(null);
      setSuccessInfo({
        visible: true,
        title: "Lowongan Dihapus",
        message: `Lowongan "${deletedTitle}" berhasil dihapus dari sistem.`,
      });
      await loadJobs(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menghapus lowongan");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (!token || !user) return null;

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F6FB] pb-[108px]">
      <header className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#F1F5F9]">
        <div>
          <h1 className="text-[19px] font-extrabold text-[#0F172A]">
            Kelola Lowongan
          </h1>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            {counts.ACTIVE} aktif dari {jobs.length} posisi
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1 bg-[#2563EB] text-white px-3.5 py-2 rounded-full text-[13px] font-bold shadow-[0_6px_14px_rgba(37,99,235,0.28)] cursor-pointer"
        >
          <Plus className="w-[18px] h-[18px]" />
          <span>Buat</span>
        </button>
      </header>

      <div className="bg-white px-4 pt-2.5 pb-3 border-b border-[#F1F5F9] flex flex-col gap-2.5">
        <div className="flex items-center gap-2 bg-[#F3F6FB] border border-[#E2E8F0] rounded-[14px] px-3 h-11">
          <Search className="w-[18px] h-[18px] text-[#94A3B8] shrink-0" />
          <input
            type="text"
            placeholder="Cari judul posisi atau deskripsi..."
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
          {JOB_FILTERS.map((f) => {
            const active = statusFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setStatusFilter(f.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full border text-[12px] font-bold cursor-pointer ${
                  active
                    ? "bg-[#2563EB] border-[#2563EB] text-white"
                    : "bg-[#F3F6FB] border-[#E2E8F0] text-[#64748B]"
                }`}
              >
                {f.label} ({counts[f.key]})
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
        <JobsSkeleton />
      ) : filteredJobs.length === 0 ? (
        <div className="flex flex-col items-center py-14 px-6 gap-2 text-center">
          <div className="w-[60px] h-[60px] rounded-[20px] bg-[#EFF6FF] flex items-center justify-center mb-1">
            <Briefcase className="w-7 h-7 text-[#2563EB]" />
          </div>
          <p className="text-[15px] font-extrabold text-[#0F172A]">
            Belum ada lowongan
          </p>
          <p className="text-[13px] text-[#64748B]">
            Lowongan yang sesuai filter atau pencarian tidak ditemukan.
          </p>
        </div>
      ) : (
        <div className="p-4 flex flex-col gap-3.5">
          {filteredJobs.map((item) => {
            const isCopied = copiedId === item.id;
            const createdDate = new Date(item.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
            const applicantCount = item._count?.Application ?? 0;

            return (
              <div
                key={item.id}
                className="bg-white rounded-[22px] border border-[#F1F5F9] p-4 shadow-sm"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-10 h-10 rounded-[13px] bg-[#EFF6FF] flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-[#2563EB]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-[16px] font-extrabold text-[#0F172A] leading-snug line-clamp-2">
                      {item.title}
                    </h2>
                    <div className="flex items-center flex-wrap gap-1.5 mt-1">
                      <Calendar className="w-3 h-3 text-[#94A3B8]" />
                      <span className="text-[11px] text-[#94A3B8]">{createdDate}</span>
                      <span className="bg-[#EFF6FF] px-2 py-0.5 rounded-full text-[11px] font-bold text-[#1D4ED8]">
                        {applicantCount} pelamar
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleJobActive(item)}
                    className="cursor-pointer shrink-0"
                    title="Ubah status lowongan"
                  >
                    <MobileStatusBadge
                      status={item.isActive ? "active" : "inactive"}
                    />
                  </button>
                </div>

                <p className="text-[13px] text-[#64748B] mt-3 leading-5 line-clamp-2">
                  {item.description || "Tidak ada deskripsi lowongan."}
                </p>

                <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-[#F1F5F9]">
                  <Link
                    href={`/mobile/job-applications/${item.id}?title=${encodeURIComponent(
                      item.title
                    )}`}
                    className="flex-1 h-[42px] rounded-[13px] bg-[#2563EB] text-white text-[13px] font-bold flex items-center justify-center gap-1.5"
                  >
                    <Users className="w-4 h-4" />
                    <span>Lihat Kandidat</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(item)}
                    className={`w-[42px] h-[42px] rounded-[13px] border flex items-center justify-center cursor-pointer ${
                      isCopied
                        ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                        : "bg-[#F3F6FB] border-[#E2E8F0] text-[#334155]"
                    }`}
                    title="Salin link lowongan"
                  >
                    {isCopied ? (
                      <CheckCircle2 className="w-[18px] h-[18px]" />
                    ) : (
                      <Link2 className="w-[18px] h-[18px]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="w-[42px] h-[42px] rounded-[13px] bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] flex items-center justify-center cursor-pointer"
                    title="Hapus lowongan"
                  >
                    <Trash2 className="w-[18px] h-[18px]" />
                  </button>
                </div>

                {isCopied ? (
                  <p className="mt-2 text-[11px] font-bold text-[#047857] text-center">
                    Link lowongan tersalin ke clipboard
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {modalOpen ? (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-end justify-center">
          <div className="w-full max-w-[480px] bg-white rounded-t-[28px] p-5 pt-3 pb-8 max-h-[88vh] overflow-y-auto">
            <div className="w-[42px] h-1 rounded-full bg-[#E2E8F0] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[17px] font-extrabold text-[#0F172A]">
                Tambah Lowongan Baru
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-[34px] h-[34px] rounded-full bg-[#F3F6FB] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col">
              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-2">
                Judul Posisi *
              </label>
              <input
                type="text"
                placeholder="Contoh: Backend Developer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none focus:border-[#2563EB]"
              />

              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-3">
                Deskripsi Pekerjaan
              </label>
              <textarea
                placeholder="Ringkasan tanggung jawab..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none focus:border-[#2563EB] resize-none"
              />

              <label className="text-[12px] font-bold text-[#334155] mb-1.5 mt-3">
                Kualifikasi / Persyaratan
              </label>
              <textarea
                placeholder="Node.js, TypeScript, PostgreSQL..."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                rows={3}
                className="border border-[#E2E8F0] rounded-[13px] px-3.5 py-2.5 text-[14px] text-[#0F172A] bg-[#F3F6FB] outline-none focus:border-[#2563EB] resize-none"
              />

              <button
                type="button"
                onClick={handleCreateJob}
                disabled={saving}
                className="mt-5 h-[50px] rounded-[14px] bg-[#2563EB] text-white text-[15px] font-bold shadow-[0_8px_16px_rgba(37,99,235,0.28)] cursor-pointer disabled:opacity-70"
              >
                {saving ? "Menyimpan..." : "Publikasikan Lowongan"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <MobileConfirmModal
        visible={Boolean(deleteTarget)}
        title="Hapus Lowongan"
        message={`Hapus "${deleteTarget?.title || ""}" beserta semua data pelamarnya?`}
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
