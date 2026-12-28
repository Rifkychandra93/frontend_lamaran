"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StatusBadge from "@/components/shared/StatusBadge";
import ApplicationForm from "@/components/shared/ApplicationForm";
import Alert from "@/components/shared/Alert";
import ApplicationSuccessToast from "@/components/shared/ApplicationSuccessToast";
import { JobDetailSkeleton } from "@/components/shared/Skeleton";
import { Job } from "@/components/shared/JobCard";
import { API_URL } from "@/lib/api";
import { fetchWithCache, getCachedData } from "@/lib/dataCache";
import { ArrowLeft, CheckCircle2, FileText, Building2, MapPin } from "lucide-react";

export default function JobDetailPageContent() {
  const params = useParams();
  const slug = params.slug as string;
  const detailUrl = `${API_URL}/jobs/${slug}`;

  const [job, setJob] = useState<Job | null>(() => {
    const cachedDetail = getCachedData<{ data?: Job }>(detailUrl);
    if (cachedDetail?.data) return cachedDetail.data;
    const cachedList = getCachedData<{ data?: Job[] }>(`${API_URL}/jobs`);
    return cachedList?.data?.find((item) => item.slug === slug) || null;
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(() => !job);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchJob() {
      try {
        const result = await fetchWithCache<{ data?: Job }>(detailUrl, {
          force: Boolean(getCachedData(detailUrl)),
        });
        if (!active) return;
        setJob(result.data || null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengambil detail lowongan"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchJob();
    return () => {
      active = false;
    };
  }, [detailUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setError("File CV harus dalam format PDF.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Ukuran file CV maksimal 5 MB.");
      setFile(null);
      return;
    }

    setError("");
    setFile(selectedFile);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!job || !file) {
      setError("Silakan pilih file CV dalam format PDF terlebih dahulu");
      return;
    }

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("cv", file);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/applications/${job.id}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengirimkan lamaran");
      }

      setShowSuccessToast(true);
      setMessage(
        "Lamaran berhasil dikirim! CV kamu sedang diproses & dianalisis secara otomatis oleh sistem AI."
      );
      setFile(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengirimkan lamaran"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <JobDetailSkeleton />;
  }

  if (error && !job) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <main className="mx-auto max-w-4xl px-6 py-12 flex-1 w-full">
          <Alert type="error" message={error} />
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Daftar Lowongan
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <ApplicationSuccessToast
        show={showSuccessToast}
        onClose={() => setShowSuccessToast(false)}
        message={message}
      />

      <main className="mx-auto max-w-6xl px-6 py-10 flex-1 w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 mb-8 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Lowongan
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-slate-500">
                      Web Lamaran Kerja
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3 w-3" /> Indonesia
                    </span>
                  </div>
                </div>

                <StatusBadge status={job.isActive ? "Aktif" : "Ditutup"} />
              </div>

              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {job.title}
              </h1>

              <hr className="my-6 border-slate-100" />

              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Deskripsi Pekerjaan
                </h2>
                <div className="whitespace-pre-line text-sm leading-relaxed text-slate-600 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {job.description || "Tidak ada deskripsi pekerjaan khusus."}
                </div>
              </div>

              <div className="mt-8">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-3">
                  <CheckCircle2 className="h-5 w-5 text-blue-600" />
                  Persyaratan &amp; Kualifikasi
                </h2>
                <div className="whitespace-pre-line text-sm leading-relaxed text-slate-600 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {job.requirements || "Tidak ada persyaratan khusus tertulis."}
                </div>
              </div>
            </div>
          </section>

          <aside className="sticky top-24 self-start">
            <ApplicationForm
              onSubmit={handleSubmit}
              onFileChange={handleFileChange}
              file={file}
              submitting={submitting}
              message={message}
              error={error}
            />
          </aside>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Web Lamaran Kerja
      </footer>
    </div>
  );
}
