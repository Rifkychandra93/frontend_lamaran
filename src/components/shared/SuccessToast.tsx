import React, { useEffect, useState, useRef } from "react";
import { CheckCircle2, X } from "lucide-react";

export interface SuccessToastProps {
  show: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
  duration?: number;
}

export default function SuccessToast({
  show,
  onClose,
  title,
  message,
  action,
  duration = 3500,
}: SuccessToastProps) {
  const [isRendered, setIsRendered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const closeTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let enterTimer: NodeJS.Timeout;
    let autoDismissTimer: NodeJS.Timeout;

    if (show) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
      setIsRendered(true);
      enterTimer = setTimeout(() => {
        setIsActive(true);
      }, 30);

      autoDismissTimer = setTimeout(() => {
        handleDismiss();
      }, duration);
    } else if (isRendered) {
      handleDismiss();
    }

    return () => {
      clearTimeout(enterTimer);
      clearTimeout(autoDismissTimer);
    };
  }, [show, duration]);

  function handleDismiss() {
    setIsActive(false);
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setIsRendered(false);
      onClose();
    }, 450);
  }

  if (!isRendered) return null;

  return (
    <div className="fixed top-5 right-5 z-[9999] pointer-events-none">
      <div
        className={`w-[calc(100vw-2.5rem)] sm:w-auto sm:max-w-md pointer-events-auto transform transition-all duration-400 ease-in-out ${
          isActive
            ? "translate-x-0 opacity-100"
            : "translate-x-[110%] opacity-0"
        }`}
      >
        <div className="rounded-2xl border border-emerald-200/90 bg-white p-4 sm:p-5 shadow-2xl relative flex items-start gap-3.5 border-l-4 border-l-emerald-500">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shadow-xs">
            <CheckCircle2 className="h-5 w-5" />
          </div>

          <div className="flex-1 pr-6 min-w-0">
            <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
              {title}
            </h4>
            {message && (
              <p className="mt-1 text-xs text-slate-600 leading-relaxed break-words">
                {message}
              </p>
            )}

            {action && (
              <div className="mt-3">
                {action.href ? (
                  <a
                    href={action.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition"
                  >
                    {action.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={action.onClick}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition cursor-pointer"
                  >
                    {action.label}
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleDismiss}
            type="button"
            className="absolute right-2.5 top-2.5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
