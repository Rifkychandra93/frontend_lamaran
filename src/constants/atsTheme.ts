export const ATSColors = {
  bg: "#F3F6FB",
  card: "#FFFFFF",
  surface: "#EEF2F7",
  border: "#E2E8F0",
  borderLight: "#F1F5F9",
  textPrimary: "#0F172A",
  textSecondary: "#334155",
  textMuted: "#64748B",
  textSubtle: "#94A3B8",

  navy900: "#0B1528",
  navy800: "#102447",

  blue600: "#2563EB",
  blue700: "#1D4ED8",
  blue500: "#3B82F6",
  blue50: "#EFF6FF",
  blue100: "#DBEAFE",
  blue200: "#BFDBFE",

  emerald600: "#059669",
  emerald700: "#047857",
  emerald50: "#ECFDF5",
  emerald200: "#A7F3D0",

  amber600: "#D97706",
  amber700: "#B45309",
  amber50: "#FFFBEB",
  amber200: "#FDE68A",

  rose600: "#E11D48",
  rose700: "#BE123C",
  rose50: "#FFF1F2",
  rose200: "#FECDD3",

  purple600: "#9333EA",
  purple700: "#7E22CE",
  purple50: "#FAF5FF",
  purple200: "#E9D5FF",

  indigo600: "#4F46E5",
  indigo700: "#4338CA",
  indigo50: "#EEF2FF",
  indigo200: "#C7D2FE",

  sky600: "#0284C7",
  sky700: "#0369A1",
  sky50: "#F0F9FF",
  sky200: "#BAE6FD",
} as const;

export interface StatusStyle {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export function getStatusStyle(status: string): StatusStyle {
  const normalized = (status || "").toLowerCase();

  if (normalized === "active" || normalized === "aktif" || normalized === "true") {
    return {
      label: "Aktif",
      bg: ATSColors.emerald50,
      text: ATSColors.emerald700,
      border: ATSColors.emerald200,
      dot: "#10B981",
    };
  }
  if (normalized === "inactive" || normalized === "nonaktif" || normalized === "false") {
    return {
      label: "Ditutup",
      bg: ATSColors.surface,
      text: ATSColors.textMuted,
      border: ATSColors.border,
      dot: ATSColors.textSubtle,
    };
  }
  if (normalized === "accepted" || normalized === "diterima") {
    return {
      label: "Diterima",
      bg: ATSColors.blue50,
      text: ATSColors.blue700,
      border: ATSColors.blue200,
      dot: ATSColors.blue600,
    };
  }
  if (normalized === "rejected" || normalized === "ditolak") {
    return {
      label: "Ditolak",
      bg: ATSColors.rose50,
      text: ATSColors.rose700,
      border: ATSColors.rose200,
      dot: ATSColors.rose600,
    };
  }
  if (normalized === "review" || normalized === "in_review" || normalized === "proses") {
    return {
      label: "Dalam Proses",
      bg: ATSColors.amber50,
      text: ATSColors.amber700,
      border: ATSColors.amber200,
      dot: "#F59E0B",
    };
  }
  if (normalized.startsWith("waiting_confirmation")) {
    const stageNum = normalized.slice(-1);
    return {
      label: `Menunggu Konfirmasi ${stageNum}`,
      bg: ATSColors.sky50,
      text: ATSColors.sky700,
      border: ATSColors.sky200,
      dot: ATSColors.sky600,
    };
  }
  if (normalized === "interview" || normalized === "interview_1") {
    return {
      label: normalized === "interview_1" ? "Interview 1" : "Interview & Meet",
      bg: ATSColors.blue50,
      text: ATSColors.blue700,
      border: ATSColors.blue200,
      dot: ATSColors.blue600,
    };
  }
  if (normalized === "interview_2") {
    return {
      label: "Interview 2",
      bg: ATSColors.purple50,
      text: ATSColors.purple700,
      border: ATSColors.purple200,
      dot: ATSColors.purple600,
    };
  }
  if (normalized === "interview_3") {
    return {
      label: "Interview 3",
      bg: ATSColors.indigo50,
      text: ATSColors.indigo700,
      border: ATSColors.indigo200,
      dot: ATSColors.indigo600,
    };
  }
  if (normalized === "interview_rejected") {
    return {
      label: "Menolak Interview",
      bg: ATSColors.rose50,
      text: ATSColors.rose700,
      border: ATSColors.rose200,
      dot: ATSColors.rose600,
    };
  }
  if (normalized === "not_continuing") {
    return {
      label: "Tidak Melanjutkan",
      bg: ATSColors.rose50,
      text: ATSColors.rose700,
      border: ATSColors.rose200,
      dot: ATSColors.rose600,
    };
  }
  if (normalized === "reschedule_requested") {
    return {
      label: "Minta Reschedule",
      bg: ATSColors.amber50,
      text: ATSColors.amber700,
      border: ATSColors.amber200,
      dot: ATSColors.amber600,
    };
  }
  if (normalized === "confirmed") {
    return {
      label: "Terkonfirmasi",
      bg: ATSColors.emerald50,
      text: ATSColors.emerald700,
      border: ATSColors.emerald200,
      dot: ATSColors.emerald600,
    };
  }
  if (normalized === "scheduled") {
    return {
      label: "Dijadwalkan",
      bg: ATSColors.sky50,
      text: ATSColors.sky700,
      border: ATSColors.sky200,
      dot: ATSColors.sky600,
    };
  }
  if (normalized === "declined") {
    return {
      label: "Ditolak Kandidat",
      bg: ATSColors.rose50,
      text: ATSColors.rose700,
      border: ATSColors.rose200,
      dot: ATSColors.rose600,
    };
  }

  return {
    label: status || "-",
    bg: ATSColors.surface,
    text: ATSColors.textSecondary,
    border: ATSColors.border,
    dot: ATSColors.textMuted,
  };
}
