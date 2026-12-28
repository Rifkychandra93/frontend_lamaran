"use client";

import { useEffect, useState } from "react";
import JobCard, { Job } from "@/components/shared/JobCard";
import Alert from "@/components/shared/Alert";
import { JobCardSkeleton, Skeleton } from "@/components/shared/Skeleton";
import { API_URL } from "@/lib/api";
import { fetchWithCache, getCachedData } from "@/lib/dataCache";
import { Search, Briefcase, Building } from "lucide-react";

export default function HomePageContent() {
  const jobsUrl = `${API_URL}/jobs`;
  const [jobs, setJobs] = useState<Job[]>(() => {
    const cached = getCachedData<{ data?: Job[] }>(jobsUrl);
    return cached?.data || [];
  });
  const [loading, setLoading] = useState<boolean>(() => !getCachedData(jobsUrl));
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchJobs() {
      try {
        const result = await fetchWithCache<{ data?: Job[] }>(jobsUrl, {
          force: Boolean(getCachedData(jobsUrl)),
        });
        if (!active) return;
        setJobs(result.data || []);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menghubungkan server"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchJobs();
    return () => {
      active = false;
    };
  }, [jobsUrl]);

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.description &&
        job.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">

      <section className="relative border-b border-blue-100 bg-gradient-to-b from-blue-50/80 via-blue-50/30 to-slate-50 py-16 sm:py-20 px-6">
        <div className="mx-auto max-w-6xl text-center">
          

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.15]">
            Temukan Kesempatan Karier <span className="text-blue-600">Terbaik Kamu</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Jelajahi berbagai posisi pekerjaan yang tersedia dan kirimkan CV terbaikmu. Proses seleksi otomatis, dan cepat
          </p>

          <div className="mx-auto mt-8 max-w-xl">
            <div className="relative flex items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-blue-950/5 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 transition">
              <Search className="ml-3 h-5 w-5 text-slate-400 shrink-0" />
              <input
                type="text"
                suppressHydrationWarning
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul posisi pekerjaan..."
                className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="mr-2 text-xs font-semibold text-slate-400 hover:text-slate-700"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-12 flex-1 w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Lowongan Terbuka
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Pilih posisi yang sesuai dengan keahlian dan minatmu
            </p>
          </div>

          {loading ? (
            <Skeleton className="h-8 w-24 rounded-full" />
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 shadow-2xs">
              <Briefcase className="h-3.5 w-3.5 text-blue-600" />
              {filteredJobs.length} Posisi
            </span>
          )}
        </div>

        {loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && error && (
          <Alert type="error" message={error} className="mb-8" />
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
            <Building className="h-12 w-12 text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              Tidak ada lowongan ditemukan
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm">  
              {searchQuery
                ? `Tidak ada posisi yang cocok dengan pencarian "${searchQuery}".`
                : "Saat ini belum ada lowongan pekerjaan yang dibuka."}
            </p>
          </div>
        )}

        {!loading && !error && filteredJobs.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 px-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Web Lamaran Kerja</p>
        </div>
      </footer>
    </div>
  );
}
