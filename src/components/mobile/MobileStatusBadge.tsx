"use client";

import { getStatusStyle } from "@/constants/atsTheme";

interface MobileStatusBadgeProps {
  status: string;
  label?: string;
}

export function MobileStatusBadge({ status, label }: MobileStatusBadgeProps) {
  const s = getStatusStyle(status);

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold leading-none whitespace-nowrap"
      style={{
        backgroundColor: s.bg,
        borderColor: s.border,
        color: s.text,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: s.dot }}
      />
      <span>{label || s.label}</span>
    </span>
  );
}
