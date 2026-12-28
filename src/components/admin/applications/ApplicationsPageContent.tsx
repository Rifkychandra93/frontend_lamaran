"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AdminSidebar from "@/components/admin/sidebar/AdminSidebar";
import SuperAdminSidebar from "@/components/superadmin/dashboard/SuperAdminSidebar";
import CandidateTable, { ApplicationData, calculateMatchScore } from "@/components/shared/CandidateTable";
import Alert from "@/components/shared/Alert";
import { CandidateTableSkeleton } from "@/components/shared/Skeleton";
import { getAuthToken, clearAuthToken, getAdminRole, AdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData } from "@/lib/dataCache";
import { ArrowLeft } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function ApplicationsPageContent() {
  const params = useParams();
  const jobId = params.id as string;
  const router = useRouter();
  const appsUrl = `${API_URL}/applications/${jobId}`;

  const [role, setRole] = useState<AdminRole | null>(() => getAdminRole());
  const [applications, setApplications] = useState<ApplicationData[]>(() => {
    if (!jobId) return [];
    const cached = getCachedData<{ data?: ApplicationData[] }>(appsUrl, getAuthToken());
    return cached?.data || [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    if (!jobId) return true;
    return !getCachedData(appsUrl, getAuthToken());
  });
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [educationStatusFilter, setEducationStatusFilter] = useState("ALL");
  const [educationLevelFilter, setEducationLevelFilter] = useState("ALL");
  const [experienceFilter, setExperienceFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  function getToken() {
    return getAuthToken();
  }

  async function fetchApplications(forceRefresh = false) {
    try {
      const token = getToken();

      if (!token) {
        router.push("/admin/login");
        return;
      }

      if (!getCachedData(appsUrl, token)) {
        setLoading(true);
      }
      setError("");

      const result = await fetchWithCache<{ data?: ApplicationData[] }>(appsUrl, {
        token,
        force: forceRefresh,
      });

      setApplications(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengambil data kandidat dari server"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setRole(getAdminRole());
    if (jobId) {
      const token = getToken();
      fetchApplications(Boolean(getCachedData(appsUrl, token)));
    }
  }, [jobId]);

  function handleSelectCandidate(app: ApplicationData) {
    router.push(`/admin/jobs/${jobId}/applications/${app.id}`);
  }

  function handleExport() {
    const token = getToken();
    const exportUrl = `${API_URL}/export/applications/${jobId}`;

    fetch(exportUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.message || "Export data gagal");
        }

        return response.blob();
      })
      .then((blob) => {
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = `data-pelamar-${jobId}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Gagal mengunduh file export"
        );
      });
  }

  function handleLogout() {
    clearAuthToken();
    router.push("/admin/login");
  }

  const filteredApplications = applications.filter((app) => {
    const cv = app.cv;
    const nameMatch = (cv?.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const emailMatch = (cv?.email || "").toLowerCase().includes(searchQuery.toLowerCase());
    const phoneMatch = (cv?.phone || "").toLowerCase().includes(searchQuery.toLowerCase());
    const locationMatch = (cv?.location || "").toLowerCase().includes(searchQuery.toLowerCase());
    const educationMatch = (cv?.education || []).some((edu: any) =>
      `${edu.degree} ${edu.institution} ${edu.major}`.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const experienceMatch = (cv?.experience || []).some((exp: any) =>
      `${exp.position} ${exp.company} ${exp.description}`.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const skillsMatch = (cv?.skills || []).some((skill: string) =>
      skill.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const matchesSearch =
      nameMatch ||
      emailMatch ||
      phoneMatch ||
      locationMatch ||
      educationMatch ||
      experienceMatch ||
      skillsMatch;

    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;

    let matchesEducationStatus = true;
    if (educationStatusFilter !== "ALL") {
      const eduList = cv?.education || [];
      if (educationStatusFilter === "Fresh Graduate") {
        matchesEducationStatus = eduList.some((e: any) =>
          (e.degree || "").toLowerCase().includes("fresh")
        );
      } else if (educationStatusFilter === "Masih Kuliah") {
        matchesEducationStatus = eduList.some(
          (e: any) =>
            (e.endDate || "").toLowerCase().includes("present") ||
            (e.endDate || "").toLowerCase().includes("sekarang")
        );
      } else if (educationStatusFilter === "Lulus") {
        matchesEducationStatus = eduList.some((e: any) =>
          ["s1", "d3", "sarjana", "diploma"].some((deg) =>
            (e.degree || "").toLowerCase().includes(deg)
          )
        );
      }
    }

    let matchesEducationLevel = true;
    if (educationLevelFilter !== "ALL") {
      const eduList = cv?.education || [];
      matchesEducationLevel = eduList.some((e: any) =>
        (e.degree || "").toLowerCase().includes(educationLevelFilter.toLowerCase())
      );
    }

    let matchesExperience = true;
    if (experienceFilter !== "ALL") {
      const expCount = (cv?.experience || []).length;
      if (experienceFilter === "<1") matchesExperience = expCount === 0;
      else if (experienceFilter === "1") matchesExperience = expCount === 1;
      else if (experienceFilter === ">1") matchesExperience = expCount > 1;
    }

    return (
      matchesSearch &&
      matchesStatus &&
      matchesEducationStatus &&
      matchesEducationLevel &&
      matchesExperience
    );
  });

  const sortedApplications = [...filteredApplications].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime();
    }
    if (sortBy === "oldest") {
      return new Date(a.appliedAt).getTime() - new Date(b.appliedAt).getTime();
    }
    if (sortBy === "match_high") {
      return calculateMatchScore(b.cv) - calculateMatchScore(a.cv);
    }
    if (sortBy === "match_low") {
      return calculateMatchScore(a.cv) - calculateMatchScore(b.cv);
    }
    if (sortBy === "name_asc") {
      const nameA = a.cv?.name || "";
      const nameB = b.cv?.name || "";
      return nameA.localeCompare(nameB);
    }
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sortedApplications.length / itemsPerPage));
  const paginatedApplications = sortedApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const backUrl = role === "SUPER_ADMIN" ? "/superadmin/jobs" : "/admin/lowongan";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {role === "SUPER_ADMIN" ? (
        <SuperAdminSidebar onLogout={handleLogout} />
      ) : (
        <AdminSidebar onLogout={handleLogout} />
      )}

      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <Link
            href={backUrl}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 transition"
          >
            Kembali ke Daftar Lowongan
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Daftar Kandidat Pelamar
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Total {applications.length} berkas CV yang telah masuk
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => fetchApplications(true)}
                suppressHydrationWarning
                className="flex-1 sm:flex-none inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Refresh Data
              </button>

              <button
                onClick={handleExport}
                suppressHydrationWarning
                className="flex-1 sm:flex-none inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition cursor-pointer"
              >
                Export Excel
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <input
                type="text"
                suppressHydrationWarning
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari nama, skill, posisi terakhir, atau tempat kuliah..."
                className="w-full lg:max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition"
              />

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-medium text-slate-500 shrink-0">
                    Status Pelamar:
                  </label>
                  <select
                    value={statusFilter}
                    suppressHydrationWarning
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 transition"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="REVIEW">Review</option>
                    <option value="INTERVIEW_1">Interview 1</option>
                    <option value="INTERVIEW_2">Interview 2</option>
                    <option value="INTERVIEW_3">Interview 3</option>
                    <option value="ACCEPTED">Accepted</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="RESCHEDULE_REQUESTED">Minta Reschedule</option>
                    <option value="INTERVIEW_REJECTED">Menolak Interview</option>
                    <option value="NOT_CONTINUING">Tidak Melanjutkan</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-medium text-slate-500 shrink-0">
                    Status Pendidikan:
                  </label>
                  <select
                    value={educationStatusFilter}
                    suppressHydrationWarning
                    onChange={(e) => {
                      setEducationStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 transition"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="Fresh Graduate">Fresh Graduate</option>
                    <option value="Masih Kuliah">Masih Kuliah</option>
                    <option value="Lulus">Lulus (S1/D3)</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-medium text-slate-500 shrink-0">
                    Pengalaman:
                  </label>
                  <select
                    value={experienceFilter}
                    suppressHydrationWarning
                    onChange={(e) => {
                      setExperienceFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-600 transition"
                  >
                    <option value="ALL">Semua Pengalaman</option>
                    <option value="<1">&lt; 1 Tahun</option>
                    <option value="1">1 Tahun</option>
                    <option value=">1">&gt; 1 Tahun</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {error && <Alert type="error" message={error} />}
          {successMsg && <Alert type="success" message={successMsg} />}

          {loading ? (
            <CandidateTableSkeleton />
          ) : (
            <CandidateTable
              applications={paginatedApplications}
              onSelectCandidate={handleSelectCandidate}
              onRefresh={() => fetchApplications(true)}
            />
          )}

          {!loading && sortedApplications.length > 0 && (
            <div className="flex flex-col items-center gap-3 py-2 text-xs font-semibold text-slate-600">
              <span>
                Menampilkan {paginatedApplications.length} dari {sortedApplications.length} pelamar
              </span>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  suppressHydrationWarning
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Sebelumnya
                </button>

                <span className="px-3 py-2 rounded-xl bg-blue-600 text-white font-bold">
                  {currentPage} / {totalPages}
                </span>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  suppressHydrationWarning
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
