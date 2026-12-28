"use client";

import React, { useState } from "react";
import { API_URL } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import { CandidateFormInfo } from "./CandidateTable";
import { CANDIDATE_FORM_SECTIONS } from "@/components/candidate-form/formSchema";
import { X, Download, FileText, Copy, Check } from "lucide-react";

interface CandidateFormResponseModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName: string;
  form: CandidateFormInfo | null;
}

export default function CandidateFormResponseModal({
  isOpen,
  onClose,
  candidateName,
  form,
}: CandidateFormResponseModalProps) {
  const [copied, setCopied] = useState(false);
  const [fileError, setFileError] = useState("");

  if (!isOpen || !form) return null;

  function formatDateTime(value?: string | null) {
    if (!value) return "-";
    return new Date(value).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  async function handleFileAction(type: "sma" | "univ", download: boolean) {
    if (!form) return;
    setFileError("");
    try {
      const token = getAuthToken();
      const res = await fetch(
        `${API_URL}/candidate-forms/file/${form.id}/${type}${
          download ? "?download=1" : ""
        }`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!res.ok) {
        throw new Error("Gagal memuat berkas ijazah");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (download) {
        const fileName =
          type === "sma"
            ? form.ijazahSmaFileName || "ijazah-sma.pdf"
            : form.ijazahUnivFileName || "ijazah-universitas.pdf";
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        window.open(url, "_blank");
      }
    } catch (err: any) {
      setFileError(err.message || "Gagal membuka berkas");
    }
  }

  function handleCopyUrl() {
    if (!form?.formUrl) return;
    navigator.clipboard.writeText(form.formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function getStatusLabel(status: string) {
    if (status === "SUBMITTED") return "Sudah Mengisi Form";
    if (status === "CONTINUING") return "Bersedia Melanjutkan (Sedang Mengisi)";
    if (status === "DECLINED") return "Tidak Melanjutkan";
    return "Menunggu Konfirmasi Pelamar";
  }

  function getStatusBadgeClass(status: string) {
    if (status === "SUBMITTED")
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (status === "CONTINUING")
      return "bg-blue-50 text-blue-700 border-blue-200";
    if (status === "DECLINED")
      return "bg-rose-50 text-rose-700 border-rose-200";
    return "bg-amber-50 text-amber-700 border-amber-200";
  }

  const formData = form.formData || {};

  function renderDisplayValue(key: string, fileKey?: "ijazahSma" | "ijazahUniv") {
    if (fileKey === "ijazahSma") {
      if (!form?.ijazahSmaFileName) return "-";
      return (
        <div className="flex flex-wrap items-center gap-2 mt-1">
          <span className="text-xs font-semibold text-slate-800">
            {form.ijazahSmaFileName}
          </span>
          <button
            type="button"
            onClick={() => handleFileAction("sma", false)}
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
          >
            <FileText className="h-3 w-3" />
            Lihat
          </button>
          <button
            type="button"
            onClick={() => handleFileAction("sma", true)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3 w-3" />
            Unduh
          </button>
        </div>
      );
    }

    if (fileKey === "ijazahUniv") {
      if (!form?.ijazahUnivFileName) return "-";
      return (
        <div className="flex flex-wrap items-center gap-2 mt-1">
          <span className="text-xs font-semibold text-slate-800">
            {form.ijazahUnivFileName}
          </span>
          <button
            type="button"
            onClick={() => handleFileAction("univ", false)}
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
          >
            <FileText className="h-3 w-3" />
            Lihat
          </button>
          <button
            type="button"
            onClick={() => handleFileAction("univ", true)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3 w-3" />
            Unduh
          </button>
        </div>
      );
    }

    const val = formData[key];
    if (Array.isArray(val)) {
      return val.length > 0 ? val.join(", ") : "-";
    }
    if (key === "banyakSaudara" && val === "Lainnya") {
      return formData.banyakSaudaraLainnya
        ? `Lainnya (${formData.banyakSaudaraLainnya})`
        : "Lainnya";
    }
    if (val === undefined || val === null || String(val).trim() === "") {
      return "-";
    }
    return String(val);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50 px-6 py-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Respon Form Data Pelamar
              </h2>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold ${getStatusBadgeClass(
                  form.status
                )}`}
              >
                {getStatusLabel(form.status)}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600">
              Kandidat: <strong className="text-slate-900">{candidateName}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <span className="block text-[11px] font-bold uppercase text-slate-400">
                Dikirim Pada
              </span>
              <span className="mt-1 block font-bold text-slate-800">
                {formatDateTime(form.sentAt)}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <span className="block text-[11px] font-bold uppercase text-slate-400">
                Konfirmasi Pelamar
              </span>
              <span className="mt-1 block font-bold text-slate-800">
                {formatDateTime(form.respondedAt)}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <span className="block text-[11px] font-bold uppercase text-slate-400">
                Submit Form
              </span>
              <span className="mt-1 block font-bold text-slate-800">
                {formatDateTime(form.submittedAt)}
              </span>
            </div>
          </div>

          {form.formUrl && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs">
              <div className="truncate">
                <span className="font-bold text-blue-900 block">
                  Link Form Internal Pelamar:
                </span>
                <span className="text-blue-700 break-all">{form.formUrl}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-blue-200 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50 shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Link
                  </>
                )}
              </button>
            </div>
          )}

          {fileError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {fileError}
            </div>
          )}

          {form.status === "DECLINED" && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 space-y-2">
              <h3 className="text-sm font-extrabold text-rose-900">
                Pelamar Memilih Tidak Melanjutkan ke Interview Selanjutnya
              </h3>
              <p className="text-xs text-rose-700">
                Status pipeline kandidat telah otomatis diperbarui menjadi{" "}
                <strong>Tidak Melanjutkan</strong>.
              </p>
              {form.declineReason && (
                <div className="mt-2 rounded-xl border border-rose-200 bg-white p-3 text-xs text-slate-700">
                  <span className="block font-bold text-slate-900 mb-1">
                    Alasan Pelamar:
                  </span>
                  <p className="whitespace-pre-line">{form.declineReason}</p>
                </div>
              )}
            </div>
          )}

          {(form.status === "SENT" || form.status === "CONTINUING") && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900 font-medium">
              {form.status === "CONTINUING"
                ? "Pelamar sudah menyetujui untuk melanjutkan ke tahap interview selanjutnya dan sedang mengisi formulir."
                : "Formulir telah dikirimkan ke pelamar dan sedang menunggu konfirmasi serta pengisian data."}
            </div>
          )}

          {form.status === "SUBMITTED" && (
            <div className="space-y-4">
              {CANDIDATE_FORM_SECTIONS.map((section) => (
                <div
                  key={section.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    {section.id}. {section.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {section.fields.map((field) => (
                      <div
                        key={field.key}
                        className="rounded-xl bg-slate-50 border border-slate-100 p-3"
                      >
                        <span className="block text-[11px] font-bold text-slate-500">
                          {field.label}
                        </span>
                        <div className="mt-1 text-xs font-semibold text-slate-900 break-words whitespace-pre-line">
                          {renderDisplayValue(field.key, field.fileKey)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
