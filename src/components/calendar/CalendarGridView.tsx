"use client";

import React from "react";
import { InterviewEvent } from "./types";
import { Video, Clock, Plus } from "lucide-react";
import { formatTime24h } from "@/lib/dateUtils";

interface CalendarGridViewProps {
  currentDate: Date;
  events: InterviewEvent[];
  onSelectEvent: (event: InterviewEvent) => void;
  onSelectDate: (date: Date) => void;
}

export default function CalendarGridView({
  currentDate,
  events,
  onSelectEvent,
  onSelectDate,
}: CalendarGridViewProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  let startDayOfWeek = firstDayOfMonth.getDay() - 1;
  if (startDayOfWeek === -1) startDayOfWeek = 6;

  const totalDaysInMonth = lastDayOfMonth.getDate();

  const prevMonthLastDay = new Date(year, month, 0).getDate();

  const dayNames = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

  const today = new Date();
  const isCurrentMonthToday =
    today.getFullYear() === year && today.getMonth() === month;

  const gridCells: {
    date: Date;
    isCurrentMonth: boolean;
    dayNumber: number;
    isToday: boolean;
  }[] = [];

  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthLastDay - i;
    const date = new Date(year, month - 1, dayNum);
    gridCells.push({
      date,
      isCurrentMonth: false,
      dayNumber: dayNum,
      isToday: false,
    });
  }

  for (let dayNum = 1; dayNum <= totalDaysInMonth; dayNum++) {
    const date = new Date(year, month, dayNum);
    const isToday =
      isCurrentMonthToday && today.getDate() === dayNum;
    gridCells.push({
      date,
      isCurrentMonth: true,
      dayNumber: dayNum,
      isToday,
    });
  }

  const remainingCells = (7 - (gridCells.length % 7)) % 7;
  for (let i = 1; i <= remainingCells; i++) {
    const date = new Date(year, month + 1, i);
    gridCells.push({
      date,
      isCurrentMonth: false,
      dayNumber: i,
      isToday: false,
    });
  }

  const getEventsForDate = (cellDate: Date) => {
    return events.filter((event) => {
      const eDate = new Date(event.interviewDate);
      return (
        eDate.getFullYear() === cellDate.getFullYear() &&
        eDate.getMonth() === cellDate.getMonth() &&
        eDate.getDate() === cellDate.getDate()
      );
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">

      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70">
        {dayNames.map((dayName, idx) => (
          <div
            key={dayName}
            className={`py-3 text-center text-xs font-bold uppercase tracking-wider ${
              idx >= 5 ? "text-rose-500/80" : "text-slate-600"
            }`}
          >
            {dayName}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 bg-slate-50/30">
        {gridCells.map((cell, index) => {
          const dayEvents = getEventsForDate(cell.date);

          return (
            <div
              key={index}
              className={`min-h-[120px] p-2 transition group flex flex-col justify-between ${
                cell.isCurrentMonth
                  ? "bg-white hover:bg-slate-50/80"
                  : "bg-slate-50/40 text-slate-400"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className={`inline-flex items-center justify-center text-xs font-bold rounded-lg h-6 w-6 transition ${
                    cell.isToday
                      ? "bg-blue-600 text-white shadow-xs"
                      : cell.isCurrentMonth
                      ? "text-slate-700"
                      : "text-slate-400"
                  }`}
                >
                  {cell.dayNumber}
                </span>
              </div>
              
              <div className="space-y-1.5 flex-1 overflow-y-auto max-h-[100px] scrollbar-thin">
                {dayEvents.map((event) => {
                  const eventTime = formatTime24h(event.interviewDate);

                  const candidateName =
                    event.application?.cv?.name || "Kandidat";

                  const stage = (event.stage || "INTERVIEW_1").toUpperCase();
                  let stageColorClass = "from-blue-50 to-indigo-50 border-blue-200/80 hover:border-blue-400";
                  let stageTextClass = "text-blue-900";
                  let stageBadgeClass = "bg-blue-100 text-blue-700";
                  
                  if (stage.includes("3") || stage === "INTERVIEW_3") {
                    stageColorClass = "from-emerald-50 to-teal-50 border-emerald-200/80 hover:border-emerald-400";
                    stageTextClass = "text-emerald-900";
                    stageBadgeClass = "bg-emerald-100 text-emerald-700";
                  } else if (stage.includes("2") || stage === "INTERVIEW_2") {
                    stageColorClass = "from-purple-50 to-violet-50 border-purple-200/80 hover:border-purple-400";
                    stageTextClass = "text-purple-900";
                    stageBadgeClass = "bg-purple-100 text-purple-700";
                  }

                  return (
                    <div
                      key={event.id}
                      onClick={() => onSelectEvent(event)}
                      className={`group/item p-1.5 rounded-lg bg-gradient-to-r ${stageColorClass} border hover:shadow-2xs cursor-pointer transition flex flex-col gap-0.5`}
                    >
                      <div className={`flex items-center justify-between gap-1 text-[11px] font-semibold ${stageTextClass} truncate`}>
                        <span className="truncate">{candidateName}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${stageBadgeClass}`}>
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-[10px] text-slate-600">
                        <Clock className="h-2.5 w-2.5 shrink-0" />
                        <span>{eventTime} WIB</span>
                        {event.meetLink && (
                          <Video className="h-2.5 w-2.5 text-emerald-600 shrink-0 ml-auto" />
                        )}
                      </div>

                      {event.application?.job?.title && (
                        <div className="text-[10px] text-slate-500 truncate">
                          {event.application.job.title}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
