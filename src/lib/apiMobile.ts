const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api")
  .trim()
  .replace(/\/$/, "");

export const API_URL = API_BASE;

export function getPublicJobUrl(slug: string): string {
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_SITE_URL || "https://frontend-lamaran.vercel.app").replace(/\/$/, "");
  return `${origin}/jobs/${slug}`;
}

export function getCvFileUrl(fileUrl?: string | null): string | null {
  if (!fileUrl) return null;
  const base = API_URL.replace(/\/api$/, "");
  if (fileUrl.startsWith("http")) return fileUrl;
  return `${base}${fileUrl.startsWith("/") ? "" : "/"}${fileUrl}`;
}

export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export interface AuthAdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

export interface DashboardStats {
  totalActiveJobs: number;
  totalApplicants: number;
  totalInterviewStage: number;
  totalAccepted: number;
}

export interface WeeklyDataPoint {
  date: string;
  label: string;
  count: number;
}

export interface TopJob {
  id: string;
  title: string;
  slug: string;
  isActive: boolean;
  applicantCount: number;
}

export interface AuditLogItem {
  id: string;
  adminName: string;
  adminEmail: string;
  adminRole: AdminRole;
  action: string;
  targetType: string;
  targetName?: string | null;
  details: string;
  createdAt: string;
}

export interface AdminDashboardResponse {
  stats: DashboardStats;
  weeklyApplicants: WeeklyDataPoint[];
  topJobs: TopJob[];
}

export interface SuperAdminDashboardResponse extends AdminDashboardResponse {
  auditLogs: AuditLogItem[];
}

export interface JobItem {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  requirements?: string | null;
  isActive: boolean;
  createdAt: string;
  adminId: string;
  _count?: { Application: number };
}

export interface ApplicationCV {
  id: string;
  fileName: string;
  fileUrl: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  summary?: string | null;
  skills?: string[];
  experience?: string[];
  education?: string[];
  matchScore?: number | null;
  matchAnalysis?: string | null;
  matchingSkills?: string[];
  missingSkills?: string[];
  lastRelevantJob?: string | null;
  relevantExperienceYears?: number | null;
  educationLevel?: string | null;
  educationStatus?: string | null;
  educationInstitution?: string | null;
}

export interface ApplicationInterview {
  id: string;
  stage: string;
  interviewDate: string;
  meetLink?: string | null;
  emailSent: boolean;
  status: string;
  declineReason?: string | null;
  rescheduleStartDate?: string | null;
  rescheduleEndDate?: string | null;
  reschedulePreferredTime?: string | null;
  rescheduleNote?: string | null;
}

export interface ApplicationInterviewResult {
  id: string;
  englishSkill?: number | null;
  speakingSkill?: number | null;
  technicalSkill?: number | null;
  notes?: string | null;
  stage?: string | null;
}

export interface ApplicationCandidateForm {
  id: string;
  applicationId: string;
  status: string;
  willContinue?: boolean | null;
  declineReason?: string | null;
  emailSent: boolean;
  sentAt: string;
  respondedAt?: string | null;
  submittedAt?: string | null;
  formData?: Record<string, unknown> | null;
  ijazahSmaFileName?: string | null;
  ijazahUnivFileName?: string | null;
}

export interface ApplicationItem {
  id: string;
  jobId: string;
  status: string;
  appliedAt: string;
  updatedAt: string;
  cv: ApplicationCV | null;
  interview: ApplicationInterview | null;
  interviewResult: ApplicationInterviewResult | null;
  candidateForm: ApplicationCandidateForm | null;
}

export interface InterviewListItem {
  id: string;
  interviewDate: string;
  meetLink?: string | null;
  emailSent: boolean;
  stage: string;
  status: string;
  createdAt: string;
  applicationId: string;
  application: {
    id: string;
    status: string;
    appliedAt: string;
    job: {
      id: string;
      title: string;
      slug: string;
    };
    cv: ApplicationCV | null;
  };
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isVerified: boolean;
  createdAt: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      (json as { message?: string; error?: string }).message ||
        (json as { error?: string }).error ||
        `Request gagal (${res.status})`,
      res.status
    );
  }
  return json as T;
}

export const apiMobile = {
  login: (email: string, password: string) =>
    request<{ success: boolean; message: string; token: string; admin: AuthAdminUser }>(
      "/auth/login",
      { method: "POST", body: { email, password } }
    ),

  getAdminDashboard: (token: string) =>
    request<{ success: boolean; data: AdminDashboardResponse }>("/dashboard/admin", { token }),

  getSuperAdminDashboard: (token: string) =>
    request<{ success: boolean; data: SuperAdminDashboardResponse }>("/dashboard/super-admin", {
      token,
    }),

  getJobs: (token: string) =>
    request<{ success: boolean; data: JobItem[] }>("/jobs", { token }),

  createJob: (
    token: string,
    payload: { title: string; description?: string; requirements?: string }
  ) =>
    request<{ success: boolean; data: JobItem }>("/jobs", {
      method: "POST",
      token,
      body: payload,
    }),

  updateJob: (
    token: string,
    id: string,
    payload: { isActive?: boolean; title?: string; description?: string; requirements?: string }
  ) =>
    request<{ success: boolean; data: JobItem }>(`/jobs/${id}`, {
      method: "PATCH",
      token,
      body: payload,
    }),

  deleteJob: (token: string, id: string) =>
    request<{ success: boolean; message: string }>(`/jobs/${id}`, {
      method: "DELETE",
      token,
    }),

  getApplicationsByJob: (token: string, jobId: string) =>
    request<{ success: boolean; data: ApplicationItem[] }>(`/applications/${jobId}`, { token }),

  updateApplicationStatus: (token: string, applicationId: string, status: string) =>
    request<{ success: boolean; data: ApplicationItem }>(`/applications/${applicationId}/status`, {
      method: "PATCH",
      token,
      body: { status },
    }),

  getInterviews: (token: string) =>
    request<{ success: boolean; data: InterviewListItem[] }>("/interviews", { token }),

  scheduleInterview: (
    token: string,
    applicationId: string,
    payload: {
      interviewDate: string;
      meetLink?: string;
      stage?: string;
      additionalEmails?: string[];
    }
  ) =>
    request<{ success: boolean; data: unknown }>(`/interviews/${applicationId}`, {
      method: "POST",
      token,
      body: payload,
    }),

  updateInterview: (
    token: string,
    id: string,
    payload: { interviewDate?: string; meetLink?: string; resendEmail?: boolean; stage?: string }
  ) =>
    request<{ success: boolean; data: unknown }>(`/interviews/${id}`, {
      method: "PUT",
      token,
      body: payload,
    }),

  deleteInterview: (token: string, id: string) =>
    request<{ success: boolean; message: string }>(`/interviews/${id}`, {
      method: "DELETE",
      token,
    }),

  saveInterviewResult: (
    token: string,
    applicationId: string,
    payload: {
      englishSkill?: number;
      speakingSkill?: number;
      technicalSkill?: number;
      notes?: string;
      stage?: string;
    }
  ) =>
    request<{ success: boolean; data: ApplicationInterviewResult }>(
      `/interviews/${applicationId}/result`,
      { method: "POST", token, body: payload }
    ),

  sendCandidateForm: (token: string, applicationId: string) =>
    request<{ success: boolean; message: string; emailSent: boolean }>(
      `/candidate-forms/${applicationId}/send`,
      { method: "POST", token }
    ),

  getCandidateFormResponse: (token: string, applicationId: string) =>
    request<{ success: boolean; data: ApplicationCandidateForm | null }>(
      `/candidate-forms/${applicationId}/response`,
      { token }
    ),

  getAdmins: (token: string) =>
    request<{ success: boolean; data: AdminUserItem[] }>("/auth/admins", { token }),

  inviteAdmin: (token: string, payload: { name: string; email: string; role: AdminRole }) =>
    request<{ success: boolean; message: string; data: AdminUserItem }>("/auth/invite", {
      method: "POST",
      token,
      body: payload,
    }),

  deleteAdmin: (token: string, id: string) =>
    request<{ success: boolean; message: string }>(`/auth/admins/${id}`, {
      method: "DELETE",
      token,
    }),
};
