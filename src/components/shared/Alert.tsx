import React from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

interface AlertProps {
  type: "success" | "error" | "info";
  message: string;
  className?: string;
}

export default function Alert({ type, message, className = "" }: AlertProps) {
  if (!message) return null;

  if (type === "error") {
    return (
      <div className={`flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 ${className}`}>
        <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
        <p className="font-medium leading-relaxed">{message}</p>
      </div>
    );
  }

  if (type === "success") {
    return (
      <div className={`flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 ${className}`}>
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
        <p className="font-medium leading-relaxed">{message}</p>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800 ${className}`}>
      <Info className="h-5 w-5 shrink-0 text-blue-600" />
      <p className="font-medium leading-relaxed">{message}</p>
    </div>
  );
}
