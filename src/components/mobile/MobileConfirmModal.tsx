"use client";

import { AlertTriangle } from "lucide-react";

interface MobileConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function MobileConfirmModal({
  visible,
  title,
  message,
  confirmText = "Ya, Lanjutkan",
  cancelText = "Batal",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: MobileConfirmModalProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-6">
      <div className="w-full max-w-[340px] bg-white rounded-[24px] p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              destructive
                ? "bg-[#FFF1F2] text-[#E11D48]"
                : "bg-[#EFF6FF] text-[#2563EB]"
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-[16px] font-extrabold text-[#0F172A]">{title}</h3>
        </div>

        <p className="text-[13px] text-[#64748B] leading-5">{message}</p>

        <div className="flex items-center gap-2.5 mt-5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="flex-1 h-11 rounded-[12px] bg-[#F3F6FB] border border-[#E2E8F0] text-[#334155] text-[13px] font-bold cursor-pointer disabled:opacity-60"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`flex-1 h-11 rounded-[12px] text-white text-[13px] font-bold cursor-pointer disabled:opacity-60 ${
              destructive
                ? "bg-[#E11D48] hover:bg-[#BE123C]"
                : "bg-[#2563EB] hover:bg-[#1D4ED8]"
            }`}
          >
            {busy ? "Memproses..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
