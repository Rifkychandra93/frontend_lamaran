"use client";

import React, { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";
import { CandidateFormSkeleton } from "@/components/shared/Skeleton";
import {
  CANDIDATE_FORM_SECTIONS,
  FORM_INTRO,
  FormFieldDef,
} from "./formSchema";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Building2,
  Upload,
  FileText,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
} from "lucide-react";

interface PublicCandidateFormInfo {
  id: string;
  status: "SENT" | "CONTINUING" | "DECLINED" | "SUBMITTED" | string;
  willContinue: boolean | null;
  declineReason?: string | null;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  applicationStatus: string;
}

interface CandidateFormPageContentProps {
  formId: string;
}

export default function CandidateFormPageContent({
  formId,
}: CandidateFormPageContentProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState<PublicCandidateFormInfo | null>(null);

  const [showDecisionPopup, setShowDecisionPopup] = useState(false);
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);
  const [decisionError, setDecisionError] = useState("");
  const [declineReason, setDeclineReason] = useState("");

  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [formValues, setFormValues] = useState<Record<string, any>>({
    tingkatPendidikan: [],
  });
  const [ijazahSmaFile, setIjazahSmaFile] = useState<File | null>(null);
  const [ijazahUnivFile, setIjazahUnivFile] = useState<File | null>(null);
  const [sectionError, setSectionError] = useState("");
  const [submittingForm, setSubmittingForm] = useState(false);

  useEffect(() => {
    async function loadForm() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`${API_URL}/candidate-forms/public/${formId}`);
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Formulir tidak ditemukan");
        }
        const data: PublicCandidateFormInfo = json.data;
        setInfo(data);
        setFormValues((prev) => ({
          ...prev,
          nama: data.candidateName && data.candidateName !== "Kandidat" ? data.candidateName : "",
          email: data.candidateEmail || "",
          posisiPekerjaan: data.jobTitle || "",
        }));
        if (data.status === "SENT" && data.willContinue === null) {
          setShowDecisionPopup(true);
        }
      } catch (err: any) {
        setError(err.message || "Gagal memuat formulir pelamar");
      } finally {
        setLoading(false);
      }
    }

    if (formId) {
      loadForm();
    }
  }, [formId]);

  async function handleDecision(willContinue: boolean) {
    setDecisionSubmitting(true);
    setDecisionError("");
    try {
      const res = await fetch(
        `${API_URL}/candidate-forms/public/${formId}/decision`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            willContinue,
            declineReason: willContinue ? undefined : declineReason,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal menyimpan konfirmasi");
      }

      setInfo((prev) =>
        prev
          ? {
              ...prev,
              status: willContinue ? "CONTINUING" : "DECLINED",
              willContinue,
              declineReason: willContinue ? null : declineReason,
            }
          : prev
      );
      setShowDecisionPopup(false);
    } catch (err: any) {
      setDecisionError(err.message || "Terjadi kesalahan saat menyimpan konfirmasi");
    } finally {
      setDecisionSubmitting(false);
    }
  }

  function updateField(key: string, value: any) {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (sectionError) setSectionError("");
  }

  function toggleCheckbox(key: string, option: string) {
    const current: string[] = Array.isArray(formValues[key]) ? formValues[key] : [];
    const exists = current.includes(option);
    const next = exists
      ? current.filter((item) => item !== option)
      : [...current, option];
    updateField(key, next);
  }

  function validateSection(sectionIndex: number): boolean {
    const section = CANDIDATE_FORM_SECTIONS[sectionIndex];
    for (const field of section.fields) {
      if (!field.required) continue;
      const val = formValues[field.key];
      const empty =
        val === undefined ||
        val === null ||
        (typeof val === "string" && val.trim() === "") ||
        (Array.isArray(val) && val.length === 0);

      if (empty) {
        setSectionError(`Pertanyaan "${field.label}" wajib diisi.`);
        return false;
      }

      if (
        field.allowOther &&
        val === "Lainnya" &&
        (!formValues[`${field.key}Lainnya`] ||
          String(formValues[`${field.key}Lainnya`]).trim() === "")
      ) {
        setSectionError(`Isian "${field.label} (Lainnya)" wajib diisi.`);
        return false;
      }
    }
    setSectionError("");
    return true;
  }

  function handleNextSection() {
    if (!validateSection(currentSectionIdx)) return;
    setCurrentSectionIdx((prev) =>
      Math.min(CANDIDATE_FORM_SECTIONS.length - 1, prev + 1)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePrevSection() {
    setSectionError("");
    setCurrentSectionIdx((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!validateSection(currentSectionIdx)) return;

    setSubmittingForm(true);
    setSectionError("");

    try {
      const payload = new FormData();
      payload.append("formData", JSON.stringify(formValues));
      if (ijazahSmaFile) {
        payload.append("ijazahSma", ijazahSmaFile);
      }
      if (ijazahUnivFile) {
        payload.append("ijazahUniv", ijazahUnivFile);
      }

      const res = await fetch(
        `${API_URL}/candidate-forms/public/${formId}/submit`,
        {
          method: "POST",
          body: payload,
        }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal mengirimkan formulir");
      }

      setInfo((prev) =>
        prev
          ? {
              ...prev,
              status: "SUBMITTED",
              willContinue: true,
            }
          : prev
      );
    } catch (err: any) {
      setSectionError(err.message || "Gagal mengirimkan data formulir");
    } finally {
      setSubmittingForm(false);
    }
  }

  function renderField(field: FormFieldDef) {
    if (field.type === "radio") {
      const selectedVal = formValues[field.key] || "";
      return (
        <div className="space-y-2.5">
          {(field.options || []).map((opt) => (
            <label
              key={opt}
              className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition ${
                selectedVal === opt
                  ? "border-blue-600 bg-blue-50/70 text-blue-900 font-semibold"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <input
                type="radio"
                name={field.key}
                value={opt}
                checked={selectedVal === opt}
                onChange={() => updateField(field.key, opt)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <span>{opt}</span>
            </label>
          ))}
          {field.allowOther && selectedVal === "Lainnya" && (
            <input
              type="text"
              value={formValues[`${field.key}Lainnya`] || ""}
              onChange={(e) =>
                updateField(`${field.key}Lainnya`, e.target.value)
              }
              placeholder="Sebutkan jumlah saudara..."
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          )}
        </div>
      );
    }

    if (field.type === "checkbox") {
      const selectedArr: string[] = Array.isArray(formValues[field.key])
        ? formValues[field.key]
        : [];
      return (
        <div className="space-y-2.5">
          {(field.options || []).map((opt) => {
            const checked = selectedArr.includes(opt);
            return (
              <label
                key={opt}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition ${
                  checked
                    ? "border-blue-600 bg-blue-50/70 text-blue-900 font-semibold"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleCheckbox(field.key, opt)}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      );
    }

    if (field.type === "textarea") {
      return (
        <textarea
          rows={3}
          value={formValues[field.key] || ""}
          onChange={(e) => updateField(field.key, e.target.value)}
          placeholder="Jawaban Anda"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition"
        />
      );
    }

    if (field.type === "file") {
      const selectedFile =
        field.fileKey === "ijazahSma" ? ijazahSmaFile : ijazahUnivFile;
      const setFile =
        field.fileKey === "ijazahSma" ? setIjazahSmaFile : setIjazahUnivFile;

      return (
        <div className="space-y-2">
          <label className="flex items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:bg-blue-50/40 cursor-pointer transition">
            <Upload className="h-4 w-4 text-blue-600" />
            <span>
              {selectedFile
                ? selectedFile.name
                : "Tambahkan File (PDF, JPG, PNG maks. 10MB)"}
            </span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setFile(file);
              }}
              className="hidden"
            />
          </label>
          {selectedFile && (
            <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-1.5 text-xs text-blue-800">
              <span className="flex items-center gap-1.5 truncate">
                <FileText className="h-3.5 w-3.5 shrink-0" />
                {selectedFile.name}
              </span>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="font-bold text-rose-600 hover:underline ml-2 shrink-0"
              >
                Hapus
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <input
        type={field.type === "email" ? "email" : "text"}
        value={formValues[field.key] || ""}
        onChange={(e) => updateField(field.key, e.target.value)}
        placeholder={field.placeholder || "Jawaban Anda"}
        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition"
      />
    );
  }

  if (loading) {
    return <CandidateFormSkeleton />;
  }

  if (error || !info) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="h-16 w-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mb-4">
          <XCircle className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">
          Formulir Tidak Ditemukan
        </h2>
        <p className="text-sm text-slate-500 max-w-md">
          {error || "Tautan formulir tidak valid atau sudah tidak tersedia."}
        </p>
      </div>
    );
  }

  const currentSection = CANDIDATE_FORM_SECTIONS[currentSectionIdx];
  const isLastSection =
    currentSectionIdx === CANDIDATE_FORM_SECTIONS.length - 1;

  return (
    <div className="min-h-screen bg-slate-100/80 py-8 px-4 sm:px-6">
      {showDecisionPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="space-y-2 text-center">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
                <Building2 className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Konfirmasi Tahap Interview Selanjutnya
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Halo <strong>{info.candidateName}</strong>, untuk posisi{" "}
                <strong>{info.jobTitle}</strong>, apakah Anda bersedia melanjutkan
                ke tahap interview selanjutnya?
              </p>
            </div>

            {decisionError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{decisionError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-600">
                Catatan / Alasan jika tidak melanjutkan (opsional)
              </label>
              <textarea
                rows={2}
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                placeholder="Isi jika Anda memilih tidak melanjutkan..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-600 focus:bg-white transition"
              />
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                disabled={decisionSubmitting}
                onClick={() => handleDecision(true)}
                className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-3 text-xs font-bold text-white shadow-sm transition cursor-pointer"
              >
                {decisionSubmitting
                  ? "Memproses..."
                  : "Ya, Saya Bersedia Melanjutkan"}
              </button>
              <button
                type="button"
                disabled={decisionSubmitting}
                onClick={() => handleDecision(false)}
                className="w-full rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 px-4 py-3 text-xs font-bold text-rose-700 transition cursor-pointer"
              >
                Tidak, Saya Tidak Melanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto space-y-5">
        <div className="rounded-3xl border-t-8 border-t-blue-600 border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              PT 4net Prima Solusi
            </span>
            <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
              {info.jobTitle}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {FORM_INTRO.title}
          </h1>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
            {FORM_INTRO.description}
          </p>
        </div>

        {info.status === "DECLINED" ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 border border-rose-200 text-rose-600">
              <XCircle className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Konfirmasi Tidak Melanjutkan Tersimpan
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Terima kasih atas konfirmasi Anda. Status lamaran Anda telah
              diperbarui menjadi Tidak Melanjutkan.
            </p>
          </div>
        ) : info.status === "SUBMITTED" ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Form Data Pelamar Berhasil Dikirim
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Terima kasih, {info.candidateName}. Data Anda telah kami terima
              dan akan ditinjau oleh tim rekrutmen sebelum tahap interview
              selanjutnya.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitForm} className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs flex items-center justify-between gap-4">
              <span className="text-xs font-bold text-slate-700">
                Bagian {currentSectionIdx + 1} dari{" "}
                {CANDIDATE_FORM_SECTIONS.length}
              </span>
              <div className="flex-1 max-w-xs h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{
                    width: `${
                      ((currentSectionIdx + 1) /
                        CANDIDATE_FORM_SECTIONS.length) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {currentSection.title}
                </h2>
                {currentSection.description && (
                  <p className="mt-1 text-xs text-slate-500">
                    {currentSection.description}
                  </p>
                )}
              </div>

              {sectionError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{sectionError}</span>
                </div>
              )}

              <div className="space-y-5">
                {currentSection.fields.map((field) => (
                  <div
                    key={field.key}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 space-y-2.5"
                  >
                    <label className="block text-sm font-bold text-slate-800">
                      {field.label}
                      {field.required && (
                        <span className="text-rose-600 ml-1">*</span>
                      )}
                    </label>
                    {renderField(field)}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={currentSectionIdx === 0 || submittingForm}
                  onClick={handlePrevSection}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>

                {!isLastSection ? (
                  <button
                    type="button"
                    onClick={handleNextSection}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition cursor-pointer"
                  >
                    Berikutnya
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submittingForm}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition cursor-pointer"
                  >
                    {submittingForm && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {submittingForm ? "Mengirim..." : "Kirim Formulir"}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
