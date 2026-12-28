"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/admin/sidebar/AdminSidebar";
import CalendarHeader from "./CalendarHeader";
import CalendarGridView from "./CalendarGridView";
import CalendarWeekView from "./CalendarWeekView";
import CalendarAgendaView from "./CalendarAgendaView";
import InterviewDetailModal from "./InterviewDetailModal";
import InterviewScheduleModal from "./InterviewScheduleModal";
import SuccessToast from "@/components/shared/SuccessToast";
import { CalendarGridSkeleton } from "@/components/shared/Skeleton";
import { InterviewEvent, JobInfo, CalendarViewMode } from "./types";
import { API_URL } from "@/lib/api";
import { getAuthToken, clearAuthToken, getAdminRole } from "@/lib/auth";
import { fetchWithCache, getCachedData, invalidateCache } from "@/lib/dataCache";

export default function CalendarPageContent() {
  const router = useRouter();
  const jobsUrl = `${API_URL}/jobs`;
  const interviewsUrl = `${API_URL}/interviews`;

  const [events, setEvents] = useState<InterviewEvent[]>(() => {
    const cached = getCachedData<{ data?: InterviewEvent[] }>(interviewsUrl, getAuthToken());
    return cached?.data || [];
  });
  const [jobs, setJobs] = useState<JobInfo[]>(() => {
    const cached = getCachedData<{ data?: JobInfo[] }>(jobsUrl, getAuthToken());
    return cached?.data || [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    const token = getAuthToken();
    return !getCachedData(interviewsUrl, token);
  });

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedJobId, setSelectedJobId] = useState<string>("ALL");
  const [selectedEvent, setSelectedEvent] = useState<InterviewEvent | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [scheduleModalDate, setScheduleModalDate] = useState<Date | null>(null);
  const [editingEvent, setEditingEvent] = useState<InterviewEvent | null>(null);
  const [toastMsg, setToastMsg] = useState<string>("");

  const handleLogout = () => {
    clearAuthToken();
    router.push("/admin/login");
  };

  const fetchData = useCallback(async (forceRefresh = false) => {
    try {
      const token = getAuthToken();

      if (!token) {
        router.push("/admin/login");
        return;
      }

      if (!getCachedData(interviewsUrl, token)) {
        setLoading(true);
      }

      const [jobsData, interviewsData] = await Promise.all([
        fetchWithCache<{ success?: boolean; data?: JobInfo[] }>(jobsUrl, {
          token,
          force: forceRefresh,
        }).catch(() => null),
        fetchWithCache<{ success?: boolean; data?: InterviewEvent[] }>(interviewsUrl, {
          token,
          force: forceRefresh,
        }),
      ]);

      if (jobsData?.success) {
        setJobs(jobsData.data || []);
      }

      if (interviewsData?.success) {
        setEvents(interviewsData.data || []);
      }
    } catch (error: unknown) {
      const status = (error as { status?: number })?.status;
      if (status === 401) {
        clearAuthToken();
        router.push("/admin/login");
        return;
      }
      console.error("Gagal memuat data kalender:", error);
    } finally {
      setLoading(false);
    }
  }, [router, jobsUrl, interviewsUrl]);

  useEffect(() => {
    const role = getAdminRole();
    if (role === "SUPER_ADMIN") {
      router.replace("/superadmin/calendar");
      return;
    }
    const token = getAuthToken();
    fetchData(Boolean(getCachedData(interviewsUrl, token)));
  }, [fetchData, router, interviewsUrl]);

  const handlePrevMonth = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      if (viewMode === "month") newDate.setMonth(prev.getMonth() - 1);
      else if (viewMode === "week") newDate.setDate(prev.getDate() - 7);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      if (viewMode === "month") newDate.setMonth(prev.getMonth() + 1);
      else if (viewMode === "week") newDate.setDate(prev.getDate() + 7);
      return newDate;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const filteredEvents = events.filter((event) => {
    if (selectedJobId !== "ALL" && event.application?.job?.id !== selectedJobId) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const candidateName = (
        event.application?.cv?.name || ""
      ).toLowerCase();
      const jobTitle = (event.application?.job?.title || "").toLowerCase();
      const candidateEmail = (
        event.application?.cv?.email || ""
      ).toLowerCase();

      return (
        candidateName.includes(q) ||
        jobTitle.includes(q) ||
        candidateEmail.includes(q)
      );
    }

    return true;
  });

  const handleSelectEvent = (event: InterviewEvent) => {
    setSelectedEvent(event);
    setShowDetailModal(true);
  };

  const handleSelectDateCell = (date: Date) => {
    setEditingEvent(null);
    setScheduleModalDate(date);
    setShowScheduleModal(true);
  };

  const handleOpenNewSchedule = () => {
    setEditingEvent(null);
    setScheduleModalDate(new Date());
    setShowScheduleModal(true);
  };

  const handleEditFromDetail = (event: InterviewEvent) => {
    setShowDetailModal(false);
    setEditingEvent(event);
    setScheduleModalDate(new Date(event.interviewDate));
    setShowScheduleModal(true);
  };

  const handleDeleteInterview = async (eventId: string) => {
    const token = getAuthToken();
    const res = await fetch(`${API_URL}/interviews/${eventId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || "Gagal menghapus interview");
    }
    invalidateCache("/interviews");
    invalidateCache("/dashboard");
    await fetchData(true);
    setToastMsg("Jadwal interview berhasil dihapus.");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row font-sans">
      <AdminSidebar onLogout={handleLogout} />

      <main className="flex-1 min-w-0 w-full overflow-y-auto">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <CalendarHeader
            currentDate={currentDate}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onToday={handleToday}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedJobId={selectedJobId}
            onJobFilterChange={setSelectedJobId}
            jobs={jobs}
            totalEventsCount={filteredEvents.length}
            onOpenNewSchedule={handleOpenNewSchedule}
          />

          {loading ? (
            <CalendarGridSkeleton />
          ) : (
            <>
              {viewMode === "month" && (
                <CalendarGridView
                  currentDate={currentDate}
                  events={filteredEvents}
                  onSelectEvent={handleSelectEvent}
                  onSelectDate={handleSelectDateCell}
                />
              )}

              {viewMode === "week" && (
                <CalendarWeekView
                  currentDate={currentDate}
                  events={filteredEvents}
                  onSelectEvent={handleSelectEvent}
                  onSelectDate={handleSelectDateCell}
                />
              )}

              {viewMode === "agenda" && (
                <CalendarAgendaView
                  events={filteredEvents}
                  onSelectEvent={handleSelectEvent}
                />
              )}
            </>
          )}
        </div>
      </main>

      <InterviewDetailModal
        show={showDetailModal}
        event={selectedEvent}
        onClose={() => setShowDetailModal(false)}
        onEdit={handleEditFromDetail}
        onDelete={handleDeleteInterview}
      />

      <InterviewScheduleModal
        show={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        onSuccess={() => {
          invalidateCache("/interviews");
          invalidateCache("/dashboard");
          fetchData(true);
          setToastMsg(editingEvent ? "Jadwal interview berhasil diperbarui." : "Jadwal interview baru berhasil dibuat.");
        }}
        initialDate={scheduleModalDate}
        editingEvent={editingEvent}
        jobs={jobs}
      />

      <SuccessToast
        show={Boolean(toastMsg)}
        onClose={() => setToastMsg("")}
        title="Berhasil"
        message={toastMsg}
      />
    </div>
  );
}
