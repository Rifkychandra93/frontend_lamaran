"use client";

import React, { FormEvent, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Plus, FileText, Sparkles } from "lucide-react";

interface JobModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  title: string;
  onTitleChange: (val: string) => void;
  slug: string;
  onSlugChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  requirements: string;
  onRequirementsChange: (val: string) => void;
  creating: boolean;
}

export default function JobModal({
  show,
  onClose,
  onSubmit,
  title,
  onTitleChange,
  slug,
  onSlugChange,
  description,
  onDescriptionChange,
  requirements,
  onRequirementsChange,
  creating,
}: JobModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!show || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl transition-all my-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Tambah Lowongan Pekerjaan
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Buat posisi baru untuk calon kandidat
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="title"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Judul Posisi Pekerjaan
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Contoh: Senior Fullstack Developer"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Deskripsi Pekerjaan
            </label>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder="Tuliskan tanggung jawab utama dan ringkasan posisi..."
              className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="requirements"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Persyaratan Kandidat
            </label>
            <textarea
              id="requirements"
              rows={3}
              value={requirements}
              onChange={(e) => onRequirementsChange(e.target.value)}
              placeholder="Contoh: Menguasai Node.js, Next.js, Postgres, dan pengalaman min 2 tahun..."
              className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex gap-3 border-t border-slate-100 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={creating}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {creating ? (
                <>
                  <Sparkles className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Buat Lowongan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
