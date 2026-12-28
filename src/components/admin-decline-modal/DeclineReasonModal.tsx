"use client";

import React from "react";
import { X, MessageSquareX, Calendar, User, Mail, Phone, Briefcase } from "lucide-react";

interface DeclineReasonModalProps {
  show: boolean;
  onClose: () => void;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  jobTitle: string;
  declineReason?: string | null;
}

export default function DeclineReasonModal({
  show,
  onClose,
  candidateName,
  candidateEmail,
  candidatePhone,
  jobTitle,
  declineReason,
}: DeclineReasonModalProps) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="bg-rose-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/20 text-white flex items-center justify-center shadow-xs">
              <MessageSquareX className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Alasan Menolak Interview</h3>
              <p className="text-xs text-rose-100">Kandidat: {candidateName}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-rose-700 text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Briefcase className="h-3.5 w-3.5 text-blue-600 shrink-0" />
              <span>Posisi: <strong>{jobTitle}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{candidateEmail}</span>
            </div>
            {candidatePhone && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{candidatePhone}</span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Pesan / Alasan Penolakan dari Pelamar:
            </label>
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 text-slate-800 text-xs font-medium leading-relaxed">
              {declineReason || "Kandidat memilih menolak undangan interview tanpa memberikan catatan tambahan."}
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-xl transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
