import {
  FollowUpDraftTemplateId,
  FollowUpLetterDraft,
  FollowUpDraftFinding,
  InspectionSession,
  FindingItem,
  InspectionConclusionCategory,
} from '../types';
import { addBusinessDays, formatIndonesianDate } from './date';

export interface FollowUpTemplatePreset {
  id: FollowUpDraftTemplateId;
  label: string;
  shortDesc: string;
  facilityType: InspectionSession['facility']['type'];
  hal: string;
  lampiran: string;
  requiresCapa: boolean;
  deadlineDays: number;
  inspectionPurpose: string;
  introParagraph: string;
  legalBasisText: string;
  instructionsText: string;
  tembusanText: string;
  defaultFindings: FollowUpDraftFinding[];
}

export const FOLLOW_UP_TEMPLATES: FollowUpTemplatePreset[] = [
  {
    id: 'DISTRIBUSI_PANGAN',
    label: 'Distribusi Pangan (SMKPO / CPerPOB)',
    shortDesc: 'Template Swalayan / Sarana Distribusi Pangan (Lampiran Evaluasi CAPA Pangan)',
    facilityType: 'Sarana Distribusi',
    hal: 'Tindak Lanjut Hasil Pemeriksaan',
    lampiran: '1 (satu) berkas',
    requiresCapa: true,
    deadlineDays: 30,
    inspectionPurpose: 'Pemeriksaan Rutin',
    introParagraph:
      'Dengan ini kami sampaikan bahwa secara umum pengelolaan produk pangan olahan di sarana telah memenuhi ketentuan dengan hasil penilaian grade A. Namun demikian masih ditemukan ketidaksesuaian penerapan Sistem Manajemen Keamanan Pangan Olahan (SMKPO) / Cara Peredaran Pangan Olahan yang Baik (CPerPOB), sebagai berikut:',
    legalBasisText:
      '1. Undang-Undang RI No. 18 Tahun 2012 tentang Pangan Pasal 71 dan Pasal 86 ayat (2).\n' +
      '2. Peraturan Badan Pengawas Obat dan Makanan Nomor 21 Tahun 2021 tentang Penerapan Sistem Jaminan Keamanan dan Mutu Pangan Olahan di Sarana Peredaran Pasal 2 ayat (1) dan (2).',
    instructionsText:
      '1. Memperbaiki semua penyimpangan yang ditemukan pada saat pemeriksaan sesuai rencana Tindakan Perbaikan dan Tindakan Pencegahan (TPP/CAPA) yang ditetapkan.\n' +
      '2. Menyampaikan hasil pelaksanaan perbaikan dan bukti perbaikannya kepada Balai Besar POM di Semarang melalui portal SIMONCER / email bpom_semarang@pom.go.id atau WA Layanan Inspeksi 08895166322 selambat-lambatnya 30 hari kerja sejak tanggal surat ini.\n' +
      '3. Memastikan nomor izin edar/notifikasi tercantum pada label produk dengan melakukan Cek KLIK (Cek Kemasan, Cek Label, Cek Ijin Edar, dan Cek Kedaluwarsa).\n' +
      '4. Memastikan produk yang dijual sudah terdaftar di Badan POM RI dan tidak termasuk produk yang ditarik dari peredaran.',
    tembusanText:
      '1. Direktur Pengawasan Peredaran Pangan Olahan Badan POM RI\n' +
      '2. Kepala Dinas Kesehatan Kabupaten/Kota setempat',
    defaultFindings: [
      {
        id: 'TF-DP-1',
        category: 'MINOR',
        clause: 'B.3.Minor',
        description: 'Kebersihan gudang masih kurang, terdapat sarang laba-laba di dinding dan langit-langit.',
        requirement: 'PerBPOM No. 21 Tahun 2021 Lampiran Pedoman CPerPOB Butir B.3',
      },
      {
        id: 'TF-DP-2',
        category: 'MINOR',
        clause: 'D.14.Minor',
        description: 'Tidak tersedia catatan monitoring suhu tempat penyimpanan frozen food di sarana.',
        requirement: 'PerBPOM No. 21 Tahun 2021 Lampiran Pedoman CPerPOB Butir D.14',
      },
      {
        id: 'TF-DP-3',
        category: 'MINOR',
        clause: 'D.15.Minor',
        description: 'Penataan produk pangan di gudang sebagian diletakkan langsung di lantai tanpa dialasi palet.',
        requirement: 'PerBPOM No. 21 Tahun 2021 Lampiran Pedoman CPerPOB Butir D.15',
      },
    ],
  },
  {
    id: 'INDUSTRI_CPOB',
    label: 'Industri Farmasi / OT / Suplemen (CPOB / CPOTB)',
    shortDesc: 'Template Perbaikan Hasil Inspeksi Industri dengan rekap jumlah Kritis/Mayor/Minor',
    facilityType: 'Industri Farmasi',
    hal: 'Perbaikan Hasil Inspeksi',
    lampiran: '1 (satu) berkas',
    requiresCapa: true,
    deadlineDays: 20,
    inspectionPurpose: 'Inspeksi Rutin Fasilitas Produksi',
    introParagraph:
      'Sehubungan dengan hasil pemeriksaan pemenuhan persyaratan CPOB/CPOTB oleh petugas Balai Besar POM di Semarang dalam rangka Inspeksi Rutin, bersama ini kami sampaikan jumlah dan kategori temuan sebagai berikut. Dalam rangka perbaikan berkesinambungan, Saudara agar melakukan perbaikan terhadap semua hasil inspeksi terutama temuan kritikal dan mayor:',
    legalBasisText:
      '1. Undang-Undang RI Nomor 17 Tahun 2023 tentang Kesehatan.\n' +
      '2. Peraturan Badan POM tentang Pedoman Cara Pembuatan Obat / Obat Tradisional / Suplemen Kesehatan yang Baik (CPOB/CPOTB) yang berlaku.',
    instructionsText:
      '1. Menyampaikan SOP yang mengatur tentang sistem CAPA.\n' +
      '2. Membuat matriks CAPA sesuai form terlampir terhadap semua temuan inspeksi sesuai laporan inspeksi dalam jangka waktu 20 (dua puluh) hari kerja sejak tanggal surat ini diterima.\n' +
      '3. Melaporkan matriks CAPA tersebut dengan bukti perbaikan dalam bentuk softcopy melalui portal SIMONCER dan/atau hardcopy kepada Kepala Balai Besar POM di Semarang.',
    tembusanText:
      '1. Direktur Pengawasan Produksi / Pengawasan OT, Suplemen Kesehatan, dan Obat Kuasi Badan POM RI',
    defaultFindings: [
      {
        id: 'TF-IND-1',
        category: 'MAYOR',
        clause: 'CPOB Bab 3.1',
        description: 'Pengelolaan gudang bahan awal, bahan pengemas, baku pembanding, dan pemeliharaan fasilitas belum memadai.',
        requirement: 'Pedoman CPOB Bab 3 Bangunan dan Fasilitas',
      },
      {
        id: 'TF-IND-2',
        category: 'MAYOR',
        clause: 'CPOB Bab 5.18',
        description: 'Terdapat potensi kontaminasi, kontaminasi silang, dan campur baur pada proses produksi.',
        requirement: 'Pedoman CPOB Bab 5 Produksi',
      },
      {
        id: 'TF-IND-3',
        category: 'MAYOR',
        clause: 'CPOB Bab 12.1',
        description: 'Kualifikasi, validasi, dan kalibrasi peralatan kritis belum dilakukan secara memadai.',
        requirement: 'Pedoman CPOB Bab 12 Kualifikasi dan Validasi',
      },
    ],
  },
  {
    id: 'PBF_CDOB',
    label: 'Pedagang Besar Farmasi / PBF (Peringatan Keras / CDOB)',
    shortDesc: 'Template PBF CDOB PerBPOM No. 20 Tahun 2025 & Lampiran Matriks CAPA PBF',
    facilityType: 'Pedagang Besar Farmasi (PBF)',
    hal: 'Peringatan Keras',
    lampiran: '1 (satu) berkas',
    requiresCapa: true,
    deadlineDays: 21,
    inspectionPurpose: 'Pemeriksaan Rutin CDOB',
    introParagraph:
      'Sehubungan dengan hasil pemeriksaan terhadap sarana Pedagang Besar Farmasi (PBF) yang dilaksanakan oleh petugas BBPOM di Semarang, bersama ini kami sampaikan temuan ketidaksesuaian terhadap ketentuan Cara Distribusi Obat yang Baik (CDOB) sebagai berikut:',
    legalBasisText:
      '1. Peraturan Badan Pengawas Obat dan Makanan No. 20 Tahun 2025 tentang Standar Cara Distribusi Obat yang Baik (Bab I Manajemen Mutu, Bab II Organisasi dan Personalia, Bab III Bangunan dan Peralatan, Bab IV Dokumentasi, Bab V Operasional, Bab VI Keluhan/Kembalian/Recall, Bab VIII Inspeksi Diri).\n' +
      '2. Peraturan Badan Pengawas Obat dan Makanan No. 14 Tahun 2023 tentang Perubahan Atas PerBPOM No. 2 Tahun 2022 tentang Pelaporan Kegiatan Industri Farmasi dan PBF Pasal 7 ayat (2).',
    instructionsText:
      '1. Memperbaiki pelaksanaan pengelolaan obat sesuai ketentuan yang berlaku dalam waktu 21 (dua puluh satu) hari kerja sejak surat diterima.\n' +
      '2. Melaporkan tindakan perbaikan dan pencegahan (CAPA) lengkap dengan Root Cause Analysis dan bukti perbaikan kepada Kepala Balai Besar POM di Semarang melalui portal SIMONCER dengan tembusan Kepala Dinas Kesehatan Provinsi Jawa Tengah.',
    tembusanText:
      '1. Direktur Pengawasan Distribusi dan Pelayanan Obat, NPP Badan POM RI\n' +
      '2. Kepala Dinas Kesehatan Provinsi Jawa Tengah',
    defaultFindings: [
      {
        id: 'TF-PBF-1',
        category: 'MAYOR',
        clause: 'CDOB Bab III B.3.1 & C.3.21',
        description: 'Kondisi penyimpanan berpotensi menurunkan mutu obat; kebersihan area penyimpanan kurang terjaga serta pemantauan/mapping suhu gudang belum memadai.',
        requirement: 'PerBPOM No. 20 Tahun 2025 Bab III Bagian B.3.1 & C.3.21',
      },
      {
        id: 'TF-PBF-2',
        category: 'MAYOR',
        clause: 'CDOB Bab V H.5.72 & K.5.83',
        description: 'Kualifikasi pemasok/pelanggan dan kontrol faktur penyaluran obat belum sepenuhnya dilengkapi nama, SIK/SIPA, dan tanda tangan penerima.',
        requirement: 'PerBPOM No. 20 Tahun 2025 Bab V Bagian H.5.72 & K.5.83',
      },
      {
        id: 'TF-PBF-3',
        category: 'MINOR',
        clause: 'CDOB Bab II E.2.20',
        description: 'Pelaksanaan pelatihan personel tahun berjalan belum dilengkapi dokumen evaluasi kebutuhan dan efektivitas pelatihan.',
        requirement: 'PerBPOM No. 20 Tahun 2025 Bab II Bagian E.2.20',
      },
    ],
  },
  {
    id: 'APOTEK_FASYANKES',
    label: 'Apotek / Fasyankes (Peringatan Keras / Yanfar)',
    shortDesc: 'Template Apotek / Klinik / RS sesuai UU 17/2023, PMK 73/2016 & PerBPOM 5/2026',
    facilityType: 'Apotek',
    hal: 'Peringatan Keras',
    lampiran: '1 (satu) berkas',
    requiresCapa: true,
    deadlineDays: 21,
    inspectionPurpose: 'Pemeriksaan Sarana Pelayanan Kefarmasian',
    introParagraph:
      'Sehubungan dengan hasil pemeriksaan terhadap sarana pelayanan kefarmasian yang dilaksanakan oleh petugas Balai Besar POM di Semarang, bersama ini kami sampaikan hasil pemeriksaan sebagai berikut:',
    legalBasisText:
      '1. Undang-Undang RI Nomor 17 Tahun 2023 tentang Kesehatan Pasal 138 ayat (2), (4) dan Pasal 435.\n' +
      '2. Peraturan Menteri Kesehatan RI No. 73 Tahun 2016 tentang Standar Pelayanan Kefarmasian di Apotek.\n' +
      '3. Peraturan Menteri Kesehatan RI No. 28 Tahun 2021 tentang Pedoman Penggunaan Antibiotik.\n' +
      '4. Peraturan Badan POM No. 5 Tahun 2026 tentang Pengawasan Pengelolaan Obat dan Bahan Obat di Fasilitas Pelayanan Kefarmasian dan Fasilitas Lain.',
    instructionsText:
      '1. Memperbaiki pelaksanaan pengelolaan obat sesuai ketentuan yang berlaku dalam jangka waktu selambat-lambatnya 21 (dua puluh satu) hari kerja sejak tanggal diterimanya surat ini.\n' +
      '2. Melaporkan tindakan perbaikan dan pencegahan (TPP/CAPA) sesuai format lampiran kepada Kepala Balai Besar POM di Semarang melalui portal SIMONCER dengan tembusan Kepala Dinas Kesehatan Kabupaten/Kota.',
    tembusanText:
      '1. Direktur Pengawasan Distribusi dan Pelayanan Obat, NPP Badan POM RI\n' +
      '2. Kepala Dinas Kesehatan Kabupaten/Kota setempat',
    defaultFindings: [
      {
        id: 'TF-APT-1',
        category: 'MAYOR',
        clause: 'PerBPOM 5/2026 Bab II.B.2.24',
        description: 'Sebagian penerimaan obat dilakukan oleh tenaga non-apoteker tanpa surat pendelegasian dan arsip faktur belum ditandatangani APJ.',
        requirement: 'PerBPOM No. 5 Tahun 2026 Bab II.B.2.24 & 2.31',
      },
      {
        id: 'TF-APT-2',
        category: 'MAYOR',
        clause: 'PerBPOM 5/2026 Bab II.C.2.33 & 2.41',
        description: 'Pencatatan kartu stok tidak mutakhir dan alat pemantauan suhu ruang penyimpanan belum terkalibrasi/tidak konsisten dicatat.',
        requirement: 'PerBPOM No. 5 Tahun 2026 Bab II.C.2.33 & 2.41',
      },
      {
        id: 'TF-APT-3',
        category: 'MINOR',
        clause: 'PerBPOM 5/2026 Bab III.A.3.9',
        description: 'Surat Pesanan (SP) OOT/Prekursor belum mencantumkan nomor izin apotek dan pengarsipan resep belum urut tanggal.',
        requirement: 'PerBPOM No. 5 Tahun 2026 Bab II.E.2.82 & Bab III.A.3.9',
      },
    ],
  },
  {
    id: 'CLOSED_AUDIT',
    label: 'Pembinaan & Closed Audit (Memenuhi Ketentuan)',
    shortDesc: 'Template surat tanpa temuan / selesai di tempat (Grade A / Closed Audit)',
    facilityType: 'Sarana Distribusi',
    hal: 'Tindak Lanjut Hasil Pemeriksaan dan Closed Audit',
    lampiran: '-',
    requiresCapa: false,
    deadlineDays: 14,
    inspectionPurpose: 'Pemeriksaan Setempat / Pembinaan',
    introParagraph:
      'Dengan ini kami sampaikan bahwa secara umum pengelolaan produk di sarana telah memenuhi ketentuan dan hasil pemeriksaan BBPOM di Semarang dinyatakan selesai / closed. Kami ucapkan terima kasih atas kerja sama Saudara sehingga pemeriksaan sarana tersebut telah berlangsung dengan lancar.',
    legalBasisText:
      'Ketentuan Cek KLIK Badan POM RI dan peraturan perundang-undangan terkait keamanan, mutu, dan legalitas izin edar produk.',
    instructionsText:
      '1. Memastikan nomor izin edar tercantum pada label produk dengan melakukan Cek KLIK (Cek Kemasan, Cek Label, Cek Ijin Edar, dan Cek Kedaluwarsa).\n' +
      '2. Terhadap produk yang dijual, pastikan sudah terdaftar di Badan POM RI melalui website www.pom.go.id atau aplikasi BPOM Mobile.\n' +
      '3. Memastikan bahwa produk yang dijual tidak termasuk sebagai produk yang telah ditarik dari peredaran karena mengandung bahan berbahaya/dilarang.',
    tembusanText:
      '1. Direktur Pengawasan Terkait Badan POM RI\n' +
      '2. Kepala Dinas Kesehatan Kabupaten/Kota setempat',
    defaultFindings: [],
  },
];

export function getTemplateById(id: FollowUpDraftTemplateId): FollowUpTemplatePreset {
  return FOLLOW_UP_TEMPLATES.find((t) => t.id === id) || FOLLOW_UP_TEMPLATES[0];
}

export function getDraftStatusLabel(status: FollowUpLetterDraft['status']): {
  label: string;
  bg: string;
  text: string;
  border: string;
} {
  switch (status) {
    case 'DRAFT':
      return { label: 'Draf Awal', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' };
    case 'MENUNGGU_KOREKSI':
      return { label: 'Menunggu Koreksi', bg: 'bg-amber-100', text: 'text-amber-900', border: 'border-amber-300' };
    case 'PERLU_REVISI_DRAF':
      return { label: 'Perlu Revisi Draf', bg: 'bg-rose-100', text: 'text-rose-900', border: 'border-rose-300' };
    case 'DISETUJUI_UNTUK_TTE':
      return { label: 'ACC & Terkunci (Siap TTE)', bg: 'bg-emerald-100', text: 'text-emerald-900', border: 'border-emerald-300' };
    case 'SUDAH_TTE':
      return { label: 'Sudah TTE & Terkunci', bg: 'bg-indigo-100', text: 'text-indigo-900', border: 'border-indigo-300' };
    default:
      return { label: status, bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' };
  }
}

export function buildInspectionFromApprovedDraft(
  draft: FollowUpLetterDraft,
  approverName: string
): InspectionSession {
  const now = new Date().toISOString();
  const codePrefix =
    draft.facilityType.includes('PBF') ? 'PBF' :
    draft.facilityType.includes('Apotek') ? 'APT' :
    draft.facilityType.includes('Industri') ? 'IND' : 'SRN';
  const randNum = String(Math.floor(10 + Math.random() * 89));
  const capaCode = draft.linkedCapaCode || `CAPA-2026-${codePrefix}${randNum}`;
  const inspectionId = draft.linkedInspectionId || `INS-${Date.now()}`;

  const deadlineDate = addBusinessDays(draft.letterDate || now.split('T')[0], draft.deadlineDays || 21);

  let conclusionCategory: InspectionConclusionCategory = 'TINDAK_LANJUT_CAPA';
  let conclusionCategoryLabel = 'Tindak Lanjut CAPA';
  if (!draft.requiresCapa || draft.findings.length === 0) {
    conclusionCategory = 'CLOSED_AUDIT';
    conclusionCategoryLabel = 'Closed Audit / Memenuhi Ketentuan';
  } else if (draft.hal.toLowerCase().includes('peringatan keras')) {
    conclusionCategory = 'PERINGATAN_KERAS';
    conclusionCategoryLabel = 'Peringatan Keras';
  } else if (draft.hal.toLowerCase().includes('peringatan')) {
    conclusionCategory = 'PERINGATAN';
    conclusionCategoryLabel = 'Peringatan';
  }

  const findings: FindingItem[] = draft.findings.map((f, idx) => ({
    id: f.id || `FND-${Date.now()}-${idx + 1}`,
    clause: f.clause || `Temuan-${idx + 1}`,
    category: f.category,
    description: f.description,
    capa: {
      rootCauseAnalysis: '',
      correctiveAction: '',
      preventiveAction: '',
      pic: draft.picName || 'Penanggung Jawab Sarana',
      targetCompletionDate: deadlineDate,
      evidenceFiles: [],
      evaluationStatus: 'PENDING',
      requirement: f.requirement || '',
    },
  }));

  const isClosed = !draft.requiresCapa || findings.length === 0;

  return {
    id: inspectionId,
    capaCode,
    facility: {
      name: draft.facilityName,
      type: draft.facilityType,
      licenseNo: draft.licenseNo || '-',
      address: draft.facilityAddress || '-',
      picName: draft.picName || '-',
      picPhone: draft.picPhone || '-',
      picEmail: draft.picEmail || '-',
    },
    inspectionDate: draft.inspectionDate,
    inspectionStartDate: draft.inspectionDate,
    inspectionEndDate: draft.inspectionEndDate || draft.inspectionDate,
    inspectionDurationDays: 1,
    leadAuditor: draft.createdByName,
    auditorTeam: [draft.createdByName, ...(draft.reviewerName ? [draft.reviewerName] : [])],
    inspectionScope: draft.inspectionPurpose || 'Pemeriksaan Sarana',
    conclusionCategory,
    conclusionCategoryLabel,
    status: isClosed ? 'SELESAI_CLOSED' : 'MENUNGGU_CAPA',
    requiresCapa: !isClosed,
    findings,
    isLockedFromDraft: true,
    sourceDraftId: draft.id,
    srikandiLetter: {
      letterNo: draft.letterNo || `DRAF-${draft.id.slice(-6)}`,
      subject: draft.hal,
      issuedDate: draft.letterDate,
      deadlineDays: draft.deadlineDays || 21,
      deadlineDate,
      dayType: 'HARI_KERJA',
      signerName: draft.signerName,
      signerPosition: draft.signerPosition,
      signerNip: '-',
      tteId: draft.status === 'SUDAH_TTE' ? `BSRE-${Date.now()}` : 'MENUNGGU-TTE-SRIKANDI',
      tteTimestamp: now,
      tteQrCodeContent: `SIMONCER|${capaCode}|${draft.letterNo}|${draft.facilityName}`,
      isVerifiedTTE: draft.status === 'SUDAH_TTE',
    },
    srikandiWorkflow: {
      srikandiDraftNo: draft.letterNo,
      srikandiStatus: draft.status === 'SUDAH_TTE' ? 'SUDAH_TTE' : 'PENGAJUAN_TTE',
      signedDocumentNo: draft.letterNo,
      signedDocumentDate: draft.letterDate,
      signedDocumentSubject: draft.hal,
      signedDocumentName: draft.signedTteFileName,
      adminName: approverName,
    },
    notifications: [],
    auditTrail: [
      {
        id: `LOG-DRAFT-ACC-${Date.now()}`,
        action: isClosed
          ? 'Draf Surat Closed Audit Disetujui (ACC) & Data Dikunci'
          : `Draf Surat Tindak Lanjut Disetujui (ACC) — ${findings.length} Temuan CAPA Terekam & Terkunci`,
        actor: approverName,
        role: draft.reviewerRole || 'Korektor / Pejabat Penelaah',
        timestamp: now,
        details: `Draf surat disusun oleh ${draft.createdByName}, dikoreksi & disetujui oleh ${approverName}. Data sarana (${draft.facilityName}) dan rincian temuan CAPA telah dikunci untuk proses TTE SRIKANDI.`,
        badgeType: 'success',
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export const DEFAULT_DRAFT_HEADER = {
  headerTitle: 'BALAI BESAR PENGAWAS OBAT DAN MAKANAN DI SEMARANG',
  headerLine1: 'Jl. Sukun Raya No. 41A Banyumanik Semarang 50264',
  headerLine2: 'Telp. 024 - 7612324 (ULPK), Fax : 024-7613633',
  headerLine3: 'Email : bpom_semarang@pom.go.id ; Website : www.pom.go.id',
};

export const DEFAULT_DRAFT_FOOTER = {
  footerText:
    '"Balai Besar Pengawas Obat dan Makanan di Semarang secara konsisten mengimplementasikan Reformasi Birokrasi, Sistem Manajemen POM Terintegrasi, dan Sistem Manajemen Anti Penyuapan untuk menerapkan core value BerAKHLAK, budaya kerja antikorupsi, serta birokrasi bersih dan melayani. Apabila mendapati adanya potensi gratifikasi, suap, maupun benturan kepentingan pada pegawai kami, silahkan melapor melalui nomor Lapor Kabalai di 08111841911, https://sangintegritas.pom.go.id/whistleblowing-system atau bbpomsmg.wbs@gmail.com."',
};

export async function downloadFollowUpDraftWord(draft: FollowUpLetterDraft): Promise<void> {
  const kritis = draft.findings.filter((f) => f.category === 'KRITIS');
  const mayor = draft.findings.filter((f) => f.category === 'MAYOR');
  const minor = draft.findings.filter((f) => f.category === 'MINOR');

  const escapeHtml = (str: string) =>
    (str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const fontSizePt = draft.fontSizePt ?? 12;

  const renderGroup = (title: string, items: FollowUpDraftFinding[]) => {
    if (items.length === 0) return '';
    return `
      <p class="MsoNormal" align="justify" style="margin:6pt 0 3pt 0;font-weight:bold;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${title} (${items.length} butir):</p>
      <ol style="margin:0 0 6pt 18pt;padding:0;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">
        ${items
          .map(
            (item) =>
              `<li align="justify" style="margin-bottom:3pt;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(item.description)}${
                item.clause ? ` <strong>(${escapeHtml(item.clause)})</strong>` : ''
              }</li>`
          )
          .join('')}
      </ol>
    `;
  };

  const appendixHtml =
    draft.requiresCapa && draft.findings.length > 0
      ? `
      <div style="page-break-before:always;"></div>
      <div style="text-align:right;font-size:10pt;margin-bottom:10px;">
        <strong>Lampiran</strong><br/>
        Surat Dinas ${escapeHtml(draft.signerPosition)}<br/>
        Nomor : ${escapeHtml(draft.letterNo || '(Menunggu Penomoran SRIKANDI)')}<br/>
        Tanggal : ${formatIndonesianDate(draft.letterDate)}
      </div>
      <h3 style="text-align:center;font-size:11pt;margin:10px 0;">
        FORMAT TINDAKAN PERBAIKAN DAN PENCEGAHAN (TPP / CAPA)<br/>
        EVALUASI CAPA INSPEKSI SARANA
      </h3>
      <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-bottom:10px;">
        <tr><td style="width:180px;">Nama Sarana</td><td>: <strong>${escapeHtml(draft.facilityName)}</strong></td></tr>
        <tr><td>Alamat</td><td>: ${escapeHtml(draft.facilityAddress)}</td></tr>
        <tr><td>Tujuan Pemeriksaan</td><td>: ${escapeHtml(draft.inspectionPurpose)}</td></tr>
        <tr><td>Tanggal Pemeriksaan</td><td>: ${formatIndonesianDate(draft.inspectionDate)}</td></tr>
      </table>
      <table style="width:100%;border-collapse:collapse;font-size:9pt;" border="1" cellpadding="5">
        <thead>
          <tr style="background-color:#e2e8f0;font-weight:bold;text-align:center;">
            <th>No</th>
            <th>Temuan dan Observasi</th>
            <th>Klasifikasi / Klausul</th>
            <th>Persyaratan</th>
            <th>Root Cause / GAP Analysis</th>
            <th>Tindakan Perbaikan &amp; Pencegahan (CAPA)</th>
            <th>Batas Waktu</th>
            <th>Penanggung Jawab</th>
            <th>Bukti Perbaikan</th>
          </tr>
        </thead>
        <tbody>
          ${draft.findings
            .map(
              (f, idx) => `
            <tr>
              <td style="text-align:center;">${idx + 1}</td>
              <td>${escapeHtml(f.description)}</td>
              <td style="text-align:center;">${escapeHtml(f.category)}<br/>(${escapeHtml(f.clause)})</td>
              <td>${escapeHtml(f.requirement || '-')}</td>
              <td></td>
              <td>CA:<br/><br/>PA:</td>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `
      : '';

  const headerTitle = draft.headerTitle ?? DEFAULT_DRAFT_HEADER.headerTitle;
  const headerLine1 = draft.headerLine1 ?? DEFAULT_DRAFT_HEADER.headerLine1;
  const headerLine2 = draft.headerLine2 ?? DEFAULT_DRAFT_HEADER.headerLine2;
  const headerLine3 = draft.headerLine3 ?? DEFAULT_DRAFT_HEADER.headerLine3;
  const footerText = draft.footerText ?? DEFAULT_DRAFT_FOOTER.footerText;
  const paperSize = draft.paperSize === 'F4' ? '215mm 330mm' : '210mm 297mm';

  const formatLinesAsJustifiedParagraphs = (text: string, indentPt = 14) =>
    text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map(
        (line) =>
          `<p class="MsoNormal" align="justify" style="margin:0 0 3pt ${indentPt}pt;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(line)}</p>`
      )
      .join('');

  const renderHeaderTitleStyled = (title: string) => {
    const upper = title.toUpperCase();
    if (upper.startsWith('BALAI BESAR ')) {
      const rest = title.slice('BALAI BESAR '.length);
      return `<span style="color:#004085;">BALAI BESAR </span><span style="color:#008542;">${escapeHtml(rest)}</span>`;
    }
    return `<span style="color:#004085;">${escapeHtml(title)}</span>`;
  };

  const headerHtml = draft.headerImageUrl
    ? `<div style="text-align:center;margin-bottom:10pt;"><img src="${draft.headerImageUrl}" width="620" style="width:16.4cm;max-width:16.4cm;height:auto;" /></div>`
    : `<div class="kop">
        <div class="kop-title">${renderHeaderTitleStyled(headerTitle)}</div>
        <div class="kop-sub">
          ${escapeHtml(headerLine1)}<br/>
          ${escapeHtml(headerLine2)}<br/>
          ${escapeHtml(headerLine3)}
        </div>
      </div>`;

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8" />
      <title>Draf Surat Tindak Lanjut - ${escapeHtml(draft.facilityName)}</title>
      <!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        @page Section1 {
          size: ${paperSize};
          margin: 2cm 2cm 2.5cm 2.5cm;
          mso-header-margin: 1cm;
          mso-footer-margin: 1cm;
          mso-paper-source: 0;
        }
        div.Section1 { page: Section1; }
        body, p, p.MsoNormal, li, li.MsoNormal, td, div {
          font-family: Arial, Helvetica, sans-serif;
          font-size: ${fontSizePt}pt;
          line-height: 115%;
          color: #111827;
        }
        body { margin: 0; padding: 0; }
        p, p.MsoNormal { margin: 0 0 6pt 0; text-align: justify; line-height: 115%; font-family: Arial, sans-serif; font-size: ${fontSizePt}pt; }
        li, li.MsoNormal { text-align: justify; line-height: 115%; margin-bottom: 3pt; font-family: Arial, sans-serif; font-size: ${fontSizePt}pt; }
        td p { margin: 0; }
        .kop { border-bottom: 3pt double #004085; padding-bottom: 6pt; margin-bottom: 12pt; text-align: center; }
        .kop-title { font-size: 13pt; font-weight: bold; letter-spacing: 0.3px; line-height: 115%; font-family: Arial, sans-serif; }
        .kop-sub { font-size: 9pt; color: #1e293b; line-height: 115%; margin-top: 2pt; font-family: Arial, sans-serif; }
        .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 8pt; }
        .meta-table td { vertical-align: top; padding: 1pt 2pt; line-height: 115%; font-family: Arial, sans-serif; font-size: ${fontSizePt}pt; }
        .wbk-box { margin-top: 8pt; font-size: 9.5pt; text-align: justify; color: #1e293b; line-height: 115%; font-family: Arial, sans-serif; }
      </style>
    </head>
    <body>
      <div class="Section1">
      ${headerHtml}

      <table class="meta-table" cellpadding="1" cellspacing="0" style="width:100%;border-collapse:collapse;margin-bottom:8pt;">
        <tr>
          <td style="width:65pt;white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Nomor</td>
          <td style="width:10pt;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td style="white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(draft.letterNo || '(Draf — Menunggu Penomoran SRIKANDI)')}</td>
          <td style="text-align:right;white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Semarang, ${formatIndonesianDate(draft.letterDate)}</td>
        </tr>
        <tr>
          <td style="white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Sifat</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td colspan="2" style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(draft.sifat)}</td>
        </tr>
        <tr>
          <td style="white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Lampiran</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td colspan="2" style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(draft.lampiran)}</td>
        </tr>
        <tr>
          <td style="white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Hal</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td colspan="2" style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;"><strong>${escapeHtml(draft.hal)}</strong></td>
        </tr>
      </table>

      <p class="MsoNormal" align="left" style="margin:6pt 0 8pt 0;text-align:left;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">
        Yth. Pemilik / Penanggung Jawab<br/>
        <strong>${escapeHtml(draft.facilityName)}</strong><br/>
        ${escapeHtml(draft.facilityAddress)}
      </p>

      <p class="MsoNormal" align="justify" style="margin:0 0 6pt 0;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">
        Berdasarkan Surat Tugas Kepala Balai Besar Pengawas Obat dan Makanan di Semarang Nomor:
        <strong>${escapeHtml(draft.suratTugasNo || '-')}</strong> tanggal
        <strong>${formatIndonesianDate(draft.suratTugasDate)}</strong>, telah dilakukan
        ${escapeHtml(draft.inspectionPurpose)} terhadap:
      </p>

      <table class="meta-table" cellpadding="1" cellspacing="0" style="margin-left:14pt;margin-bottom:8pt;border-collapse:collapse;">
        <tr>
          <td style="width:125pt;white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Nama Sarana</td>
          <td style="width:10pt;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;"><strong>${escapeHtml(draft.facilityName)}</strong></td>
        </tr>
        <tr>
          <td style="white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Alamat</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(draft.facilityAddress)}</td>
        </tr>
        <tr>
          <td style="white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Penanggung Jawab</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(draft.picName)}</td>
        </tr>
        <tr>
          <td style="white-space:nowrap;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Tanggal Pemeriksaan</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">:</td>
          <td style="font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${formatIndonesianDate(draft.inspectionDate)}${draft.inspectionEndDate && draft.inspectionEndDate !== draft.inspectionDate ? ` s.d. ${formatIndonesianDate(draft.inspectionEndDate)}` : ''}</td>
        </tr>
      </table>

      <p class="MsoNormal" align="justify" style="margin:0 0 6pt 0;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">${escapeHtml(draft.introParagraph)}</p>

      ${renderGroup('Temuan Kritikal', kritis)}
      ${renderGroup('Temuan Mayor', mayor)}
      ${renderGroup('Temuan Minor', minor)}

      ${
        draft.legalBasisText.trim()
          ? `<p class="MsoNormal" align="justify" style="margin:6pt 0 3pt 0;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;"><strong>Hal tersebut di atas tidak sesuai dengan / mengacu pada ketentuan:</strong></p>
             ${formatLinesAsJustifiedParagraphs(draft.legalBasisText, 14)}`
          : ''
      }

      ${
        draft.instructionsText.trim()
          ? `<p class="MsoNormal" align="justify" style="margin:6pt 0 3pt 0;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;"><strong>Sehubungan dengan hal tersebut di atas, Saudara diminta untuk:</strong></p>
             ${formatLinesAsJustifiedParagraphs(draft.instructionsText, 14)}`
          : ''
      }

      <p class="MsoNormal" align="justify" style="margin:6pt 0 6pt 0;text-align:justify;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">Demikian kami sampaikan, atas perhatian dan kerja samanya diucapkan terima kasih.</p>

      ${
        footerText.trim()
          ? `<p class="MsoNormal" align="justify" style="margin-top:8pt;font-size:9.5pt;text-align:justify;color:#1e293b;line-height:115%;font-family:Arial,sans-serif;">${escapeHtml(footerText)}</p>`
          : ''
      }

      <table style="width:100%;border-collapse:collapse;margin-top:16pt;">
        <tr>
          <td style="width:52%;"></td>
          <td style="width:48%;vertical-align:top;text-align:left;line-height:115%;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;">
            ${escapeHtml(draft.signerPosition)},<br/><br/>
            <span style="font-family:monospace;color:#475569;">\${ttd_pengirim}</span><br/><br/>
            <strong>${escapeHtml(draft.signerName)}</strong>
          </td>
        </tr>
      </table>

      ${
        draft.tembusanText.trim()
          ? `<div style="margin-top:14pt;">
               <p class="MsoNormal" align="left" style="margin:0 0 3pt 0;text-align:left;font-family:Arial,sans-serif;font-size:${fontSizePt}pt;"><strong>Tembusan:</strong></p>
               ${formatLinesAsJustifiedParagraphs(draft.tembusanText, 14)}
             </div>`
          : ''
      }

      ${
        draft.footerImageUrl
          ? `<div style="margin-top:14pt;text-align:center;"><img src="${draft.footerImageUrl}" width="620" style="width:16.4cm;max-width:16.4cm;height:auto;" /></div>`
          : ''
      }

      ${appendixHtml}
      </div>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (draft.facilityName || 'Sarana').replace(/[^a-zA-Z0-9_-]/g, '_');
  link.href = url;
  link.download = `Draf_Surat_TL_${safeName}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
