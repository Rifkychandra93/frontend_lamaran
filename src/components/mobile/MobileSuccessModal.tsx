"use client";

import { Check } from "lucide-react";

interface MobileSuccessModalProps {
  visible: boolean;
  title: string;
  message: string;
  buttonText?: string;
  onClose: () => void;
}

export function MobileSuccessModal({
  visible,
  title,
  message,
  buttonText = "Oke, Lanjutkan",
  onClose,
}: MobileSuccessModalProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-6 animate-fade-in">
      <div className="w-full max-w-[340px] bg-white rounded-[28px] px-6 pt-7 pb-5 flex flex-col items-center shadow-2xl">
        <div className="w-[78px] h-[78px] rounded-full bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-[#059669] flex items-center justify-center">
            <Check className="w-8 h-8 text-white stroke-[2.8]" />
          </div>
        </div>

        <h3 className="text-[19px] font-extrabold text-[#0F172A] text-center">
          {title}
        </h3>
        <p className="mt-2 text-[13px] text-[#64748B] text-center leading-5">
          {message}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-12 rounded-[14px] bg-[#059669] hover:bg-[#047857] text-white text-[14px] font-bold transition-colors cursor-pointer"
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
}
