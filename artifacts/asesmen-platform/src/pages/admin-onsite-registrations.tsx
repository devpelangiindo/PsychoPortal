import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, ChevronUp, FileText, Loader2, Printer } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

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
  fullName: "Nama lengkap klien", preferredName: "Nama panggilan", birthDate: "Tanggal lahir", age: "Usia klien", gender: "Jenis kelamin",
  address: "Alamat", email: "Email", whatsapp: "Telepon/WhatsApp", occupation: "Pekerjaan saat ini", religion: "Agama",
  assessmentPurpose: "Tujuan pemeriksaan", purposeDetails: "Rincian tujuan pemeriksaan", location: "Lokasi pelaksanaan", firstVisit: "Kunjungan pertama",
  fatherName: "Nama ayah", fatherOccupation: "Pekerjaan ayah", fatherWhatsapp: "Telepon/WhatsApp ayah",
  motherName: "Nama ibu", motherOccupation: "Pekerjaan ibu", motherWhatsapp: "Telepon/WhatsApp ibu", guardianName: "Nama wali",
  guardianOccupation: "Pekerjaan wali", guardianWhatsapp: "Telepon/WhatsApp wali", guardianRelationship: "Hubungan dengan klien",
  birthHistory: "Riwayat kelahiran dan kehamilan", birthAgeMonths: "Umur kelahiran (bulan)", birthWeightKg: "Berat lahir (kg)", birthLengthCm: "Panjang lahir (cm)",
  childConcern: "Keluhan awal", childPreviousDiagnosis: "Diagnosis anak sebelumnya", maritalStatus: "Status pernikahan", adultConcern: "Keluhan awal",
  adultPreviousDiagnosis: "Diagnosis ahli sebelumnya", previousPsychologySupport: "Dukungan psikolog sebelumnya", consentName: "Nama penanda tangan",
  consentAddress: "Alamat penanda tangan", consentWhatsapp: "Telepon/WhatsApp penanda tangan", consentAge: "Usia penanda tangan", medicalDeclarations: "Pernyataan medis",
};

const clientFields = ["fullName", "preferredName", "birthDate", "age", "gender", "address", "email", "whatsapp", "occupation", "religion"];
const appointmentFields = ["assessmentPurpose", "purposeDetails", "location", "firstVisit"];
const childFields = ["fatherName", "fatherOccupation", "fatherWhatsapp", "motherName", "motherOccupation", "motherWhatsapp", "guardianName", "guardianOccupation", "guardianWhatsapp", "guardianRelationship", "birthHistory", "birthAgeMonths", "birthWeightKg", "birthLengthCm", "childConcern", "childPreviousDiagnosis"];
const adultFields = ["maritalStatus", "adultConcern", "adultPreviousDiagnosis", "previousPsychologySupport"];
const consentFields = ["consentName", "consentAddress", "consentWhatsapp", "consentAge", "medicalDeclarations"];

function display(value: unknown) {
  if (Array.isArray(value)) return value.join("; ");
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function FieldList({ fields, values }: { fields: string[]; values: Record<string, unknown> }) {
  return <dl className="grid gap-0 sm:grid-cols-2">{fields.map(key => <div key={key} className="break-inside-avoid border-b border-gray-200 px-3 py-3 even:bg-gray-50"><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{labels[key] || key}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-gray-900">{display(values[key])}</dd></div>)}</dl>;
}

function printDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(value));
}

export default function AdminOnsiteRegistrations({ mode = "onsite" }: { mode?: "onsite" | "therapy" }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const { user } = useAuth();
  const isTherapy = mode === "therapy";
  const dashboardPath = user?.role === "cso" || user?.role === "internal" ? "/cso/dashboard" : user?.role === "psychologist" ? "/psychologist/dashboard" : isTherapy ? "/admin/therapies" : "/admin/dashboard";
  const apiPath = isTherapy ? "/api/admin/psychotherapy-registrations" : "/api/admin/onsite-assessment-registrations";
  const heading = isTherapy ? "Pendaftaran Hipnoterapi" : "Pendaftaran Asesmen Onsite";
  const printHeading = isTherapy ? "Formulir Pendaftaran Psikoterapi" : "Formulir Pendaftaran Layanan Psikologi";
  const { data = [], isLoading, isError } = useQuery<Registration[]>({ queryKey: [apiPath] });

  return <main className="min-h-screen bg-gray-50 px-4 py-8 print:bg-white print:p-0">
    <style>{`@media print { @page { size: A4; margin: 15mm; } body * { visibility: hidden !important; } #onsite-registration-print, #onsite-registration-print * { visibility: visible !important; } #onsite-registration-print { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; box-shadow: none !important; overflow: visible !important; background: white !important; color: black !important; } .onsite-no-print { display: none !important; } }`}</style>
    <div className="mx-auto max-w-5xl">
      <div className="onsite-no-print"><Link href={dashboardPath} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700"><ArrowLeft size={17}/>Kembali ke Dashboard</Link></div>
      <div className="onsite-no-print mb-7"><h1 className="flex items-center gap-3 text-3xl font-extrabold text-gray-900"><FileText className="text-emerald-700"/>{heading}</h1><p className="mt-2 text-gray-600">Data pendaftaran dan tanda tangan hanya dapat dilihat oleh admin{isTherapy ? " super" : " super, psikolog,"} dan CSO.</p></div>
      {isLoading ? <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-emerald-700"/></div> : isError ? <Card className="onsite-no-print"><CardContent className="p-6 text-sm text-red-700">Gagal memuat pendaftaran. Pastikan Anda masuk dengan akun admin super atau CSO.</CardContent></Card> : data.length === 0 ? <Card className="onsite-no-print"><CardContent className="p-8 text-center text-gray-600">Belum ada pendaftaran {isTherapy ? "hipnoterapi" : "asesmen onsite"}.</CardContent></Card> : <div className="space-y-4 print:block">{data.map(item => <Card key={item.id} className="overflow-hidden print:overflow-visible print:border-0 print:shadow-none"> <button type="button" className="onsite-no-print flex w-full items-center justify-between gap-4 p-5 text-left" onClick={() => setOpenId(openId === item.id ? null : item.id)} aria-expanded={openId === item.id}><span><strong className="block text-lg text-gray-900">{item.fullName}</strong><span className="mt-1 block text-sm text-gray-600">{String(item.formData.assessmentPurpose || "")}{item.formData.assessmentPurpose ? " · " : ""}{printDate(item.createdAt)}</span></span>{openId === item.id ? <ChevronUp/> : <ChevronDown/>}</button>{openId === item.id && <CardContent id="onsite-registration-print" className="space-y-6 border-t bg-white p-5 sm:p-8 print:border-0 print:p-0">
        <header className="border-b-2 border-gray-800 pb-4 text-center"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">Rumah Psikologi Pelangi Indonesia</p><h1 className="mt-2 text-2xl font-bold text-gray-950">{printHeading}</h1><p className="mt-2 text-sm text-gray-600">{isTherapy ? "Psikoterapi · Hipnoterapi" : `Asesmen Onsite · ${item.clientCategory === "child" ? "Klien anak dan remaja" : "Klien dewasa"}`}</p><p className="mt-1 text-xs text-gray-500">Dikirim {printDate(item.createdAt)} · No. pendaftaran {item.id}</p></header>
        <section className="break-inside-avoid"><h2 className="mb-2 border-b border-gray-300 pb-2 text-base font-bold text-gray-900">Data Klien</h2><FieldList fields={clientFields} values={item.formData}/></section>
        <section className="break-inside-avoid"><h2 className="mb-2 border-b border-gray-300 pb-2 text-base font-bold text-gray-900">Rencana Pemeriksaan</h2><FieldList fields={appointmentFields} values={item.formData}/></section>
        <section className="break-inside-avoid"><h2 className="mb-2 border-b border-gray-300 pb-2 text-base font-bold text-gray-900">{item.clientCategory === "child" ? "Data Anak dan Orang Tua/Wali" : "Anamnesa Klien Remaja dan Dewasa"}</h2><FieldList fields={item.clientCategory === "child" ? childFields : adultFields} values={item.formData}/></section>
        <section className="break-inside-avoid"><h2 className="mb-2 border-b border-gray-300 pb-2 text-base font-bold text-gray-900">Informed Consent Psikologi</h2><p className="mb-3 text-sm leading-6 text-gray-700">Saya dalam hal ini bertindak sebagai diri sendiri/orang tua/wali/keluarga klien telah mendapatkan penjelasan dan informasi mengenai tindakan psikologi, dan saya secara sukarela bersedia mendapatkan layanan/terapi psikologi klinis. Saya memahami penjelasan yang diberikan dan bersedia mematuhi hal-hal yang disampaikan.</p><FieldList fields={consentFields} values={item.formData}/><div className="mt-5"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Tanda tangan klien/orang tua/wali</p><img src={item.signatureData} alt={`Tanda tangan ${item.fullName}`} className="mt-2 max-h-32 max-w-xs object-contain object-left"/></div></section>
        <div className="onsite-no-print flex justify-end"><Button onClick={() => window.print()} className="bg-emerald-700 hover:bg-emerald-800"><Printer className="mr-2 h-4 w-4"/>Cetak / Simpan sebagai PDF</Button></div>
      </CardContent>}</Card>)}</div>}
    </div>
  </main>;
}

export function TherapyRegistrations() {
  return <AdminOnsiteRegistrations mode="therapy" />;
}
