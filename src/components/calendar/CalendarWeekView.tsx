"use client";

import React from "react";
import { InterviewEvent } from "./types";
import { Video, Clock, User, Plus } from "lucide-react";
import { formatTime24h } from "@/lib/dateUtils";

interface CalendarWeekViewProps {
  currentDate: Date;
  events: InterviewEvent[];
  onSelectEvent: (event: InterviewEvent) => void;
  onSelectDate: (date: Date) => void;
}

export default function CalendarWeekView({
  currentDate,
  events,
  onSelectEvent,
  onSelectDate,
}: CalendarWeekViewProps) {
  const date = new Date(currentDate);
  let dayOfWeek = date.getDay() - 1;
  if (dayOfWeek === -1) dayOfWeek = 6;

  const startOfWeek = new Date(date);
  startOfWeek.setDate(date.getDate() - dayOfWeek);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const today = new Date();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80 divide-x divide-slate-200/60">
        {weekDays.map((day, idx) => {
          const isToday =
            today.getFullYear() === day.getFullYear() &&
            today.getMonth() === day.getMonth() &&
            today.getDate() === day.getDate();

          const dayName = day.toLocaleDateString("id-ID", { weekday: "short" });
          const dayNum = day.getDate();

          return (
            <div
              key={idx}
              className="py-3 px-2 text-center flex flex-col items-center justify-center gap-1"
            >
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {dayName}
              </span>
              <span
                className={`inline-flex items-center justify-center text-xs font-bold rounded-lg h-7 w-7 ${
                  isToday
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-800"
                }`}
              >
                {dayNum}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-7 divide-x divide-slate-100 bg-slate-50/20 min-h-[380px]">
        {weekDays.map((day, idx) => {
          const dayEvents = events.filter((e) => {
            const eDate = new Date(e.interviewDate);
            return (
              eDate.getFullYear() === day.getFullYear() &&
              eDate.getMonth() === day.getMonth() &&
              eDate.getDate() === day.getDate()
            );
          });

          dayEvents.sort(
            (a, b) =>
              new Date(a.interviewDate).getTime() -
              new Date(b.interviewDate).getTime()
          );

          return (
            <div
              key={idx}
              className="p-2 space-y-2 hover:bg-slate-50/60 transition group flex flex-col justify-between"
            >
              <div className="space-y-2">
                {dayEvents.map((event) => {
                  const eventTime = formatTime24h(event.interviewDate);

                  const stage = (event.stage || "INTERVIEW_1").toUpperCase();
                  let stageBorderClass = "border-slate-200 hover:border-blue-400";
                  let stageBadgeClass = "bg-blue-50 text-blue-700 border-blue-200";
                  
                  if (stage.includes("3") || stage === "INTERVIEW_3") {
                    stageBorderClass = "border-emerald-200 hover:border-emerald-400";
                    stageBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
                  } else if (stage.includes("2") || stage === "INTERVIEW_2") {
                    stageBorderClass = "border-purple-200 hover:border-purple-400";
                    stageBadgeClass = "bg-purple-50 text-purple-700 border-purple-200";
                  }

                  return (
                    <div
                      key={event.id}
                      onClick={() => onSelectEvent(event)}
                      className={`p-2.5 rounded-xl bg-white border ${stageBorderClass} hover:shadow-md cursor-pointer transition flex flex-col gap-1.5`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                        <span className="truncate">
                          {event.application?.cv?.name || "Kandidat"}
                        </span>
                        {event.meetLink && (
                          <span className="p-1 rounded-md bg-emerald-50 text-emerald-600 shrink-0">
                            <Video className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600">
                        <Clock className="h-3 w-3" />
                        <span>{eventTime} WIB</span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {event.application?.job?.title && (
                          <span className="text-[10px] text-slate-500 font-medium truncate bg-slate-100 px-2 py-0.5 rounded-md inline-block">
                            {event.application.job.title}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {dayEvents.length === 0 && (
                  <div className="text-center py-8 text-[11px] text-slate-400 font-medium">
                    Tidak ada jadwal
                  </div>
                )}
              </div>

              <button
                onClick={() => onSelectDate(day)}
                className="w-full py-1.5 px-2 rounded-lg border border-dashed border-slate-200 text-slate-400 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 text-[11px] font-medium transition cursor-pointer flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100"
              >
                <Plus className="h-3 w-3" />
                Tambah
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
