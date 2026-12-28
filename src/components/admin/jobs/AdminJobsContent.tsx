"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Users,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Copy,
  CalendarCheck,
} from "lucide-react";
import AdminSidebar from "@/components/admin/sidebar/AdminSidebar";
import JobModal from "@/components/shared/JobModal";
import JobSuccessToast from "@/components/shared/JobSuccessToast";
import ConfirmModal from "@/components/shared/ConfirmModal";
import Alert from "@/components/shared/Alert";
import StatusBadge from "@/components/shared/StatusBadge";
import SuccessToast from "@/components/shared/SuccessToast";
import { AdminJobsGridSkeleton, Skeleton } from "@/components/shared/Skeleton";
import { getAuthToken, clearAuthToken, getAdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData, invalidateCache, prefetchWithCache } from "@/lib/dataCache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface JobItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  requirements: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  adminId: string;
  _count?: {
    Application: number;
  };
}

export default function AdminJobsContent() {
  const router = useRouter();
  const jobsUrl = `${API_URL}/jobs`;
  const dashUrl = `${API_URL}/dashboard/admin`;

  const [jobs, setJobs] = useState<JobItem[]>(() => {
    const cached = getCachedData<{ data?: JobItem[] }>(jobsUrl, getAuthToken());
    return cached?.data || [];
  });
  const [weeklyApplicantsCount, setWeeklyApplicantsCount] = useState(() => {
    const cached = getCachedData<{ data?: { weeklyApplicants?: { count?: number }[] } }>(
      dashUrl,
      getAuthToken()
    );
    const weekly = cached?.data?.weeklyApplicants || [];
    return weekly.reduce((sum, item) => sum + (item.count || 0), 0);
  });
  const [loading, setLoading] = useState<boolean>(() => !getCachedData(jobsUrl, getAuthToken()));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");

  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [createdJobTitle, setCreatedJobTitle] = useState("");
  const [createdJobSlug, setCreatedJobSlug] = useState("");

  const [jobToDelete, setJobToDelete] = useState<JobItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<{
    show: boolean;
    title: string;
    message: string;
  }>({
    show: false,
    title: "",
    message: "",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "applicants">("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  async function fetchJobs(forceRefresh = false) {
    try {
      const token = getAuthToken();
      if (!token) {
        router.push("/admin/login");
        return;
      }

      const hasCached = Boolean(getCachedData(jobsUrl, token));
      if (hasCached) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const [jobsResult, dashResult] = await Promise.all([
        fetchWithCache<{ data?: JobItem[] }>(jobsUrl, { token, force: forceRefresh }),
        fetchWithCache<{ data?: { weeklyApplicants?: { count?: number }[] } }>(dashUrl, {
          token,
          force: forceRefresh,
        }).catch(() => null),
      ]);

      setJobs(jobsResult.data || []);

      if (dashResult?.data?.weeklyApplicants) {
        const weekly = dashResult.data.weeklyApplicants;
        const count = weekly.reduce((sum, item) => sum + (item.count || 0), 0);
        setWeeklyApplicantsCount(count);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat lowongan");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const role = getAdminRole();
    if (role === "SUPER_ADMIN") {
      router.replace("/superadmin/jobs");
      return;
    }
    const token = getAuthToken();
    fetchJobs(Boolean(getCachedData(jobsUrl, token)));
  }, [router]);

  function handleLogout() {
    clearAuthToken();
    router.push("/admin/login");
  }

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  function handleTitleChange(value: string) {
    setTitle(value);
    setSlug(generateSlug(value));
  }

  async function handleCreateJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setError("");

    try {
      const token = getAuthToken();

      const response = await fetch(`${API_URL}/jobs`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          slug,
          description,
          requirements,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal membuat lowongan pekerjaan baru");
      }

      setCreatedJobTitle(title);
      setCreatedJobSlug(slug);

      setTitle("");
      setSlug("");
      setDescription("");
      setRequirements("");
      setShowModal(false);
      setShowSuccessToast(true);

      invalidateCache("/jobs");
      invalidateCache("/dashboard");
      await fetchJobs(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal membuat lowongan pekerjaan"
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteJob() {
    if (!jobToDelete) return;

    setDeleting(true);
    setError("");

    try {
      const token = getAuthToken();

      const response = await fetch(`${API_URL}/jobs/${jobToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus lowongan pekerjaan");
      }

      const deletedTitle = jobToDelete.title;
      setJobToDelete(null);
      invalidateCache("/jobs");
      invalidateCache("/dashboard");
      await fetchJobs(true);

      setToast({
        show: true,
        title: "Lowongan Dihapus",
        message: `Lowongan "${deletedTitle}" beserta seluruh data pelamarnya telah dihapus.`,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menghapus lowongan pekerjaan"
      );
    } finally {
      setDeleting(false);
    }
  }

  function handleCopyLink(job: JobItem) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const publicUrl = `${origin}/jobs/${job.slug}`;
    navigator.clipboard.writeText(publicUrl);
    setToast({
      show: true,
      title: "Link Tersalin",
      message: `Link pendaftaran untuk "${job.title}" telah disalin ke clipboard.`,
    });
  }

  function handleViewCandidates(jobId: string) {
    router.push(`/admin/jobs/${jobId}/applications`);
  }

  function handlePrefetchCandidates(jobId: string) {
    router.prefetch(`/admin/jobs/${jobId}/applications`);
    const token = getAuthToken();
    if (token) {
      prefetchWithCache(`${API_URL}/applications/${jobId}`, token);
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.description && job.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && job.isActive) ||
      (statusFilter === "INACTIVE" && !job.isActive);

    return matchesSearch && matchesStatus;
  });

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "oldest") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === "applicants") {
      const countA = a._count?.Application || 0;
      const countB = b._count?.Application || 0;
      return countB - countA;
    }
    return 0;
  });

  const totalPages = Math.ceil(sortedJobs.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedJobs = sortedJobs.slice(startIndex, startIndex + itemsPerPage);

  const totalActive = jobs.filter((j) => j.isActive).length;
  const totalAllApplicants = jobs.reduce(
    (sum, j) => sum + (j._count?.Application || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <AdminSidebar onLogout={handleLogout} />

      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Kelola Lowongan
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Daftar posisi lowongan pekerjaan, status publikasi, dan berkas pelamar masuk.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                onClick={() => fetchJobs(true)}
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
                <Plus className="h-4 w-4" />
                Buat Lowongan Baru
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {loading && jobs.length === 0 ? (
              [1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2"
                >
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-8 w-14" />
                </div>
              ))
            ) : (
              <>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Total Lowongan
                  </p>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    {jobs.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
                    Sedang Dibuka
                  </p>
                  <p className="text-2xl font-black text-emerald-900 mt-1">
                    {totalActive}
                  </p>
                </div>

                <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-purple-700 uppercase tracking-wider">
                    Pendaftar Minggu Ini
                  </p>
                  <p className="text-2xl font-black text-purple-900 mt-1">
                    {weeklyApplicantsCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    Total Pelamar Masuk
                  </p>
                  <p className="text-2xl font-black text-blue-900 mt-1">
                    {totalAllApplicants}
                  </p>
                </div>
              </>
            )}
          </div>

          {successMsg && (
            <Alert
              type="success"
              message={successMsg}
            />
          )}

          {error && <Alert type="error" message={error} />}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex items-center min-w-[220px] flex-1 max-w-md">
                <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Cari judul atau kualifikasi lowongan..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="relative flex items-center">
                <Filter className="absolute left-3 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-600 focus:bg-white"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="ACTIVE">Aktif Saja</option>
                  <option value="INACTIVE">Ditutup Saja</option>
                </select>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-600 focus:bg-white"
              >
                <option value="newest">Terbaru Dibuat</option>
                <option value="oldest">Terlama Dibuat</option>
                <option value="applicants">Pelamar Terbanyak</option>
              </select>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Menampilkan: <span className="font-bold text-slate-800">{sortedJobs.length}</span> posisi
            </div>
          </div>

          {loading && jobs.length === 0 ? (
            <AdminJobsGridSkeleton />
          ) : paginatedJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
              <Briefcase className="h-10 w-10 text-slate-300 mb-2" />
              <h3 className="text-base font-bold text-slate-800">
                Lowongan Tidak Ditemukan
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mb-4">
                {searchQuery || statusFilter !== "ALL"
                  ? "Tidak ada posisi yang cocok dengan kriteria filter."
                  : "Belum ada lowongan pekerjaan yang dibuat."}
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Buat Lowongan
              </button>
            </div>
          ) : (
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {paginatedJobs.map((job) => {
                const applicantCount = job._count?.Application || 0;
                const formattedDate = new Date(job.createdAt).toLocaleDateString(
                  "id-ID",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }
                );

                return (
                  <article
                    key={job.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:border-blue-200 hover:shadow-md transition"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <h3
                            className="text-base sm:text-lg font-bold text-slate-900 leading-snug truncate"
                            title={job.title}
                          >
                            {job.title}
                          </h3>
                        </div>
                        <StatusBadge
                          status={job.isActive ? "Aktif" : "Ditutup"}
                        />
                      </div>

                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-[11px] font-semibold text-blue-700 my-2">
                        <Users className="h-3 w-3" />
                        <span>{applicantCount} Pelamar Masuk</span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-3">
                        {job.description || "Tidak ada deskripsi detail lowongan."}
                      </p>

                      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-3">
                        <span>Dibuat: {formattedDate}</span>
                      </div>
                    </div>

                    <div className="mt-5 space-y-2">
                      <button
                        onMouseEnter={() => handlePrefetchCandidates(job.id)}
                        onFocus={() => handlePrefetchCandidates(job.id)}
                        onClick={() => handleViewCandidates(job.id)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-500/20 hover:bg-blue-700 active:bg-blue-800 transition cursor-pointer"
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span>Lihat Pelamar</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleCopyLink(job)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-slate-50 hover:text-blue-600 transition cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Salin Link</span>
                        </button>

                        <button
                          onClick={() => setJobToDelete(job)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/60 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {sortedJobs.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 bg-white shadow-xs text-xs">
              <div className="text-slate-500 font-medium">
                Menampilkan{" "}
                <span className="font-bold text-slate-800">
                  {startIndex + 1}
                </span>{" "}
                –{" "}
                <span className="font-bold text-slate-800">
                  {Math.min(startIndex + itemsPerPage, sortedJobs.length)}
                </span>{" "}
                dari{" "}
                <span className="font-bold text-slate-800">
                  {sortedJobs.length}
                </span>{" "}
                lowongan
              </div>

              <div className="flex items-center gap-1.5 self-center sm:self-auto">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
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
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Selanjutnya
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <JobModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleCreateJob}
        title={title}
        onTitleChange={handleTitleChange}
        slug={slug}
        onSlugChange={setSlug}
        description={description}
        onDescriptionChange={setDescription}
        requirements={requirements}
        onRequirementsChange={setRequirements}
        creating={creating}
      />

      <JobSuccessToast
        show={showSuccessToast}
        title={createdJobTitle}
        slug={createdJobSlug}
        onClose={() => setShowSuccessToast(false)}
      />

      <SuccessToast
        show={toast.show}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
        title={toast.title}
        message={toast.message}
      />

      <ConfirmModal
        show={Boolean(jobToDelete)}
        onClose={() => setJobToDelete(null)}
        onConfirm={handleDeleteJob}
        title="Hapus Lowongan"
        message={`Apakah Anda yakin ingin menghapus lowongan "${jobToDelete?.title}"? Semua data pelamar dan riwayat wawancara terkait lowongan ini akan dihapus secara permanen.`}
        confirmLabel="Hapus Lowongan"
        cancelLabel="Batal"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
