import React, { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";

interface ApplicationSuccessToastProps {
  show: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

export default function ApplicationSuccessToast({
  show,
  onClose,
  title = "Lamaran berhasil terkirim!",
  message = "CV sedang dalam proses",
}: ApplicationSuccessToastProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="fixed top-5 right-5 z-50 w-full max-w-sm animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xl relative flex items-start gap-3.5 border-l-4 border-l-emerald-500">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" />
        </div>

        <div className="flex-1 pr-4">
          <h4 className="text-sm font-extrabold text-slate-900 leading-tight">
            {title}
          </h4>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            {message}
          </p>
          <span className="mt-2 block text-[11px] font-semibold text-emerald-700">
            Mohon tunggu informasi selanjutnya
          </span>
        </div>

        <button
          onClick={onClose}
          className="absolute right-2.5 top-2.5 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
