export function getCvUrl(fileUrl?: string | null): string {
  if (!fileUrl) return "";

  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    return fileUrl;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const origin = apiUrl.replace(/\/api\/?$/, "");

  const cleanPath = fileUrl.startsWith("/") ? fileUrl : `/${fileUrl}`;
  return `${origin}${cleanPath}`;
}

export function getCvDownloadUrl(fileUrl?: string | null): string {
  if (!fileUrl) return "";
  const filename = fileUrl.split("/").pop();
  if (!filename) return getCvUrl(fileUrl);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const origin = apiUrl.replace(/\/api\/?$/, "");
  return `${origin}/uploads/download/${filename}`;
}

export async function downloadCvFile(fileUrl?: string | null, candidateName?: string): Promise<void> {
  const url = getCvUrl(fileUrl);
  if (!url) return;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Gagal mengambil file PDF");
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `CV-${(candidateName || "Kandidat").replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  } catch {
    const directDownloadUrl = getCvDownloadUrl(fileUrl);
    window.open(directDownloadUrl || url, "_blank");
  }
}