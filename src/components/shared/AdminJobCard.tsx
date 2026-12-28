import React, { useState } from "react";
import { Users, Trash2, Link2, Check } from "lucide-react";
import { Job } from "./JobCard";

interface AdminJobCardProps {
  job: Job;
  onViewCandidates: (jobId: string) => void;
  onDelete: (job: Job) => void;
  onCopyLink?: (job: Job) => void;
}

export default function AdminJobCard({
  job,
  onViewCandidates,
  onDelete,
  onCopyLink,
}: AdminJobCardProps) {
  const [copied, setCopied] = useState(false);

  const formattedDate = new Date(job.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  function handleCopyLink() {
    const url = typeof window !== "undefined"
      ? `${window.location.origin}/jobs/${job.slug}`
      : `/jobs/${job.slug}`;

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(url);
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }

    setCopied(true);
    onCopyLink?.(job);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs hover:border-blue-200 hover:shadow-md transition">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug truncate">
              {job.title}
            </h3>
          </div>
        </div>

        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-3">
          {job.description || "Tidak ada deskripsi lowongan."}
        </p>

        <div className="mt-4 flex items-center justify-between text-[11px] sm:text-xs text-slate-400 border-t border-slate-100 pt-3">
          <span>Dibuat: {formattedDate}</span>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onViewCandidates(job.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 active:bg-blue-800 transition"
          >
            <Users className="h-3.5 w-3.5" />
            <span className="truncate">Lihat Kandidat</span>
          </button>

          <button
            onClick={() => onDelete(job)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/40 px-3 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 hover:border-rose-300 transition"
          >
            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
            <span className="truncate">Hapus Lowongan</span>
          </button>
        </div>

        <button
          onClick={handleCopyLink}
          className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            copied
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-blue-600 hover:border-slate-300"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Link Berhasil Disalin</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5 text-slate-500" />
              <span>Salin Link Lowongan</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
