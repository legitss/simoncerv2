import { FollowUpLetterDraft } from '../types';
import { getTemplateById } from './followUpDraftTemplates';

const DRAFTS_STORAGE_KEY = 'simoncer_followup_drafts_v1';

const INITIAL_DRAFTS: FollowUpLetterDraft[] = (() => {
  const panganTpl = getTemplateById('DISTRIBUSI_PANGAN');
  const apotekTpl = getTemplateById('APOTEK_FASYANKES');
  const now = new Date().toISOString();

  return [
    {
      id: 'DRAFT-LUWES-01',
      templateId: 'DISTRIBUSI_PANGAN',
      status: 'MENUNGGU_KOREKSI',
      isLocked: false,
      letterNo: 'T-PW.04.02.27B.11.26.2112',
      letterDate: '2026-11-10',
      sifat: 'Biasa',
      lampiran: panganTpl.lampiran,
      hal: panganTpl.hal,
      suratTugasNo: 'PW.04.02.27B.10.26.1531',
      suratTugasDate: '2026-10-27',
      facilityName: 'Swalayan Luwes Ungaran',
      facilityType: 'Sarana Distribusi',
      facilityAddress: 'Jl. Brigjend Sudiarto No. 3, Ungaran, Kabupaten Semarang',
      licenseNo: 'NIB-022010293847',
      picName: 'Yunita Hermawati / Mutia Rahardian',
      picPhone: '081228114455',
      picEmail: 'qa@luwesungaran.co.id',
      inspectionDate: '2026-11-09',
      inspectionEndDate: '2026-11-09',
      inspectionPurpose: 'Pemeriksaan Rutin',
      requiresCapa: true,
      introParagraph: panganTpl.introParagraph,
      findings: panganTpl.defaultFindings,
      legalBasisText: panganTpl.legalBasisText,
      instructionsText: panganTpl.instructionsText,
      deadlineDays: 30,
      tembusanText: panganTpl.tembusanText,
      signerPosition: 'Plt. Kepala Balai Besar POM di Semarang',
      signerName: 'Dewi Marya Achmad, S.Far., Apt',
      createdById: 'USR-PETUGAS-1',
      createdByName: 'apt. Bambang Wicaksono, M.Biomed',
      createdAt: now,
      updatedAt: now,
      reviewerId: 'USR-SUPERVISOR-1',
      reviewerName: 'Dr. apt. Hendrawan Kusuma, M.Si',
      reviewerRole: 'Supervisor / Ketua Tim',
      reviewHistory: [
        {
          id: 'REV-1',
          action: 'Draf Diajukan untuk Koreksi',
          actor: 'apt. Bambang Wicaksono, M.Biomed',
          role: 'Petugas Pemeriksa',
          timestamp: now,
          notes: 'Mohon koreksi draf Surat Tindak Lanjut hasil pemeriksaan Swalayan Luwes Ungaran sebelum diajukan TTE SRIKANDI.',
        },
      ],
    },
    {
      id: 'DRAFT-MULYA-02',
      templateId: 'APOTEK_FASYANKES',
      status: 'DRAFT',
      isLocked: false,
      letterNo: 'T-PW.01.10.27B.11.26.2123',
      letterDate: '2026-11-11',
      sifat: 'Biasa',
      lampiran: apotekTpl.lampiran,
      hal: apotekTpl.hal,
      suratTugasNo: 'PW.01.10.27B.10.26.1557',
      suratTugasDate: '2026-10-28',
      facilityName: 'Apotek Mulya Farma',
      facilityType: 'Apotek',
      facilityAddress: 'Jl. Sudimoro 26 Gribig, Gebog, Muneng, Kabupaten Kudus',
      licenseNo: 'SIA-449.1/0128/2024',
      picName: 'apt. Rina Puspitasari, S.Farm',
      picPhone: '085640112233',
      picEmail: 'mulyafarma.kudus@gmail.com',
      inspectionDate: '2026-11-09',
      inspectionEndDate: '2026-11-09',
      inspectionPurpose: 'Pemeriksaan Sarana Pelayanan Kefarmasian',
      requiresCapa: true,
      introParagraph: apotekTpl.introParagraph,
      findings: apotekTpl.defaultFindings,
      legalBasisText: apotekTpl.legalBasisText,
      instructionsText: apotekTpl.instructionsText,
      deadlineDays: 21,
      tembusanText: apotekTpl.tembusanText,
      signerPosition: 'Plt. Kepala Balai Besar POM di Semarang',
      signerName: 'Dewi Marya Achmad, S.Far., Apt',
      createdById: 'USR-PETUGAS-2',
      createdByName: 'apt. Eko Prasetyo, M.Farm',
      createdAt: now,
      updatedAt: now,
      reviewerId: 'USR-ADMIN-1',
      reviewerName: 'Admin Balai BBPOM Semarang',
      reviewerRole: 'Admin / Penelaah',
      reviewHistory: [
        {
          id: 'REV-2',
          action: 'Draf Awal Dibuat',
          actor: 'apt. Eko Prasetyo, M.Farm',
          role: 'Petugas Pemeriksa',
          timestamp: now,
        },
      ],
    },
  ];
})();

export function loadFollowUpDrafts(): FollowUpLetterDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) {
      saveFollowUpDrafts(INITIAL_DRAFTS);
      return INITIAL_DRAFTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_DRAFTS;
    }
    return parsed;
  } catch (err) {
    console.error('Failed to load follow-up drafts:', err);
    return INITIAL_DRAFTS;
  }
}

export function saveFollowUpDrafts(drafts: FollowUpLetterDraft[]): void {
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
  } catch (err) {
    console.error('Failed to save follow-up drafts:', err);
  }
}
