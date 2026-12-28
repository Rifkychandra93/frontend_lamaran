import SuperAdminAuditContent from "@/components/superadmin/audit/SuperAdminAuditContent";

export const metadata = {
  title: "Audit Log & Aktivitas Sistem | Super Admin Web Lamaran Kerja",
  description: "Daftar lengkap audit log dan rekam aktivitas sistem dengan pagination",
};

export default function SuperAdminAuditPage() {
  return <SuperAdminAuditContent />;
}
