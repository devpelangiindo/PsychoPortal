import { useMemo, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, CheckCircle2, Eraser, Loader2, PenLine } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const assessmentOptions = [
  "Asesmen Tumbuh Kembang (Biaya ± Rp. 450.000,- / Durasi ± 2.5 jam)",
  "Asesmen Kesiapan Masuk SD untuk usia minimal 6 tahun ke atas (Biaya ± Rp. 450.000,- / Durasi ± 2.5 jam)",
  "Asesmen Lengkap SD (Biaya ± Rp. 500.000,- / Durasi ± 3-4 jam)",
  "Asesmen Lengkap SMP (Biaya ± Rp. 500.000,- / Durasi ± 3-4 jam)",
  "Asesmen Lengkap SMA (Biaya ± Rp. 600.000,- / Durasi ± 3-4 jam)",
  "Asesmen Kerja (Biaya ± Rp. 800.000,- s/d Rp. 1.500.000,- sesuai tingkat jabatan / Durasi ± 3-5 jam)",
  "Surat Keterangan Sehat Mental Psikologi (Biaya ± Rp. 150.000,- / Durasi ± 1 jam)",
];
const psychotherapyPurpose = "Hipnoterapi (Biaya ± Rp. 500.000,- / Durasi ± 2-3 jam)";

const religions = ["Budha", "Hindu", "Islam", "Katolik", "Khonghucu", "Kristen", "Aliran Kepercayaan"];
const medicalDeclarations = [
  "Saya/yang saya wakili tidak memiliki penyakit medis yang gawat",
  "Saya/yang saya wakili telah mendapatkan rujukan dari dokter bahwa saya dapat menerima tindakan/terapi psikologi klinis",
];

type RegistrationForm = {
  fullName: string;
  preferredName: string;
  birthDate: string;
  gender: string;
  address: string;
  email: string;
  whatsapp: string;
  occupation: string;
  religion: string;
  assessmentPurpose: string;
  purposeDetails: string;
  location: string;
  firstVisit: string;
  clientCategory: "child" | "adult" | "";
  fatherName: string;
  fatherOccupation: string;
  fatherWhatsapp: string;
  motherName: string;
  motherOccupation: string;
  motherWhatsapp: string;
  guardianName: string;
  guardianOccupation: string;
  guardianWhatsapp: string;
  guardianRelationship: string;
  birthHistory: string;
  birthAgeMonths: string;
  birthWeightKg: string;
  birthLengthCm: string;
  childConcern: string;
  childPreviousDiagnosis: string;
  maritalStatus: string;
  adultConcern: string;
  adultPreviousDiagnosis: string;
  previousPsychologySupport: string;
  consentName: string;
  consentAddress: string;
  consentWhatsapp: string;
  consentAge: string;
  medicalDeclarations: string[];
};

const initialForm: RegistrationForm = {
  fullName: "", preferredName: "", birthDate: "", gender: "", address: "", email: "", whatsapp: "", occupation: "", religion: "",
  assessmentPurpose: "", purposeDetails: "", location: "", firstVisit: "", clientCategory: "", fatherName: "", fatherOccupation: "",
  fatherWhatsapp: "", motherName: "", motherOccupation: "", motherWhatsapp: "", guardianName: "", guardianOccupation: "",
  guardianWhatsapp: "", guardianRelationship: "", birthHistory: "", birthAgeMonths: "", birthWeightKg: "", birthLengthCm: "",
  childConcern: "", childPreviousDiagnosis: "", maritalStatus: "", adultConcern: "", adultPreviousDiagnosis: "",
  previousPsychologySupport: "", consentName: "", consentAddress: "", consentWhatsapp: "", consentAge: "", medicalDeclarations: [],
};

function getAge(value: string) {
  if (!value) return "";
  const birth = new Date(`${value}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age -= 1;
  return age >= 0 && age <= 120 ? String(age) : "";
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return <div className="space-y-2"><Label className="text-sm font-semibold text-neutral-800">{label}{required && <span className="ml-1 text-red-600" aria-label="wajib diisi">*</span>}</Label>{children}</div>;
}

function SignaturePad({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
  };
  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const p = point(event);
    if (!canvas || !context || !p) return;
    canvas.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    context.beginPath();
    context.moveTo(p.x, p.y);
    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#163b32";
    context.lineTo(p.x + 0.1, p.y + 0.1);
    context.stroke();
  };
  const draw = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const context = canvasRef.current?.getContext("2d");
    const p = point(event);
    if (!context || !p) return;
    context.lineTo(p.x, p.y);
    context.stroke();
  };
  const finish = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) onChange(canvas.toDataURL("image/png"));
  };
  const clear = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  };

  return <div className="space-y-2">
    <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white">
      <canvas ref={canvasRef} width={640} height={180} aria-label="Kanvas tanda tangan digital" className="h-44 w-full touch-none cursor-crosshair sm:h-52"
        onPointerDown={start} onPointerMove={draw} onPointerUp={finish} onPointerCancel={finish} onPointerLeave={finish} />
    </div>
    <div className="flex items-center justify-between gap-3 text-xs text-neutral-500"><span>{value ? "Tanda tangan sudah direkam." : "Tanda tangan di dalam kotak menggunakan jari atau mouse."}</span><Button type="button" size="sm" variant="outline" onClick={clear}><Eraser className="mr-2 h-4 w-4"/>Hapus tanda tangan</Button></div>
  </div>;
}

function RegistrationForm({ mode }: { mode: "assessment" | "therapy" }) {
  const isTherapy = mode === "therapy";
  const purposeOptions = isTherapy ? [psychotherapyPurpose] : assessmentOptions;
  const pageTitle = isTherapy ? "Formulir Pendaftaran Psikoterapi" : "Formulir Pendaftaran Layanan Psikologi";
  const endpoint = isTherapy ? "/api/psychotherapy-registrations" : "/api/onsite-assessment-registrations";
  const { toast } = useToast();
  const [form, setForm] = useState<RegistrationForm>(initialForm);
  const [signature, setSignature] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const age = useMemo(() => getAge(form.birthDate), [form.birthDate]);
  const update = <K extends keyof RegistrationForm>(key: K, value: RegistrationForm[K]) => setForm(current => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!signature) {
      toast({ title: "Tanda tangan wajib diisi", description: "Bubuhkan tanda tangan pada kanvas informed consent.", variant: "destructive" });
      return;
    }
    if (!age) {
      toast({ title: "Tanggal lahir tidak valid", description: "Periksa kembali tanggal lahir yang Anda masukkan.", variant: "destructive" });
      return;
    }
    if (form.medicalDeclarations.length !== medicalDeclarations.length) {
      toast({ title: "Persetujuan informed consent wajib diisi", description: "Centang kedua pernyataan medis sebelum mengirim formulir.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("POST", endpoint, { ...form, age: Number(age), signature });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast({ title: "Pendaftaran belum terkirim", description: error instanceof Error ? error.message : "Silakan coba kembali.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
  const textAreaClass = "min-h-28 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  return <div className="min-h-screen bg-neutral-50">
    <Header />
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/assessments/onsite" className="mb-6 inline-flex items-center text-sm font-semibold text-emerald-800 hover:text-emerald-600"><ArrowLeft className="mr-2 h-4 w-4"/>Kembali ke Asesmen Onsite</Link>
      {submitted ? <Card className="border-emerald-200 shadow-lg"><CardContent className="p-8 text-center sm:p-12"><CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600"/><h1 className="mt-5 text-3xl font-bold text-neutral-900">Pendaftaran berhasil dikirim</h1><p className="mx-auto mt-3 max-w-xl leading-7 text-neutral-600">Terima kasih, {form.preferredName || form.fullName}. Tim Pelangi Indonesia akan meninjau data pendaftaran Anda.</p><Button asChild className="mt-7 bg-emerald-700 hover:bg-emerald-800"><Link href="/assessments/onsite">Kembali ke Asesmen Onsite</Link></Button></CardContent></Card> : <>
        <div className="mb-7 rounded-3xl bg-gradient-to-r from-emerald-800 to-green-600 p-7 text-white shadow-lg sm:p-9"><div className="flex items-center gap-3"><PenLine className="h-8 w-8"/><p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-100">Pendaftaran layanan</p></div><h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{pageTitle}</h1><p className="mt-3 max-w-2xl leading-7 text-emerald-50">Isilah formulir dengan saksama untuk pendaftaran. Tanda bintang (*) menunjukkan pertanyaan wajib.</p></div>

        <form onSubmit={submit} className="space-y-6">
          <Card><CardContent className="space-y-6 p-5 sm:p-8">
            <section className="space-y-5"><h2 className="border-b pb-3 text-xl font-bold text-neutral-900">Data Klien</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Nama Lengkap Klien" required><input autoComplete="name" required className={inputClass} value={form.fullName} onChange={e=>update("fullName",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Nama Panggilan" required><input required className={inputClass} value={form.preferredName} onChange={e=>update("preferredName",e.target.value)} maxLength={100}/></FormField>
                <FormField label="Tanggal Lahir" required><input type="date" required max={new Date().toISOString().slice(0,10)} className={inputClass} value={form.birthDate} onChange={e=>update("birthDate",e.target.value)}/></FormField>
                <FormField label="Usia Klien (otomatis)"><input type="number" readOnly className={`${inputClass} bg-neutral-100`} value={age} aria-label="Usia klien dihitung dari tanggal lahir"/></FormField>
                <FormField label="Jenis Kelamin" required><select required className={inputClass} value={form.gender} onChange={e=>update("gender",e.target.value)}><option value="">Pilih jenis kelamin</option><option value="Laki-laki">Laki-laki</option><option value="Perempuan">Perempuan</option></select></FormField>
                <FormField label="Alamat" required><textarea required className={textAreaClass} value={form.address} onChange={e=>update("address",e.target.value)} maxLength={1000}/></FormField>
                <div className="space-y-5"><FormField label="Email" required><input type="email" autoComplete="email" required className={inputClass} value={form.email} onChange={e=>update("email",e.target.value)} maxLength={254}/></FormField><FormField label="Telephone/Whatsapp" required><input type="tel" inputMode="numeric" pattern="[0-9]+" autoComplete="tel" required className={inputClass} value={form.whatsapp} onChange={e=>update("whatsapp",e.target.value.replace(/\D/g,""))} maxLength={30}/></FormField></div>
                <FormField label="Pekerjaan Saat Ini (untuk klien usia di atas 17 tahun)"><input className={inputClass} value={form.occupation} onChange={e=>update("occupation",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Agama" required><select required className={inputClass} value={form.religion} onChange={e=>update("religion",e.target.value)}><option value="">Pilih agama</option>{religions.map(item=><option key={item}>{item}</option>)}</select></FormField>
              </div>
            </section>

            <section className="space-y-5"><h2 className="border-b pb-3 text-xl font-bold text-neutral-900">Rencana Pemeriksaan</h2>
              <FormField label={isTherapy ? "Tujuan Psikoterapi" : "Tujuan Pemeriksaan"} required><select required className={inputClass} value={form.assessmentPurpose} onChange={e=>update("assessmentPurpose",e.target.value)}><option value="">{isTherapy ? "Pilih layanan psikoterapi" : "Pilih tujuan pemeriksaan"}</option>{purposeOptions.map(item=><option key={item}>{item}</option>)}</select></FormField>
              <FormField label="Rincian Tujuan Pemeriksaan" required><Textarea required rows={4} value={form.purposeDetails} onChange={e=>update("purposeDetails",e.target.value)} maxLength={3000} placeholder="Jelaskan tujuan atau kebutuhan pemeriksaan."/></FormField>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Lokasi Pelaksanaan" required><select required className={inputClass} value={form.location} onChange={e=>update("location",e.target.value)}><option value="">Pilih lokasi</option><option>Bantul</option><option>Colombo</option></select></FormField>
                <FormField label="Apakah ini kali pertama Anda mengunjungi kami?" required><select required className={inputClass} value={form.firstVisit} onChange={e=>update("firstVisit",e.target.value)}><option value="">Pilih jawaban</option><option>Ya</option><option>Tidak</option></select></FormField>
              </div>
            </section>

            <section className="space-y-5"><h2 className="border-b pb-3 text-xl font-bold text-neutral-900">Kategori Klien</h2>
              <FormField label="Klien termasuk dalam kategori usia" required><div className="grid gap-3 sm:grid-cols-2"><label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${form.clientCategory==="child"?"border-emerald-600 bg-emerald-50":"border-neutral-200"}`}><input type="radio" name="clientCategory" required value="child" checked={form.clientCategory==="child"} onChange={()=>update("clientCategory","child")}/><span><strong>Anak dan Remaja</strong><span className="block text-sm text-neutral-600">Kurang dari 17 tahun</span></span></label><label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${form.clientCategory==="adult"?"border-emerald-600 bg-emerald-50":"border-neutral-200"}`}><input type="radio" name="clientCategory" required value="adult" checked={form.clientCategory==="adult"} onChange={()=>update("clientCategory","adult")}/><span><strong>Dewasa</strong><span className="block text-sm text-neutral-600">17 tahun ke atas</span></span></label></div></FormField>
            </section>

            {form.clientCategory==="child"&&<section className="space-y-5"><div className="border-b pb-3"><h2 className="text-xl font-bold text-neutral-900">Identitas Orang Tua</h2><p className="mt-1 text-sm text-neutral-600">Diisi untuk klien usia 0–17 tahun.</p></div>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Nama Ayah" required><input required className={inputClass} value={form.fatherName} onChange={e=>update("fatherName",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Pekerjaan Ayah" required><input required className={inputClass} value={form.fatherOccupation} onChange={e=>update("fatherOccupation",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Telephone/Whatsapp Ayah" required><input required type="tel" inputMode="numeric" pattern="[0-9]+" className={inputClass} value={form.fatherWhatsapp} onChange={e=>update("fatherWhatsapp",e.target.value.replace(/\D/g,""))} maxLength={30}/></FormField>
                <FormField label="Nama Ibu" required><input required className={inputClass} value={form.motherName} onChange={e=>update("motherName",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Pekerjaan Ibu" required><input required className={inputClass} value={form.motherOccupation} onChange={e=>update("motherOccupation",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Telephone/Whatsapp Ibu" required><input required type="tel" inputMode="numeric" pattern="[0-9]+" className={inputClass} value={form.motherWhatsapp} onChange={e=>update("motherWhatsapp",e.target.value.replace(/\D/g,""))} maxLength={30}/></FormField>
                <FormField label="Nama Wali (jika tidak ada Ayah dan Ibu)"><input className={inputClass} value={form.guardianName} onChange={e=>update("guardianName",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Pekerjaan Wali"><input className={inputClass} value={form.guardianOccupation} onChange={e=>update("guardianOccupation",e.target.value)} maxLength={200}/></FormField>
                <FormField label="Telephone/Whatsapp Wali"><input type="tel" inputMode="numeric" pattern="[0-9]*" className={inputClass} value={form.guardianWhatsapp} onChange={e=>update("guardianWhatsapp",e.target.value.replace(/\D/g,""))} maxLength={30}/></FormField>
                <FormField label="Hubungan dengan klien"><input className={inputClass} value={form.guardianRelationship} onChange={e=>update("guardianRelationship",e.target.value)} maxLength={100}/></FormField>
              </div>
              <div className="space-y-5 rounded-2xl bg-neutral-50 p-5"><div><h3 className="font-bold text-neutral-900">Riwayat Kelahiran</h3><p className="mt-1 text-sm text-neutral-600">Hanya diisi untuk klien usia 0–17 tahun.</p></div>
                <FormField label="Proses Kelahiran dan Catatan Khusus Anak Selama Masa Kandungan"><Textarea rows={3} value={form.birthHistory} onChange={e=>update("birthHistory",e.target.value)} maxLength={3000}/></FormField>
                <div className="grid gap-5 sm:grid-cols-3"><FormField label="Umur Kelahiran (bulan)"><input type="number" min="0" max="24" step="1" className={inputClass} value={form.birthAgeMonths} onChange={e=>update("birthAgeMonths",e.target.value)}/></FormField><FormField label="Berat Badan Lahir (kilogram)"><input type="number" min="0" max="10" step="0.01" className={inputClass} value={form.birthWeightKg} onChange={e=>update("birthWeightKg",e.target.value)}/></FormField><FormField label="Panjang Badan Lahir (centimeter)"><input type="number" min="0" max="100" step="0.1" className={inputClass} value={form.birthLengthCm} onChange={e=>update("birthLengthCm",e.target.value)}/></FormField></div>
                <FormField label="Keluhan Awal" required><Textarea required rows={4} value={form.childConcern} onChange={e=>update("childConcern",e.target.value)} maxLength={3000}/></FormField>
                <FormField label="Diagnosa Anak dari Ahli Sebelumnya (bila ada)"><Textarea rows={3} value={form.childPreviousDiagnosis} onChange={e=>update("childPreviousDiagnosis",e.target.value)} maxLength={3000}/></FormField>
              </div>
            </section>}

            {form.clientCategory==="adult"&&<section className="space-y-5"><div className="border-b pb-3"><h2 className="text-xl font-bold text-neutral-900">Anamnesa Klien Usia Remaja & Dewasa</h2><p className="mt-1 text-sm text-neutral-600">Klien berusia 17 tahun ke atas. Keluhan awal wajib diisi untuk screening.</p></div>
              <div className="space-y-5"><FormField label="Status Pernikahan" required><select required className={inputClass} value={form.maritalStatus} onChange={e=>update("maritalStatus",e.target.value)}><option value="">Pilih status pernikahan</option><option>Menikah</option><option>Belum Menikah</option><option>Janda/Duda</option></select></FormField><FormField label="Keluhan Awal" required><Textarea required rows={4} value={form.adultConcern} onChange={e=>update("adultConcern",e.target.value)} maxLength={3000}/></FormField><FormField label="Diagnosa Ahli Sebelumnya"><Textarea rows={3} value={form.adultPreviousDiagnosis} onChange={e=>update("adultPreviousDiagnosis",e.target.value)} maxLength={3000}/></FormField><FormField label="Diagnosa/Saran/Aktivitas Psikolog Sebelumnya"><Textarea rows={4} value={form.previousPsychologySupport} onChange={e=>update("previousPsychologySupport",e.target.value)} maxLength={3000}/></FormField></div>
            </section>}

            <section className="space-y-5"><div className="border-b pb-3"><h2 className="text-xl font-bold text-neutral-900">Informed Consent Psikologi</h2><p className="mt-1 text-sm text-neutral-600">Saya bertanda tangan di bawah ini mewakili diri sendiri/sebagai orang tua/wali.</p></div>
              <div className="grid gap-5 sm:grid-cols-2"><FormField label="Nama Lengkap" required><input required className={inputClass} value={form.consentName} onChange={e=>update("consentName",e.target.value)} maxLength={200}/></FormField><FormField label="Alamat" required><input required className={inputClass} value={form.consentAddress} onChange={e=>update("consentAddress",e.target.value)} maxLength={1000}/></FormField><FormField label="Telephone/Whatsapp" required><input required type="tel" inputMode="numeric" pattern="[0-9]+" className={inputClass} value={form.consentWhatsapp} onChange={e=>update("consentWhatsapp",e.target.value.replace(/\D/g,""))} maxLength={30}/></FormField><FormField label="Usia" required><input required type="number" min="1" max="120" className={inputClass} value={form.consentAge} onChange={e=>update("consentAge",e.target.value)} aria-label="Usia penanda tangan informed consent"/></FormField></div>
              <div className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-neutral-800"><p>Saya dalam hal ini bertindak sebagai diri sendiri/orang tua/wali/keluarga klien telah mendapatkan penjelasan dan informasi mengenai tindakan psikologi, dan saya secara sukarela bersedia sepenuhnya mendapatkan layanan/terapi psikologi klinis tersebut.</p><p>Saya memahami sepenuhnya dan saya tidak akan mengajukan komplain maupun tuntutan hukum sehubungan dengan hasil maupun tindakan tersebut.</p><p>Saya sepenuhnya setuju dengan layanan tindakan/terapi psikologi klinis, dan saya akan mematuhi segala hal yang sudah dijelaskan.</p><p>Saya mengizinkan psikolog klinis untuk menyentuh bagian tubuh tertentu (kepala, bahu, tangan) sebagai bagian dari tindakan/terapi psikologi klinis.</p><div><p className="font-semibold">Saya memahami bahwa jika ada diagnosa medis yang lain, saya menginformasikan dengan jelas kepada psikolog klinis: <span className="text-red-700">(wajib centang semua)</span></p><div className="mt-3 space-y-3">{medicalDeclarations.map(item=><label key={item} className="flex items-start gap-3"><input type="checkbox" required aria-required="true" className="mt-1 h-4 w-4 accent-emerald-700" checked={form.medicalDeclarations.includes(item)} onChange={e=>update("medicalDeclarations",e.target.checked?[...form.medicalDeclarations,item]:form.medicalDeclarations.filter(value=>value!==item))}/><span>{item} <span className="text-red-700" aria-hidden="true">*</span></span></label>)}</div></div></div>
              <FormField label="Tanda tangan Klien/Orang Tua/Wali" required><SignaturePad value={signature} onChange={setSignature}/></FormField>
            </section>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">Dengan mengirim formulir bertanda tangan, Anda menyatakan informasi yang diberikan benar dan telah membaca informed consent di atas.</div>
            <Button type="submit" className="h-12 w-full bg-emerald-700 text-base font-bold hover:bg-emerald-800" disabled={submitting||!form.clientCategory||!signature||form.medicalDeclarations.length!==medicalDeclarations.length}>{submitting&&<Loader2 className="mr-2 h-5 w-5 animate-spin"/>}{submitting?"Mengirim pendaftaran…":"Kirim Pendaftaran"}</Button>
          </CardContent></Card>
        </form>
      </>}
    </main>
    <Footer />
  </div>;
}

export default function OnsiteRegistration() {
  return <RegistrationForm mode="assessment" />;
}

export function PsychotherapyRegistration() {
  return <RegistrationForm mode="therapy" />;
}
