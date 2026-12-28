"use client";

import React, { useState } from "react";
import { InterviewEvent } from "./types";
import {
  X,
  Calendar,
  Clock,
  Video,
  ExternalLink,
  Mail,
  User,
  Phone,
  Briefcase,
  Copy,
  Check,
  Edit,
  Trash2,
  AlertCircle,
  FileText,
} from "lucide-react";
import ConfirmModal from "@/components/shared/ConfirmModal";
import Link from "next/link";
import { formatFullDate, formatTime24h } from "@/lib/dateUtils";

interface InterviewDetailModalProps {
  show: boolean;
  event: InterviewEvent | null;
  onClose: () => void;
  onEdit: (event: InterviewEvent) => void;
  onDelete: (eventId: string) => Promise<void>;
}

export default function InterviewDetailModal({
  show,
  event,
  onClose,
  onEdit,
  onDelete,
}: InterviewDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!show || !event) return null;

  const candidate = event.application?.cv;
  const candidateName = candidate?.name || "Kandidat Tanpa Nama";
  const candidateEmail = candidate?.email || "-";
  const candidatePhone = candidate?.phone || "-";
  const jobTitle = event.application?.job?.title || "Posisi Pekerjaan";
  const matchScore = candidate?.matchScore;

  const stage = (event.stage || "INTERVIEW_1").toUpperCase();
  let stageLabel = "Interview Tahap 1";
  let headerGradient = "from-blue-600 to-indigo-700";
  let stageBadgeClass = "bg-white/15 text-blue-100";

  if (stage.includes("3") || stage === "INTERVIEW_3") {
    stageLabel = "Interview Tahap 3";
    headerGradient = "from-emerald-600 to-teal-700";
    stageBadgeClass = "bg-white/15 text-emerald-100";
  } else if (stage.includes("2") || stage === "INTERVIEW_2") {
    stageLabel = "Interview Tahap 2";
    headerGradient = "from-purple-600 to-violet-700";
    stageBadgeClass = "bg-white/15 text-purple-100";
  }

  const interviewDateObj = new Date(event.interviewDate);
  const formattedDate = interviewDateObj.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const formattedTime = interviewDateObj.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleCopyLink = () => {
    if (event.meetLink) {
      navigator.clipboard.writeText(event.meetLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      await onDelete(event.id);
      setShowConfirmDelete(false);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
          <div className={`bg-gradient-to-r ${headerGradient} p-6 text-white relative`}>
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold opacity-80">
                <Calendar className="h-4 w-4" />
                Detail Jadwal Interview
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${stageBadgeClass}`}>
                {stageLabel}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-1">
              {candidateName}
            </h3>

            <div className="flex items-center gap-2 text-sm flex-wrap">
              <span className="flex items-center gap-1 font-medium bg-white/10 px-2.5 py-0.5 rounded-full text-xs">
                <Briefcase className="h-3.5 w-3.5" />
                {jobTitle}
              </span>
              {matchScore && (
                <span className="flex items-center gap-1 font-bold bg-emerald-400/20 text-emerald-200 px-2.5 py-0.5 rounded-full text-xs">
                  ATS: {matchScore}%
                </span>
              )}
            </div>
          </div>

          <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs text-blue-800 font-medium">
                  Waktu Pelaksanaan
                </p>
                <p className="text-base font-bold text-slate-900">
                  {formattedDate}
                </p>
                <p className="text-xs font-semibold text-blue-700">
                  Pukul {formattedTime} WIB
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Informasi Pelamar
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    Email
                  </div>
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {candidateEmail}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    Telepon
                  </div>
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {candidatePhone}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Google Meet Link
              </h4>

              {event.meetLink ? (
                <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Video className="h-5 w-5" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-emerald-900">
                        Link Meeting Tersedia
                      </p>
                      <p className="text-xs text-emerald-700 truncate font-mono">
                        {event.meetLink}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleCopyLink}
                      className="p-2 rounded-xl border border-blue-300 bg-white hover:bg-blue-100 text-blue-800 transition cursor-pointer text-xs font-semibold flex items-center gap-1"
                      title="Salin Link"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-blue-600" />
                      ) : (
                        <Copy className="h-4 w-4 text-blue-700" />
                      )}
                    </button>
                    <a
                      href={event.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs shadow-xs transition flex items-center gap-1.5"
                    >
                      Buka Meet
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                  <p className="text-xs font-medium text-slate-600">
                    Belum ada link Google Meet yang dilampirkan.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-100/80 border border-slate-200">
              <span className="text-slate-600 font-medium">
                Notifikasi Undangan Email:
              </span>
              {event.emailSent ? (
                <span className="flex items-center gap-1 font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                  <Check className="h-3.5 w-3.5" />
                  Sudah Terkirim
                </span>
              ) : (
                <span className="flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Belum Terkirim
                </span>
              )}
            </div>
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              onClick={() => setShowConfirmDelete(true)}
              className="px-3.5 py-2 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Jadwal
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose();
                  onEdit(event);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-semibold text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Edit className="h-3.5 w-3.5" />
                Ubah Jadwal
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        show={showConfirmDelete}
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleDeleteConfirm}
        title="Hapus Jadwal Interview?"
        message={`Apakah Anda yakin ingin menghapus jadwal interview untuk ${candidateName}? Status pelamar akan dikembalikan.`}
        confirmLabel={isDeleting ? "Deleting..." : "Ya, Hapus"}
        cancelLabel="Batal"
        variant="danger"
      />
    </>
  );
}
