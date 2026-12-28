import React from "react";
import { CheckCircle2, Copy, Check, ExternalLink, X } from "lucide-react";
import { useState } from "react";

interface JobSuccessModalProps {
  show: boolean;
  onClose: () => void;
  title: string;
  slug: string;
}

export default function JobSuccessModal({
  show,
  onClose,
  title,
  slug,
}: JobSuccessModalProps) {
  const [copied, setCopied] = useState(false);

  if (!show) return null;

  const publicUrl = typeof window !== "undefined"
    ? `${window.location.origin}/jobs/${slug}`
    : `/jobs/${slug}`;

  function handleCopy() {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl transition-all my-8 text-center">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 mb-4 border border-emerald-200">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <h3 className="text-2xl font-extrabold text-slate-900">
          Lowongan Berhasil Dibuat!
        </h3>

        <p className="mt-2 text-xs font-medium text-slate-500 leading-relaxed">
          Posisi <span className="font-bold text-slate-800">"{title}"</span> telah aktif dan siap menerima berkas lamaran dari calon kandidat.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Link Publik Lowongan
          </label>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={publicUrl}
              className="w-full bg-transparent text-xs font-mono font-medium text-slate-800 outline-none truncate"
            />
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <ExternalLink className="h-4 w-4 text-blue-600" />
            Pratinjau Halaman
          </a>

          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
