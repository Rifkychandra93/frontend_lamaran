export type FormFieldType =
  | "text"
  | "email"
  | "textarea"
  | "radio"
  | "checkbox"
  | "file";

export interface FormFieldDef {
  key: string;
  label: string;
  type: FormFieldType;
  required?: boolean;
  options?: string[];
  allowOther?: boolean;
  fileKey?: "ijazahSma" | "ijazahUniv";
  placeholder?: string;
}

export interface FormSectionDef {
  id: number;
  title: string;
  description?: string;
  fields: FormFieldDef[];
}

export const FORM_INTRO = {
  title: "Form Data Pelamar",
  description:
    "Data pribadi Anda akan dijaga kerahasiaannya dan hanya digunakan untuk keperluan proses rekrutmen di PT 4net Prima Solusi. PT 4net Prima Solusi berkomitmen untuk menjaga keamanan data dan tidak mengungkapkan atau menggunakan data tersebut di luar kepentingan rekrutmen tanpa izin dari Anda. Bila Anda dinyatakan lolos maupun tidak lolos seleksi.",
};

export const CANDIDATE_FORM_SECTIONS: FormSectionDef[] = [
  {
    id: 1,
    title: "Data Pribadi",
    fields: [
      { key: "nama", label: "Nama", type: "text", required: true },
      { key: "noKtp", label: "No KTP", type: "text", required: false },
      { key: "tempatLahir", label: "Tempat Lahir", type: "text", required: true },
      {
        key: "tanggalLahir",
        label: "Tanggal Lahir",
        type: "text",
        required: true,
        placeholder: "Contoh: 15 Agustus 1999",
      },
      {
        key: "jenisKelamin",
        label: "Jenis Kelamin",
        type: "radio",
        required: true,
        options: ["Laki-Laki", "Perempuan"],
      },
      {
        key: "statusPernikahan",
        label: "Status Pernikahan",
        type: "radio",
        required: true,
        options: ["Sudah", "Belum"],
      },
      { key: "jumlahAnak", label: "Jumlah Anak", type: "text", required: true },
      {
        key: "alamatTinggal",
        label: "Alamat Tinggal Saat Ini",
        type: "text",
        required: true,
      },
      { key: "agama", label: "Agama", type: "text", required: true },
      { key: "noHandphone", label: "No Handphone", type: "text", required: true },
      {
        key: "bersediaClient",
        label: "Bersedia ditempatkan di Client",
        type: "radio",
        required: true,
        options: ["Iya", "Tidak"],
      },
      { key: "email", label: "Email", type: "email", required: true },
      { key: "noRekening", label: "No Rekening", type: "text", required: false },
      { key: "namaBank", label: "Nama Bank", type: "text", required: false },
      {
        key: "memilikiLaptop",
        label: "Memiliki Laptop Pribadi",
        type: "radio",
        required: true,
        options: ["Iya", "Tidak"],
      },
      { key: "posisiPekerjaan", label: "Posisi Pekerjaan", type: "text", required: true },
      { key: "gajiDiinginkan", label: "Gaji yang di Inginkan", type: "text", required: true },
      {
        key: "statusKepegawaian",
        label: "Status Kepegawaian",
        type: "radio",
        required: true,
        options: ["Based On Project", "Employee"],
      },
    ],
  },
  {
    id: 2,
    title: "Riwayat Pendidikan",
    fields: [
      {
        key: "tingkatPendidikan",
        label: "Tingkat Pendidikan",
        type: "checkbox",
        required: true,
        options: ["SMA/SMK", "Universitas"],
      },
      {
        key: "namaSekolahSma",
        label: "Nama Sekolah SMA/SMK",
        type: "text",
        required: true,
      },
      {
        key: "tahunSma",
        label: "Tahun Masuk & Keluar SMK/SMA",
        type: "text",
        required: false,
      },
      {
        key: "ijazahSma",
        label: "Ijazah SMK/SMA",
        type: "file",
        required: false,
        fileKey: "ijazahSma",
      },
      {
        key: "namaUniversitas",
        label: "Nama Universitas",
        type: "text",
        required: true,
      },
      {
        key: "tahunUniversitas",
        label: "Tahun Masuk & Keluar Universitas",
        type: "text",
        required: false,
      },
      {
        key: "ijazahUniv",
        label: "Ijazah Universitas",
        type: "file",
        required: false,
        fileKey: "ijazahUniv",
      },
      {
        key: "jurusan",
        label: "Jurusan SMK/Universitas",
        type: "text",
        required: true,
      },
    ],
  },
  {
    id: 3,
    title: "Pengalaman Bekerja",
    fields: [
      {
        key: "pengalaman1Perusahaan",
        label: "Nama Perusahaan",
        type: "text",
        required: true,
      },
      { key: "pengalaman1Jabatan", label: "Jabatan", type: "text", required: true },
      { key: "pengalaman1TahunMasuk", label: "Tahun Masuk", type: "text", required: true },
      { key: "pengalaman1TahunKeluar", label: "Tahun Keluar", type: "text", required: true },
      {
        key: "pengalaman1AlasanBerhenti",
        label: "Alasan Berhenti",
        type: "textarea",
        required: true,
      },
      {
        key: "pengalaman1GajiTerakhir",
        label: "Gaji Terakhir",
        type: "text",
        required: true,
      },
    ],
  },
  {
    id: 4,
    title: "Pengalaman Bekerja 2",
    fields: [
      {
        key: "pengalaman2Perusahaan",
        label: "Nama Perusahaan",
        type: "text",
        required: true,
      },
      { key: "pengalaman2Jabatan", label: "Jabatan", type: "text", required: true },
      { key: "pengalaman2TahunMasuk", label: "Tahun Masuk", type: "text", required: true },
      { key: "pengalaman2TahunKeluar", label: "Tahun Keluar", type: "text", required: true },
      {
        key: "pengalaman2AlasanBerhenti",
        label: "Alasan Berhenti",
        type: "textarea",
        required: true,
      },
      {
        key: "pengalaman2GajiTerakhir",
        label: "Gaji Terakhir",
        type: "text",
        required: true,
      },
    ],
  },
  {
    id: 5,
    title: "Pengalaman Bekerja 3",
    fields: [
      {
        key: "pengalaman3Perusahaan",
        label: "Nama Perusahaan",
        type: "text",
        required: true,
      },
      { key: "pengalaman3Jabatan", label: "Jabatan", type: "text", required: true },
      { key: "pengalaman3TahunMasuk", label: "Tahun Masuk", type: "text", required: true },
      { key: "pengalaman3TahunKeluar", label: "Tahun Keluar", type: "text", required: true },
      {
        key: "pengalaman3AlasanBerhenti",
        label: "Alasan Berhenti",
        type: "textarea",
        required: true,
      },
      {
        key: "pengalaman3GajiTerakhir",
        label: "Gaji Terakhir",
        type: "text",
        required: true,
      },
    ],
  },
  {
    id: 6,
    title: "Informasi Keluarga",
    fields: [
      { key: "namaAyah", label: "Nama Ayah", type: "text", required: false },
      { key: "tempatLahirAyah", label: "Tempat Lahir Ayah", type: "text", required: false },
      { key: "tanggalLahirAyah", label: "Tanggal Lahir Ayah", type: "text", required: false },
      { key: "usiaAyah", label: "Usia Ayah", type: "text", required: true },
      { key: "pekerjaanAyah", label: "Pekerjaan Ayah", type: "text", required: true },
      { key: "namaIbu", label: "Nama Ibu", type: "text", required: true },
      { key: "tempatLahirIbu", label: "Tempat Lahir Ibu", type: "text", required: true },
      { key: "tanggalLahirIbu", label: "Tanggal Lahir Ibu", type: "text", required: true },
      { key: "usiaIbu", label: "Usia Ibu", type: "text", required: true },
      { key: "pekerjaanIbu", label: "Pekerjaan Ibu", type: "text", required: true },
      {
        key: "banyakSaudara",
        label: "Banyak Saudara",
        type: "radio",
        required: true,
        options: ["1", "2", "3", "Lainnya"],
        allowOther: true,
      },
    ],
  },
  {
    id: 7,
    title: "Pengalaman Organisasi",
    fields: [
      { key: "namaOrganisasi", label: "Nama Organisasi", type: "text", required: true },
      { key: "jabatanOrganisasi", label: "Jabatan", type: "text", required: false },
      {
        key: "tanggalOrganisasi",
        label: "Tanggal Masuk & Keluar",
        type: "text",
        required: false,
      },
    ],
  },
  {
    id: 8,
    title: "Informasi Lain",
    description: "Sebutkan orang yang bisa dihubungi jika terjadi sesuatu",
    fields: [
      { key: "kontakDaruratNama", label: "Nama", type: "text", required: true },
      { key: "kontakDaruratHp", label: "No Handphone", type: "text", required: true },
      { key: "kontakDaruratHubungan", label: "Hubungan", type: "text", required: true },
    ],
  },
  {
    id: 9,
    title: "Reference Check",
    fields: [
      { key: "ref1Perusahaan", label: "Nama Perusahaan", type: "text", required: true },
      { key: "ref1Atasan", label: "Nama Atasan Langsung/HR", type: "text", required: true },
      { key: "ref1Jabatan", label: "Jabatan", type: "text", required: true },
      { key: "ref1Email", label: "Email", type: "email", required: true },
      { key: "ref1Hp", label: "No Hp", type: "text", required: true },
    ],
  },
  {
    id: 10,
    title: "Reference Check 2",
    fields: [
      { key: "ref2Perusahaan", label: "Nama Perusahaan", type: "text", required: true },
      { key: "ref2Atasan", label: "Nama Atasan Langsung/HR", type: "text", required: true },
      { key: "ref2Jabatan", label: "Jabatan", type: "text", required: true },
      { key: "ref2Email", label: "Email", type: "email", required: true },
      { key: "ref2Hp", label: "No Hp", type: "text", required: true },
    ],
  },
];
