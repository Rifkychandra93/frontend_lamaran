import React, { ChangeEvent, FormEvent } from "react";
import { UploadCloud, FileCheck, Loader2, Send, AlertTriangle } from "lucide-react";
import Alert from "./Alert";

interface ApplicationFormProps {
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  file: File | null;
  submitting: boolean;
  message: string;
  error: string;
}

export default function ApplicationForm({
  onSubmit,
  onFileChange,
  file,
  submitting,
  message,
  error,
}: ApplicationFormProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-900">Kirim Lamaran Pekerjaan</h2>
        <p className="mt-1 text-xs font-medium leading-relaxed text-slate-500">
          Upload CV kamu dalam format PDF. Sistem otomatis akan membaca &amp; memproses kualifikasimu.
        </p>
      </div>

      {error && <Alert type="error" message={error} className="mb-5" />}

      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
            Dokumen CV (Format PDF)
          </label>

          <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-6 text-center transition hover:border-blue-500 hover:bg-blue-50/30 group">
            <input
              id="cv-upload"
              type="file"
              accept="application/pdf"
              onChange={onFileChange}
              className="absolute inset-0 cursor-pointer opacity-0 w-full h-full"
            />

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 group-hover:scale-110 transition-transform mb-3">
              <UploadCloud className="h-6 w-6" />
            </div>

            <p className="text-sm font-semibold text-slate-800">
              Klik atau tarik file CV ke sini
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Format khusus PDF, Ukuran Maksimal 5 MB
            </p>
          </div>
        </div>

        {file && (
          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/60 p-3 text-xs font-semibold text-blue-900">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <FileCheck className="h-5 w-5 shrink-0 text-blue-600" />
              <span className="truncate">{file.name}</span>
            </div>
            <span className="shrink-0 rounded-md bg-blue-200/80 px-2 py-0.5 text-[10px] text-blue-800">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !file}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memproses
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Kirim Lamaran Sekarang
            </>
          )}
        </button>
      </form>
    </div>
  );
}
