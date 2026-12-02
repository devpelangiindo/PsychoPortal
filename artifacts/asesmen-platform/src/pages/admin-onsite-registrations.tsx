import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, ChevronUp, FileText, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";

type Registration = {
  id: number;
  fullName: string;
  clientCategory: "child" | "adult";
  email: string;
  whatsapp: string;
  formData: Record<string, unknown>;
  signatureData: string;
  createdAt: string;
};

const labels: Record<string, string> = {
  fullName: "Nama lengkap klien", preferredName: "Nama panggilan", birthDate: "Tanggal lahir", age: "Usia", gender: "Jenis kelamin",
  address: "Alamat", email: "Email", whatsapp: "Telepon/WhatsApp", occupation: "Pekerjaan saat ini", religion: "Agama",
  assessmentPurpose: "Tujuan pemeriksaan", purposeDetails: "Rincian tujuan pemeriksaan", location: "Lokasi pelaksanaan", firstVisit: "Kunjungan pertama",
  clientCategory: "Kategori usia", fatherName: "Nama ayah", fatherOccupation: "Pekerjaan ayah", fatherWhatsapp: "Telepon/WhatsApp ayah",
  motherName: "Nama ibu", motherOccupation: "Pekerjaan ibu", motherWhatsapp: "Telepon/WhatsApp ibu", guardianName: "Nama wali",
  guardianOccupation: "Pekerjaan wali", guardianWhatsapp: "Telepon/WhatsApp wali", guardianRelationship: "Hubungan dengan klien",
  birthHistory: "Riwayat kelahiran dan kehamilan", birthAgeMonths: "Umur kelahiran (bulan)", birthWeightKg: "Berat lahir (kg)", birthLengthCm: "Panjang lahir (cm)",
  childConcern: "Keluhan awal", childPreviousDiagnosis: "Diagnosis anak sebelumnya", maritalStatus: "Status pernikahan", adultConcern: "Keluhan awal",
  adultPreviousDiagnosis: "Diagnosis ahli sebelumnya", previousPsychologySupport: "Dukungan psikolog sebelumnya", consentName: "Nama penanda tangan",
  consentAddress: "Alamat penanda tangan", consentWhatsapp: "Telepon/WhatsApp penanda tangan", consentAge: "Usia penanda tangan", medicalDeclarations: "Pernyataan medis",
};

function display(value: unknown) {
  if (Array.isArray(value)) return value.join(", ");
  if (value === null || value === undefined || value === "") return "—";
  if (value === "child") return "Anak dan remaja";
  if (value === "adult") return "Dewasa";
  return String(value);
}

export default function AdminOnsiteRegistrations() {
  const [openId, setOpenId] = useState<number | null>(null);
  const { data = [], isLoading, isError } = useQuery<Registration[]>({ queryKey: ["/api/admin/onsite-assessment-registrations"] });

  return <main className="min-h-screen bg-gray-50 px-4 py-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/onsite-assessments" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700"><ArrowLeft size={17}/>Kembali ke Asesmen Onsite</Link>
      <div className="mb-7"><h1 className="flex items-center gap-3 text-3xl font-extrabold text-gray-900"><FileText className="text-emerald-700"/>Pendaftaran Asesmen Onsite</h1><p className="mt-2 text-gray-600">Data pendaftaran dan tanda tangan hanya dapat dilihat oleh admin dan psikolog.</p></div>
      {isLoading ? <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-emerald-700"/></div> : isError ? <Card><CardContent className="p-6 text-sm text-red-700">Gagal memuat pendaftaran. Pastikan Anda masuk dengan akun admin atau psikolog.</CardContent></Card> : data.length === 0 ? <Card><CardContent className="p-8 text-center text-gray-600">Belum ada pendaftaran asesmen onsite.</CardContent></Card> : <div className="space-y-4">{data.map(item => <Card key={item.id} className="overflow-hidden"><button type="button" className="flex w-full items-center justify-between gap-4 p-5 text-left" onClick={() => setOpenId(openId === item.id ? null : item.id)} aria-expanded={openId === item.id}><span><strong className="block text-lg text-gray-900">{item.fullName}</strong><span className="mt-1 block text-sm text-gray-600">{item.formData.assessmentPurpose as string} · {new Date(item.createdAt).toLocaleString("id-ID")}</span></span>{openId === item.id ? <ChevronUp/> : <ChevronDown/>}</button>{openId === item.id && <CardContent className="border-t bg-white p-5"><dl className="grid gap-4 sm:grid-cols-2">{Object.entries(item.formData).map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{labels[key] || key}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-900">{display(value)}</dd></div>)}</dl><div className="mt-6"><h2 className="mb-2 text-sm font-semibold text-gray-700">Tanda tangan</h2><img src={item.signatureData} alt={`Tanda tangan ${item.fullName}`} className="max-h-40 max-w-full rounded border border-gray-300 bg-white"/></div></CardContent>}</Card>)}</div>}
    </div>
  </main>;
}
