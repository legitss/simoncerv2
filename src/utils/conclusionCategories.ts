import { InspectionSession } from '../types';

export interface ConclusionCategoryConfig {
  id: string;
  name: string;
  description: string;
  requiresCapa: boolean;
  sendNotification: boolean; // Apakah mengirim notifikasi WhatsApp otomatis ke sarana
  badgeColor: 'emerald' | 'teal' | 'amber' | 'orange' | 'red' | 'purple' | 'blue';
  tagBadgeLabel?: string;
  waMessageTemplate: string;
  isSystemDefault?: boolean;
}

export const DEFAULT_CONCLUSION_CATEGORIES: ConclusionCategoryConfig[] = [
  {
    id: 'PEMBINAAN',
    name: 'Pembinaan',
    description: 'Bimbingan teknis kepatuhan. SIMONCER mengirim notifikasi pembinaan tanpa link form CAPA.',
    requiresCapa: false,
    sendNotification: true,
    badgeColor: 'emerald',
    tagBadgeLabel: 'Tidak Kirim CAPA',
    isSystemDefault: true,
    waMessageTemplate: `*PEMBERITAHUAN RESMI HASIL PEMBINAAN - BBPOM DI SEMARANG*
*Sistem Informasi Terintegrasi (SIMONCER)*

Yth. Pimpinan / Penanggung Jawab
*{SARANA}*
d/a: Sdr. {PIC_NAME}

Diberitahukan bahwa Surat Hasil Pemeriksaan sarana Anda telah diterbitkan secara resmi melalui SRIKANDI (TTE BSrE Kepala Balai):
• *Nomor Surat:* {NO_SURAT}
• *Tanggal Surat:* {TANGGAL_SURAT}
• *Komoditi:* {KOMODITI}
• *Hasil Kesimpulan:* Pembinaan Teknis Kepatuhan (Memenuhi Ketentuan)
• *Ketentuan Tindak Lanjut:* Sarana *TIDAK diwajibkan mengirimkan dokumen CAPA* perbaikan.

🌟 *PENGISIAN SURVEI INTEGRITAS PETUGAS (SIBERGAS):*
Meskipun tidak ada kewajiban menyampaikan CAPA, mohon kesediaan Bapak/Ibu untuk mengisi 7 butir kuesioner integritas pelayanan petugas pemeriksa Balai demi mendukung Zona Integritas (WBK/WBBM):
👉 {LINK_SURVEI_SIBERGAS}

Dokumen naskah dinas resmi SRIKANDI dapat diakses dan diunduh melalui tautan:
{LINK_TRACKING}

Terima kasih atas kerja samanya.
_BBPOM di Semarang_`,
  },
  {
    id: 'CLOSED_AUDIT',
    name: 'Closed Audit',
    description: 'Hasil memenuhi ketentuan (MK) atau audit ditutup. Notifikasi WA hasil tanpa form CAPA.',
    requiresCapa: false,
    sendNotification: true,
    badgeColor: 'teal',
    tagBadgeLabel: 'Tidak Kirim CAPA',
    isSystemDefault: true,
    waMessageTemplate: `*PEMBERITAHUAN RESMI: CLOSED AUDIT - BBPOM DI SEMARANG*
*Sistem Informasi Terintegrasi (SIMONCER)*

Yth. Pimpinan / Penanggung Jawab
*{SARANA}*
d/a: Sdr. {PIC_NAME}

Diberitahukan bahwa hasil audit sarana Anda telah dinyatakan *CLOSED / MEMENUHI KETENTUAN (MK)*:
• *Nomor Surat:* {NO_SURAT}
• *Tanggal Surat:* {TANGGAL_SURAT}
• *Status Audit:* Selesai / Closed Sah
• *Kewajiban CAPA:* Tidak ada kewajiban tindak lanjut CAPA.

🌟 *SURVEI INTEGRITAS PETUGAS (SIBERGAS - WBK/WBBM):*
Mohon kesediaan sarana untuk mengisi survei integritas & evaluasi pelayanan petugas pemeriksa Balai melalui tautan berikut:
👉 {LINK_SURVEI_SIBERGAS}

Salinan naskah dinas audit resmi dapat diunduh pada tautan:
{LINK_TRACKING}

Terima kasih atas kepatuhan standar yang telah dicapai.
_BBPOM di Semarang_`,
  },
  {
    id: 'PERINGATAN',
    name: 'Peringatan',
    description: 'Surat Peringatan resmi. Menerbitkan Kode CAPA dan link pengisian perbaikan sesuai SLA.',
    requiresCapa: true,
    sendNotification: true,
    badgeColor: 'amber',
    tagBadgeLabel: 'Wajib Kirim CAPA',
    isSystemDefault: true,
    waMessageTemplate: `*PEMBERITAHUAN RESMI: SURAT PERINGATAN - BBPOM DI SEMARANG*
*Sistem Monitoring Evaluasi CAPA Terintegrasi (SIMONCER)*

Yth. Pimpinan / Penanggung Jawab
*{SARANA}*
d/a: Sdr. {PIC_NAME}

Berdasarkan hasil pengawasan sarana, telah diterbitkan *Surat Peringatan Resmi* ber-TTE SRIKANDI:
• *Nomor Surat:* {NO_SURAT}
• *Kode CAPA:* *{KODE_CAPA}*
• *Batas Waktu CAPA (SLA):* *{DEADLINE}*
• *Jumlah Temuan:* {JUMLAH_TEMUAN} butir klausul

⚠️ *PERHATIAN:* Sarana wajib menyampaikan formulir CAPA beserta bukti perbaikan administratif & teknis sebelum tenggat waktu berakhir melalui portal resmi SIMONCER:
{LINK_TRACKING}

Terima kasih.
_BBPOM di Semarang_`,
  },
  {
    id: 'PERINGATAN_KERAS',
    name: 'Peringatan Keras',
    description: 'Temuan mayor berulang. Tindak lanjut ketat dengan pengawasan khusus evaluator Balai.',
    requiresCapa: true,
    sendNotification: true,
    badgeColor: 'orange',
    tagBadgeLabel: 'Wajib Kirim CAPA',
    isSystemDefault: true,
    waMessageTemplate: `*PERINGATAN KERAS & TINDAK LANJUT CAPA PRIORITAS - BBPOM DI SEMARANG*
*Sistem Informasi SIMONCER*

Yth. Pimpinan / Penanggung Jawab
*{SARANA}*
d/a: Sdr. {PIC_NAME}

Telah diterbitkan *Surat Peringatan Keras* sehubungan dengan temuan mayor berulang pada sarana Anda:
• *Nomor Surat:* {NO_SURAT}
• *Kode CAPA:* *{KODE_CAPA}*
• *Batas Waktu Ketat (SLA):* *{DEADLINE}*
• *Jumlah Temuan:* {JUMLAH_TEMUAN} butir klausul

Mohon segera menyampaikan dokumen CAPA dan bukti perbaikan riil melalui tautan resmi SIMONCER:
{LINK_TRACKING}

Pengawasan berkala akan dilakukan secara intensif oleh evaluator Balai.
_BBPOM di Semarang_`,
  },
  {
    id: 'PENGHENTIAN_SEMENTARA',
    name: 'Penghentian Sementara (PSK)',
    description: 'Sanksi PSK kegiatan tertentu hingga seluruh klausul kritis dipenuhi dan diverifikasi.',
    requiresCapa: true,
    sendNotification: false, // TERKHUSUS PSK: Tidak dikirimkan notifikasi WhatsApp otomatis ke sarana!
    badgeColor: 'red',
    tagBadgeLabel: 'Wajib Kirim CAPA & PSK',
    isSystemDefault: true,
    waMessageTemplate: `[NOTIFIKASI DINONAKTIFKAN UNTUK SANKSI PSK]
Pemberitahuan sanksi Penghentian Sementara Kegiatan (PSK) disampaikan langsung melalui naskah dinas fisik/resmi oleh tim penyidik/petugas Balai. Notifikasi WhatsApp otomatis ke sarana dinonaktifkan.`,
  },
  {
    id: 'TINDAK_LANJUT_CAPA',
    name: 'Tindak Lanjut CAPA',
    description: 'Surat tindak lanjut CAPA reguler standar. Menerbitkan Kode Unik CAPA & link portal pengisian.',
    requiresCapa: true,
    sendNotification: true,
    badgeColor: 'purple',
    tagBadgeLabel: 'Wajib Kirim CAPA',
    isSystemDefault: true,
    waMessageTemplate: `*PEMBERITAHUAN RESMI - BBPOM DI SEMARANG*
*Sistem Monitoring Evaluasi CAPA Terintegrasi (SIMONCER)*

Yth. Pimpinan / Penanggung Jawab
*{SARANA}*
d/a: Sdr. {PIC_NAME}

Surat Tindak Lanjut Hasil Pemeriksaan telah diterbitkan secara resmi melalui aplikasi SRIKANDI (TTE BSrE):
• *Nomor Surat:* {NO_SURAT}
• *Kode CAPA:* *{KODE_CAPA}*
• *Batas Waktu CAPA (SLA):* *{DEADLINE}*
• *Jumlah Temuan:* {JUMLAH_TEMUAN} butir klausul

Mohon segera menyusun formulir CAPA dan mengunggah dokumen bukti perbaikan melalui portal resmi:
{LINK_TRACKING}

Terima kasih.
_BBPOM di Semarang_`,
  },
];

const STORAGE_KEY = 'simoncer_conclusion_categories_v2';

export const getConclusionCategories = (): ConclusionCategoryConfig[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONCLUSION_CATEGORIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_CONCLUSION_CATEGORIES;
  } catch (err) {
    console.error('Gagal membaca data kategori kesimpulan dari storage:', err);
    return DEFAULT_CONCLUSION_CATEGORIES;
  }
};

export const saveConclusionCategories = (categories: ConclusionCategoryConfig[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('Gagal menyimpan data kategori kesimpulan ke storage:', err);
  }
};

export const resetConclusionCategoriesToDefault = (): ConclusionCategoryConfig[] => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Gagal mereset kategori kesimpulan:', err);
  }
  return DEFAULT_CONCLUSION_CATEGORIES;
};

export const substituteConclusionTemplate = (
  template: string,
  inspection: Partial<InspectionSession>
): string => {
  const capaCode = inspection.capaCode || '-';
  const trackingLink = typeof window !== 'undefined'
    ? `${window.location.origin}/?track=${encodeURIComponent(capaCode)}`
    : `https://simoncer.id/track?code=${encodeURIComponent(capaCode)}`;
  const surveyLink = typeof window !== 'undefined'
    ? `${window.location.origin}/?track=${encodeURIComponent(capaCode)}&survey=true`
    : `https://simoncer.id/track?code=${encodeURIComponent(capaCode)}&survey=true`;

  return template
    .replace(/{SARANA}/g, inspection.facility?.name || 'Sarana')
    .replace(/{PIC_NAME}/g, inspection.facility?.picName || 'Penanggung Jawab')
    .replace(/{NO_SURAT}/g, inspection.srikandiLetter?.letterNo || '-')
    .replace(/{KODE_CAPA}/g, capaCode)
    .replace(/{TANGGAL_SURAT}/g, inspection.srikandiLetter?.issuedDate || new Date().toLocaleDateString('id-ID'))
    .replace(/{DEADLINE}/g, inspection.srikandiLetter?.deadlineDate || '30 Hari Kerja')
    .replace(/{JUMLAH_TEMUAN}/g, String(inspection.findings?.length || 0))
    .replace(/{PETUGAS}/g, inspection.assignedOfficer?.name || inspection.leadAuditor || 'Petugas Evaluator')
    .replace(/{KOMODITI}/g, inspection.facility?.type || '-')
    .replace(/{LINK_TRACKING}/g, trackingLink)
    .replace(/{LINK_SURVEI_SIBERGAS}/g, surveyLink)
    .replace(/{LINK_SURVEI}/g, surveyLink);
};
