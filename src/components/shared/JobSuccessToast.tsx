import React, { useState } from "react";
import { Check, Copy, ExternalLink, X } from "lucide-react";

interface JobSuccessToastProps {
  show: boolean;
  onClose: () => void;
  title: string;
  slug: string;
}

export default function JobSuccessToast({
  show,
  onClose,
  title,
  slug,
}: JobSuccessToastProps) {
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
    <div className="fixed top-5 right-5 z-50 w-full max-w-md animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-bold text-sm">
            ✓
          </div>
          <div className="flex-1 pr-4">
            <h4 className="text-sm font-bold text-slate-900">
              Lowongan Berhasil Dibuat
            </h4>
            <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
              Posisi <span className="font-semibold text-slate-800">"{title}"</span> telah aktif.
            </p>

            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Link Tersalin" : "Salin Link"}
              </button>

              <a
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                <ExternalLink className="h-3.5 w-3.5 text-blue-600" />
                Lihat
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
