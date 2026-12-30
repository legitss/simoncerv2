import React, { useState, useMemo, useEffect } from 'react';
import {
  FollowUpLetterDraft,
  FollowUpDraftTemplateId,
  FollowUpDraftFinding,
  InspectionSession,
  UserRole,
  AuthAccount,
  FindingCategory,
} from '../types';
import {
  FOLLOW_UP_TEMPLATES,
  getTemplateById,
  getDraftStatusLabel,
  buildInspectionFromApprovedDraft,
  downloadFollowUpDraftWord,
  DEFAULT_DRAFT_HEADER,
  DEFAULT_DRAFT_FOOTER,
} from '../utils/followUpDraftTemplates';
import { loadFollowUpDrafts, saveFollowUpDrafts } from '../utils/draftStorage';
import { getStoredAccounts } from '../utils/auth';
import { formatIndonesianDate, formatIndonesianDateTime } from '../utils/date';
import {
  X,
  ArrowLeft,
  FileText,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  Lock,
  Unlock,
  Download,
  AlertTriangle,
  UserCheck,
  Building2,
  ClipboardList,
  RotateCcw,
  Eye,
  ShieldCheck,
  Sparkles,
  FileCheck2,
  MessageSquare,
  History,
  Image as ImageIcon,
  Upload,
} from 'lucide-react';

interface FollowUpDraftWorkspaceProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  currentUser: AuthAccount | null;
  onCreateOrUpdateInspectionFromDraft: (inspection: InspectionSession, isNew: boolean) => void;
  onOpenInspectionById?: (inspectionId: string) => void;
}

const FACILITY_TYPES: InspectionSession['facility']['type'][] = [
  'Sarana Distribusi',
  'Pedagang Besar Farmasi (PBF)',
  'Apotek',
  'Industri Farmasi',
  'Industri Pangan Olahan',
  'Sarana Produksi Pangan',
  'Industri Kosmetika',
  'Industri Kosmetik Golongan A',
  'Rumah Sakit',
  'Klinik',
  'Puskesmas',
  'Gudang Farmasi Kesehatan',
];

export const FollowUpDraftWorkspace: React.FC<FollowUpDraftWorkspaceProps> = ({
  isOpen,
  onClose,
  currentRole,
  currentUser,
  onCreateOrUpdateInspectionFromDraft,
  onOpenInspectionById,
}) => {
  const [drafts, setDrafts] = useState<FollowUpLetterDraft[]>(() => loadFollowUpDrafts());
  const [selectedDraftId, setSelectedDraftId] = useState<string>(() => {
    const initial = loadFollowUpDrafts();
    return initial[0]?.id || '';
  });
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [correctionInput, setCorrectionInput] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(
    null
  );
  const [mobilePane, setMobilePane] = useState<'FORM' | 'PREVIEW'>('FORM');
  const [previewZoom, setPreviewZoom] = useState<number>(0.72);

  // Available internal accounts for Korektor dropdown
  const reviewerCandidates = useMemo(() => {
    const accounts = getStoredAccounts().filter(
      (a) => a.role === 'SUPERVISOR' || a.role === 'ADMIN' || a.role === 'PETUGAS_EVALUATOR'
    );
    return accounts;
  }, [isOpen]);

  useEffect(() => {
    saveFollowUpDrafts(drafts);
  }, [drafts]);

  const selectedDraft = useMemo(
    () => drafts.find((d) => d.id === selectedDraftId) || drafts[0] || null,
    [drafts, selectedDraftId]
  );

  const filteredDrafts = useMemo(() => {
    if (statusFilter === 'ALL') return drafts;
    return drafts.filter((d) => d.status === statusFilter);
  }, [drafts, statusFilter]);

  if (!isOpen) return null;

  const showNotice = (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setFeedbackBanner({ text, type });
    setTimeout(() => setFeedbackBanner(null), 5000);
  };

  const actorName = currentUser?.name || (currentRole === 'ADMIN' ? 'Admin Balai' : currentRole === 'SUPERVISOR' ? 'Supervisor Balai' : 'Petugas Pemeriksa');

  const handleCreateNewDraft = (templateId: FollowUpDraftTemplateId = 'DISTRIBUSI_PANGAN') => {
    const tpl = getTemplateById(templateId);
    const now = new Date().toISOString();
    const today = now.split('T')[0];
    const defaultReviewer = reviewerCandidates.find((a) => a.role === 'SUPERVISOR') || reviewerCandidates[0];

    const newDraft: FollowUpLetterDraft = {
      id: `DRAFT-${Date.now()}`,
      templateId: tpl.id,
      status: 'DRAFT',
      isLocked: false,
      letterNo: '',
      letterDate: today,
      sifat: 'Biasa',
      lampiran: tpl.lampiran,
      hal: tpl.hal,
      suratTugasNo: '',
      suratTugasDate: today,
      facilityName: '',
      facilityType: tpl.facilityType,
      facilityAddress: '',
      licenseNo: '',
      picName: '',
      picPhone: '',
      picEmail: '',
      inspectionDate: today,
      inspectionEndDate: today,
      inspectionPurpose: tpl.inspectionPurpose,
      requiresCapa: tpl.requiresCapa,
      introParagraph: tpl.introParagraph,
      findings: tpl.defaultFindings.map((f, idx) => ({
        ...f,
        id: `FND-${Date.now()}-${idx + 1}`,
      })),
      legalBasisText: tpl.legalBasisText,
      instructionsText: tpl.instructionsText,
      deadlineDays: tpl.deadlineDays,
      tembusanText: tpl.tembusanText,
      signerPosition: 'Plt. Kepala Balai Besar POM di Semarang',
      signerName: 'Dewi Marya Achmad, S.Far., Apt',
      createdById: currentUser?.id || 'USR-CURRENT',
      createdByName: actorName,
      createdAt: now,
      updatedAt: now,
      reviewerId: defaultReviewer?.id || 'USR-SUPERVISOR-1',
      reviewerName: defaultReviewer?.name || 'Supervisor / Ketua Tim',
      reviewerRole: defaultReviewer?.role || 'SUPERVISOR',
      reviewHistory: [
        {
          id: `REV-${Date.now()}`,
          action: 'Draf Surat Baru Dibuat',
          actor: actorName,
          role: currentRole,
          timestamp: now,
          notes: `Menggunakan template ${tpl.label}`,
        },
      ],
    };

    setDrafts((prev) => [newDraft, ...prev]);
    setSelectedDraftId(newDraft.id);
    setCorrectionInput('');
    showNotice(`Draf surat baru dengan template "${tpl.label}" telah dibuat.`, 'info');
  };

  const updateSelectedDraft = (patch: Partial<FollowUpLetterDraft>) => {
    if (!selectedDraft) return;
    if (selectedDraft.isLocked) {
      showNotice('Draf ini sudah di-ACC dan dikunci untuk TTE. Data sarana & CAPA tidak dapat diubah lagi.', 'warning');
      return;
    }
    const now = new Date().toISOString();
    setDrafts((prev) =>
      prev.map((d) => (d.id === selectedDraft.id ? { ...d, ...patch, updatedAt: now } : d))
    );
  };

  // Header & Footer dapat diganti-ganti kapan saja (tidak mengubah data inti sarana/temuan CAPA)
  const updateHeaderFooter = (patch: Partial<FollowUpLetterDraft>) => {
    if (!selectedDraft) return;
    const now = new Date().toISOString();
    setDrafts((prev) =>
      prev.map((d) => (d.id === selectedDraft.id ? { ...d, ...patch, updatedAt: now } : d))
    );
  };

  const handleHeaderFooterImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'headerImageUrl' | 'footerImageUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateHeaderFooter({ [field]: reader.result });
        showNotice(
          field === 'headerImageUrl'
            ? 'Gambar Header / Kop Surat berhasil diganti.'
            : 'Gambar Footer surat berhasil diganti.',
          'success'
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyTemplate = (templateId: FollowUpDraftTemplateId) => {
    if (!selectedDraft || selectedDraft.isLocked) return;
    const tpl = getTemplateById(templateId);
    updateSelectedDraft({
      templateId: tpl.id,
      facilityType: tpl.facilityType,
      hal: tpl.hal,
      lampiran: tpl.lampiran,
      requiresCapa: tpl.requiresCapa,
      deadlineDays: tpl.deadlineDays,
      inspectionPurpose: tpl.inspectionPurpose,
      introParagraph: tpl.introParagraph,
      legalBasisText: tpl.legalBasisText,
      instructionsText: tpl.instructionsText,
      tembusanText: tpl.tembusanText,
      findings: tpl.defaultFindings.map((f, idx) => ({
        ...f,
        id: `FND-${Date.now()}-${idx + 1}`,
      })),
    });
    showNotice(`Template "${tpl.label}" diterapkan ke draf.`, 'info');
  };

  const handleAddFinding = (category: FindingCategory = 'MINOR') => {
    if (!selectedDraft || selectedDraft.isLocked) return;
    const newItem: FollowUpDraftFinding = {
      id: `FND-${Date.now()}`,
      category,
      clause: '',
      description: '',
      requirement: '',
    };
    updateSelectedDraft({
      requiresCapa: true,
      lampiran: '1 (satu) berkas',
      findings: [...selectedDraft.findings, newItem],
    });
  };

  const handleUpdateFinding = (id: string, patch: Partial<FollowUpDraftFinding>) => {
    if (!selectedDraft || selectedDraft.isLocked) return;
    updateSelectedDraft({
      findings: selectedDraft.findings.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    });
  };

  const handleRemoveFinding = (id: string) => {
    if (!selectedDraft || selectedDraft.isLocked) return;
    updateSelectedDraft({
      findings: selectedDraft.findings.filter((f) => f.id !== id),
    });
  };

  const handleSubmitForReview = () => {
    if (!selectedDraft || selectedDraft.isLocked) return;
    if (!selectedDraft.facilityName.trim()) {
      showNotice('Mohon isi Nama Sarana terlebih dahulu sebelum mengajukan koreksi.', 'warning');
      return;
    }
    if (!selectedDraft.reviewerId) {
      showNotice('Mohon pilih Korektor / Pejabat Penelaah terlebih dahulu.', 'warning');
      return;
    }

    const now = new Date().toISOString();
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === selectedDraft.id
          ? {
              ...d,
              status: 'MENUNGGU_KOREKSI',
              updatedAt: now,
              reviewHistory: [
                {
                  id: `REV-${Date.now()}`,
                  action: 'Diajukan ke Korektor untuk Penelaahan',
                  actor: actorName,
                  role: currentRole,
                  timestamp: now,
                  notes: `Ditujukan kepada ${selectedDraft.reviewerName}`,
                },
                ...d.reviewHistory,
              ],
            }
          : d
      )
    );
    showNotice(`Draf berhasil diajukan ke Korektor (${selectedDraft.reviewerName})!`, 'success');
  };

  const handleReturnForRevision = () => {
    if (!selectedDraft || selectedDraft.isLocked) return;
    const note = correctionInput.trim() || 'Mohon periksa kembali redaksi temuan dan dasar hukum pada draf surat.';
    const now = new Date().toISOString();

    setDrafts((prev) =>
      prev.map((d) =>
        d.id === selectedDraft.id
          ? {
              ...d,
              status: 'PERLU_REVISI_DRAF',
              correctionNotes: note,
              updatedAt: now,
              reviewHistory: [
                {
                  id: `REV-${Date.now()}`,
                  action: 'Dikembalikan untuk Revisi Draf',
                  actor: actorName,
                  role: currentRole,
                  timestamp: now,
                  notes: note,
                },
                ...d.reviewHistory,
              ],
            }
          : d
      )
    );
    setCorrectionInput('');
    showNotice('Draf dikembalikan ke penyusun beserta catatan koreksi.', 'info');
  };

  const handleApproveAndLockDraft = () => {
    if (!selectedDraft) return;
    if (!selectedDraft.facilityName.trim()) {
      showNotice('Nama Sarana wajib diisi sebelum ACC & Kunci Data.', 'warning');
      return;
    }

    const now = new Date().toISOString();
    const isNewInspection = !selectedDraft.linkedInspectionId;
    const updatedDraftBase: FollowUpLetterDraft = {
      ...selectedDraft,
      status: 'DISETUJUI_UNTUK_TTE',
      isLocked: true,
      lockedAt: now,
      approvedBy: actorName,
      approvedAt: now,
      correctionNotes: correctionInput.trim() || selectedDraft.correctionNotes,
      updatedAt: now,
    };

    const createdInspection = buildInspectionFromApprovedDraft(updatedDraftBase, actorName);

    const finalizedDraft: FollowUpLetterDraft = {
      ...updatedDraftBase,
      linkedInspectionId: createdInspection.id,
      linkedCapaCode: createdInspection.capaCode,
      reviewHistory: [
        {
          id: `REV-${Date.now()}`,
          action: 'ACC Disetujui untuk TTE & Data Terkunci',
          actor: actorName,
          role: currentRole,
          timestamp: now,
          notes: `Sesi CAPA (${createdInspection.capaCode}) dengan ${createdInspection.findings.length} butir temuan otomatis terekam & terkunci.`,
        },
        ...selectedDraft.reviewHistory,
      ],
    };

    setDrafts((prev) => prev.map((d) => (d.id === finalizedDraft.id ? finalizedDraft : d)));
    onCreateOrUpdateInspectionFromDraft(createdInspection, isNewInspection);
    setCorrectionInput('');
    showNotice(
      `Draf DISETUJUI (ACC) & TERKUNCI! Tagihan CAPA (${createdInspection.capaCode}) dengan ${createdInspection.findings.length} temuan otomatis terekam di SIMONCER.`,
      'success'
    );
  };

  const handleMarkAsSignedTte = () => {
    if (!selectedDraft) return;
    const now = new Date().toISOString();
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === selectedDraft.id
          ? {
              ...d,
              status: 'SUDAH_TTE',
              signedTteUploadedAt: now,
              updatedAt: now,
              reviewHistory: [
                {
                  id: `REV-${Date.now()}`,
                  action: 'Ditandai Sudah TTE SRIKANDI',
                  actor: actorName,
                  role: currentRole,
                  timestamp: now,
                  notes: 'Naskah surat tindak lanjut telah ditandatangani elektronik melalui SRIKANDI.',
                },
                ...d.reviewHistory,
              ],
            }
          : d
      )
    );
    showNotice('Status draf diperbarui menjadi SUDAH TTE SRIKANDI.', 'success');
  };

  const handleDeleteDraft = (draftId: string) => {
    const target = drafts.find((d) => d.id === draftId);
    if (target?.isLocked) {
      showNotice('Draf yang sudah di-ACC & terkunci tidak dapat dihapus dari sini.', 'warning');
      return;
    }
    const next = drafts.filter((d) => d.id !== draftId);
    setDrafts(next);
    if (selectedDraftId === draftId) {
      setSelectedDraftId(next[0]?.id || '');
    }
    showNotice('Draf surat telah dihapus.', 'info');
  };

  const isLocked = Boolean(selectedDraft?.isLocked);
  const kritisList = selectedDraft?.findings.filter((f) => f.category === 'KRITIS') || [];
  const mayorList = selectedDraft?.findings.filter((f) => f.category === 'MAYOR') || [];
  const minorList = selectedDraft?.findings.filter((f) => f.category === 'MINOR') || [];

  return (
    <div className="fixed inset-0 z-60 bg-slate-100 flex flex-col w-screen h-screen overflow-hidden animate-in fade-in duration-150">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Kembali</span>
          </button>
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm sm:text-base font-extrabold text-[#1e3a5f] truncate">
                Penyusunan Draf Surat Tindak Lanjut &amp; Alur Koreksi (Pra-TTE)
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                Terhubung Tagihan CAPA
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              Susun draf surat dari template resmi BBPOM → Tunjuk Korektor → ACC &amp; Kunci Data → Otomatis muncul di Daftar Sesi CAPA &amp; siap TTE SRIKANDI.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleCreateNewDraft('DISTRIBUSI_PANGAN')}
            className="px-3 py-2 bg-[#2e856e] hover:bg-[#256d5a] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Draf Baru</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`px-5 py-2.5 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 shrink-0 ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-600 text-white'
              : feedbackBanner.type === 'warning'
              ? 'bg-amber-500 text-white'
              : 'bg-[#243b55] text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="p-1 rounded hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main 3-Column Body: Draft List (Left) | Form & Workflow (Center) | Live Letter Preview (Right) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Column 1: Draft List Sidebar */}
        <aside className="w-72 bg-white border-r border-slate-200 flex-col shrink-0 hidden md:flex">
          <div className="p-3 border-b border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#1e3a5f] uppercase tracking-wider">
                Daftar Draf Surat ({filteredDrafts.length})
              </span>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
            >
              <option value="ALL">Semua Status ({drafts.length})</option>
              <option value="DRAFT">Draf Awal</option>
              <option value="MENUNGGU_KOREKSI">Menunggu Koreksi</option>
              <option value="PERLU_REVISI_DRAF">Perlu Revisi</option>
              <option value="DISETUJUI_UNTUK_TTE">ACC &amp; Terkunci (Siap TTE)</option>
              <option value="SUDAH_TTE">Sudah TTE</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {filteredDrafts.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Belum ada draf pada filter ini.
              </div>
            ) : (
              filteredDrafts.map((d) => {
                const badge = getDraftStatusLabel(d.status);
                const isActive = selectedDraft?.id === d.id;
                return (
                  <div
                    key={d.id}
                    onClick={() => {
                      setSelectedDraftId(d.id);
                      setCorrectionInput('');
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1.5 ${
                      isActive
                        ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500/30 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {badge.label}
                      </span>
                      {d.isLocked ? (
                        <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" title="Data Terkunci (ACC)" />
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDraft(d.id);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Hapus draf"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                      {d.facilityName || '(Sarana Belum Diisi)'}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {d.hal} • {d.findings.length} Temuan
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                      <span className="truncate">Korektor: {d.reviewerName}</span>
                      {d.linkedCapaCode && (
                        <span className="font-mono font-bold text-emerald-700 shrink-0">{d.linkedCapaCode}</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Center + Right Workspace */}
        {!selectedDraft ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <FileText className="w-12 h-12 text-slate-300" />
            <h3 className="text-base font-bold text-slate-700">Belum Ada Draf Surat Dipilih</h3>
            <button
              type="button"
              onClick={() => handleCreateNewDraft('DISTRIBUSI_PANGAN')}
              className="px-4 py-2 bg-[#2e856e] text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              + Buat Draf Surat Tindak Lanjut Baru
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Mobile Pane Switcher */}
            <div className="lg:hidden flex border-b border-slate-200 bg-white px-4 py-2 gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobilePane('FORM')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${
                  mobilePane === 'FORM' ? 'bg-[#243b55] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Editor Draf &amp; Koreksi
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('PREVIEW')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${
                  mobilePane === 'PREVIEW' ? 'bg-[#243b55] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Pratinjau Surat Resmi
              </button>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              {/* CENTER PANE: FORM EDITOR & WORKFLOW (7 cols) */}
              <div
                className={`lg:col-span-6 xl:col-span-6 overflow-y-auto p-4 sm:p-5 space-y-5 bg-slate-50 border-r border-slate-200 ${
                  mobilePane === 'FORM' ? 'block' : 'hidden lg:block'
                }`}
              >
                {/* Lock Status Banner when ACC */}
                {isLocked && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 shadow-xs space-y-2">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          <Lock className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xs sm:text-sm font-extrabold text-emerald-950">
                            Data Sarana &amp; Temuan CAPA Terkunci (Disetujui / ACC untuk TTE)
                          </h3>
                          <p className="text-[11px] text-emerald-800">
                            Disetujui oleh <strong>{selectedDraft.approvedBy}</strong> pada{' '}
                            {formatIndonesianDateTime(selectedDraft.approvedAt)}. Data tidak dapat diubah agar sinkron dengan naskah TTE SRIKANDI.
                          </p>
                        </div>
                      </div>
                      {selectedDraft.linkedCapaCode && (
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-white text-emerald-800 border border-emerald-300">
                            {selectedDraft.linkedCapaCode}
                          </span>
                          {selectedDraft.linkedInspectionId && onOpenInspectionById && (
                            <button
                              type="button"
                              onClick={() => onOpenInspectionById(selectedDraft.linkedInspectionId!)}
                              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Buka Sesi CAPA</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Revision Note Alert if returned */}
                {selectedDraft.status === 'PERLU_REVISI_DRAF' && selectedDraft.correctionNotes && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-rose-900 space-y-1">
                      <div className="font-extrabold">Catatan Koreksi dari Penelaah:</div>
                      <p className="leading-relaxed">{selectedDraft.correctionNotes}</p>
                    </div>
                  </div>
                )}

                {/* Section 1: Template Selector */}
                <section className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-extrabold text-[#1e3a5f] flex items-center gap-1.5 uppercase tracking-wide">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span>1. Template Resmi Surat BBPOM di Semarang</span>
                    </h2>
                    {isLocked && (
                      <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Terkunci
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FOLLOW_UP_TEMPLATES.map((tpl) => {
                      const active = selectedDraft.templateId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          disabled={isLocked}
                          onClick={() => handleApplyTemplate(tpl.id)}
                          className={`text-left p-2.5 rounded-xl border transition-all text-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                            active
                              ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/30 text-emerald-950'
                              : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          <div className="font-bold line-clamp-1">{tpl.label}</div>
                          <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{tpl.shortDesc}</div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Section 2: Metadata Surat & Surat Tugas */}
                <section className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
                  <h2 className="text-xs font-extrabold text-[#1e3a5f] flex items-center gap-1.5 uppercase tracking-wide">
                    <FileCheck2 className="w-4 h-4 text-blue-600" />
                    <span>2. Identitas Surat &amp; Surat Tugas</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Nomor Draf / Nomor Surat (Opsional Pra-TTE)
                      </label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.letterNo}
                        onChange={(e) => updateSelectedDraft({ letterNo: e.target.value })}
                        placeholder="Contoh: T-PW.04.02.27B.11.26.2112"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tanggal Surat</label>
                      <input
                        type="date"
                        disabled={isLocked}
                        value={selectedDraft.letterDate}
                        onChange={(e) => updateSelectedDraft({ letterDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Hal / Perihal Surat</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.hal}
                        onChange={(e) => updateSelectedDraft({ hal: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Batas Waktu CAPA (Hari Kerja)
                      </label>
                      <select
                        disabled={isLocked}
                        value={selectedDraft.deadlineDays}
                        onChange={(e) => updateSelectedDraft({ deadlineDays: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      >
                        <option value={14}>14 Hari Kerja</option>
                        <option value={20}>20 Hari Kerja (CPOB / Industri)</option>
                        <option value={21}>21 Hari Kerja (Peringatan Keras PBF/Apotek)</option>
                        <option value={30}>30 Hari Kerja (Distribusi Pangan / SMKPO)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nomor Surat Tugas</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.suratTugasNo}
                        onChange={(e) => updateSelectedDraft({ suratTugasNo: e.target.value })}
                        placeholder="Contoh: PW.04.02.27B.10.26.1531"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tanggal Surat Tugas</label>
                      <input
                        type="date"
                        disabled={isLocked}
                        value={selectedDraft.suratTugasDate}
                        onChange={(e) => updateSelectedDraft({ suratTugasDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      />
                    </div>
                  </div>
                </section>

                {/* Section 3: Data Sarana & Pemeriksaan */}
                <section className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-extrabold text-[#1e3a5f] flex items-center gap-1.5 uppercase tracking-wide">
                      <Building2 className="w-4 h-4 text-indigo-600" />
                      <span>3. Informasi Sarana &amp; Pemeriksaan</span>
                    </h2>
                    {isLocked && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Sarana Terkunci
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Sarana *</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.facilityName}
                        onChange={(e) => updateSelectedDraft({ facilityName: e.target.value })}
                        placeholder="Contoh: Swalayan Luwes Ungaran"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Komoditi / Jenis Sarana</label>
                      <select
                        disabled={isLocked}
                        value={selectedDraft.facilityType}
                        onChange={(e) =>
                          updateSelectedDraft({ facilityType: e.target.value as InspectionSession['facility']['type'] })
                        }
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      >
                        {FACILITY_TYPES.map((ft) => (
                          <option key={ft} value={ft}>
                            {ft}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Alamat Sarana</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.facilityAddress}
                        onChange={(e) => updateSelectedDraft({ facilityAddress: e.target.value })}
                        placeholder="Alamat lengkap sarana..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Pemilik / Penanggung Jawab (PIC)</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.picName}
                        onChange={(e) => updateSelectedDraft({ picName: e.target.value })}
                        placeholder="Nama pimpinan / APJ"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tanggal Pemeriksaan</label>
                      <input
                        type="date"
                        disabled={isLocked}
                        value={selectedDraft.inspectionDate}
                        onChange={(e) => updateSelectedDraft({ inspectionDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">No. WhatsApp PIC (Notifikasi)</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.picPhone}
                        onChange={(e) => updateSelectedDraft({ picPhone: e.target.value })}
                        placeholder="0812..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email PIC Sarana</label>
                      <input
                        type="email"
                        disabled={isLocked}
                        value={selectedDraft.picEmail}
                        onChange={(e) => updateSelectedDraft({ picEmail: e.target.value })}
                        placeholder="qa@sarana.co.id"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      />
                    </div>
                  </div>
                </section>

                {/* Section 4: Daftar Temuan (Otomatis Jadi Tagihan CAPA) */}
                <section className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="text-xs font-extrabold text-[#1e3a5f] flex items-center gap-1.5 uppercase tracking-wide">
                        <ClipboardList className="w-4 h-4 text-amber-600" />
                        <span>4. Daftar Temuan Pemeriksaan (Otomatis Terekam sebagai CAPA)</span>
                      </h2>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Kritis: <strong>{kritisList.length}</strong> • Mayor: <strong>{mayorList.length}</strong> • Minor:{' '}
                        <strong>{minorList.length}</strong>
                      </p>
                    </div>
                    {!isLocked && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleAddFinding('KRITIS')}
                          className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                        >
                          + Kritis
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddFinding('MAYOR')}
                          className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold cursor-pointer"
                        >
                          + Mayor
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddFinding('MINOR')}
                          className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-[11px] font-bold cursor-pointer"
                        >
                          + Minor
                        </button>
                      </div>
                    )}
                  </div>

                  {selectedDraft.findings.length === 0 ? (
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-800 text-center">
                      Tidak ada butir temuan (Surat Pembinaan / Closed Audit). Jika ada temuan, klik tombol + Kritis / + Mayor / + Minor di atas.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedDraft.findings.map((f, idx) => (
                        <div
                          key={f.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-600">#{idx + 1}</span>
                              <select
                                disabled={isLocked}
                                value={f.category}
                                onChange={(e) =>
                                  handleUpdateFinding(f.id, { category: e.target.value as FindingCategory })
                                }
                                className={`px-2 py-0.5 rounded-lg font-extrabold text-[11px] border ${
                                  f.category === 'KRITIS'
                                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                                    : f.category === 'MAYOR'
                                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                                    : 'bg-sky-100 text-sky-900 border-sky-300'
                                }`}
                              >
                                <option value="KRITIS">KRITIS</option>
                                <option value="MAYOR">MAYOR</option>
                                <option value="MINOR">MINOR</option>
                              </select>
                              <input
                                type="text"
                                disabled={isLocked}
                                value={f.clause}
                                onChange={(e) => handleUpdateFinding(f.id, { clause: e.target.value })}
                                placeholder="Kode/Klausul (misal: B.3.Minor)"
                                className="px-2 py-1 bg-white border border-slate-300 rounded-lg text-[11px] font-mono w-44 disabled:bg-slate-100"
                              />
                            </div>
                            {!isLocked && (
                              <button
                                type="button"
                                onClick={() => handleRemoveFinding(f.id)}
                                className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                                title="Hapus temuan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            disabled={isLocked}
                            value={f.description}
                            onChange={(e) => handleUpdateFinding(f.id, { description: e.target.value })}
                            placeholder="Uraian temuan pemeriksaan..."
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs disabled:bg-slate-100"
                          />
                          <input
                            type="text"
                            disabled={isLocked}
                            value={f.requirement || ''}
                            onChange={(e) => handleUpdateFinding(f.id, { requirement: e.target.value })}
                            placeholder="Persyaratan / Dasar regulasi (untuk Lampiran CAPA)"
                            className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-600 disabled:bg-slate-100"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Section 5: Redaksi Dasar Hukum & Instruksi */}
                <section className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs text-xs">
                  <h2 className="text-xs font-extrabold text-[#1e3a5f] uppercase tracking-wide">
                    5. Ketentuan &amp; Instruksi Surat
                  </h2>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Paragraf Pembuka Temuan</label>
                    <textarea
                      rows={2}
                      disabled={isLocked}
                      value={selectedDraft.introParagraph}
                      onChange={(e) => updateSelectedDraft({ introParagraph: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Dasar Hukum / Ketentuan</label>
                    <textarea
                      rows={3}
                      disabled={isLocked}
                      value={selectedDraft.legalBasisText}
                      onChange={(e) => updateSelectedDraft({ legalBasisText: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Perintah / Instruksi Tindak Lanjut</label>
                    <textarea
                      rows={3}
                      disabled={isLocked}
                      value={selectedDraft.instructionsText}
                      onChange={(e) => updateSelectedDraft({ instructionsText: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                    />
                  </div>
                </section>

                {/* Section 6: Penunjukan Korektor, ACC & Penguncian Data */}
                <section className="bg-white p-4 rounded-2xl border-2 border-indigo-200 space-y-3 shadow-xs text-xs">
                  <h2 className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5 uppercase tracking-wide">
                    <UserCheck className="w-4 h-4 text-indigo-600" />
                    <span>6. Penunjukan Korektor &amp; Persetujuan (ACC untuk TTE)</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Korektor / Pejabat Penelaah yang Ditunjuk
                      </label>
                      <select
                        disabled={isLocked}
                        value={selectedDraft.reviewerId}
                        onChange={(e) => {
                          const acc = reviewerCandidates.find((a) => a.id === e.target.value);
                          updateSelectedDraft({
                            reviewerId: e.target.value,
                            reviewerName: acc?.name || e.target.value,
                            reviewerRole: acc?.role,
                          });
                        }}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold disabled:bg-slate-100"
                      >
                        {reviewerCandidates.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} ({acc.role})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Pejabat Penandatangan (TTE)</label>
                      <input
                        type="text"
                        disabled={isLocked}
                        value={selectedDraft.signerName}
                        onChange={(e) => updateSelectedDraft({ signerName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs disabled:bg-slate-100"
                      />
                    </div>
                  </div>

                  {!isLocked && (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Catatan Koreksi / Komentar Penelaah (Opsional)</span>
                      </label>
                      <textarea
                        rows={2}
                        value={correctionInput}
                        onChange={(e) => setCorrectionInput(e.target.value)}
                        placeholder="Isi catatan koreksi jika ada yang perlu direvisi, atau catatan persetujuan sebelum ACC..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                      />
                    </div>
                  )}

                  {/* Workflow Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                    {!isLocked && (selectedDraft.status === 'DRAFT' || selectedDraft.status === 'PERLU_REVISI_DRAF') && (
                      <button
                        type="button"
                        onClick={handleSubmitForReview}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Ajukan ke Korektor ({selectedDraft.reviewerName})</span>
                      </button>
                    )}

                    {!isLocked && selectedDraft.status === 'MENUNGGU_KOREKSI' && (
                      <>
                        <button
                          type="button"
                          onClick={handleReturnForRevision}
                          className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Kembalikan untuk Revisi</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleApproveAndLockDraft}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>ACC &amp; Kunci Data untuk TTE (Rekam CAPA)</span>
                        </button>
                      </>
                    )}

                    {!isLocked && (selectedDraft.status === 'DRAFT' || selectedDraft.status === 'PERLU_REVISI_DRAF') && (
                      <button
                        type="button"
                        onClick={handleApproveAndLockDraft}
                        className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                        title="Langsung setujui (ACC) jika tidak perlu revisi korektor"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Langsung ACC &amp; Kunci Data</span>
                      </button>
                    )}

                    {selectedDraft.status === 'DISETUJUI_UNTUK_TTE' && (
                      <button
                        type="button"
                        onClick={handleMarkAsSignedTte}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Tandai Sudah TTE SRIKANDI</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => downloadFollowUpDraftWord(selectedDraft)}
                      className="px-4 py-2 bg-[#243b55] hover:bg-[#1a2c42] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer ml-auto"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Draf Word (.doc) untuk TTE</span>
                    </button>
                  </div>

                  {/* Review History */}
                  {selectedDraft.reviewHistory.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                        <History className="w-3.5 h-3.5 text-slate-400" />
                        <span>Riwayat Penyusunan &amp; Koreksi:</span>
                      </div>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {selectedDraft.reviewHistory.map((log) => (
                          <div key={log.id} className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-800">{log.action}</span>
                              <span className="text-[10px] text-slate-400">{formatIndonesianDateTime(log.timestamp)}</span>
                            </div>
                            <div className="text-slate-600">
                              Oleh: <strong>{log.actor}</strong>
                              {log.notes ? ` — "${log.notes}"` : ''}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* Section 7: Pengaturan Kertas, Font, Header & Footer Surat */}
                <section className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-2xs text-xs">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-xs font-extrabold text-[#1e3a5f] flex items-center gap-1.5 uppercase tracking-wide">
                      <ImageIcon className="w-4 h-4 text-teal-600" />
                      <span>7. Format Kertas, Font, Header &amp; Footer</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateHeaderFooter({
                          paperSize: 'A4',
                          fontSizePt: 12,
                          headerTitle: DEFAULT_DRAFT_HEADER.headerTitle,
                          headerLine1: DEFAULT_DRAFT_HEADER.headerLine1,
                          headerLine2: DEFAULT_DRAFT_HEADER.headerLine2,
                          headerLine3: DEFAULT_DRAFT_HEADER.headerLine3,
                          headerImageUrl: undefined,
                          footerText: DEFAULT_DRAFT_FOOTER.footerText,
                          footerImageUrl: undefined,
                        })
                      }
                      className="text-[11px] font-bold text-slate-600 hover:text-[#1e3a5f] underline cursor-pointer"
                    >
                      Reset Default BBPOM
                    </button>
                  </div>

                  {/* Paper & Font Settings */}
                  <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Ukuran Kertas (Kop Standar)</label>
                      <select
                        value={selectedDraft.paperSize || 'A4'}
                        onChange={(e) => updateHeaderFooter({ paperSize: e.target.value as 'A4' | 'F4' })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                      >
                        <option value="A4">A4 (210 × 297 mm)</option>
                        <option value="F4">F4 / Folio (215 × 330 mm)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Standar Font &amp; Ukuran</label>
                      <select
                        value={selectedDraft.fontSizePt || 12}
                        onChange={(e) => updateHeaderFooter({ fontSizePt: Number(e.target.value) as 11 | 12 })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                      >
                        <option value={12}>Arial 12 pt (Standar Surat Keluar)</option>
                        <option value={11}>Arial 11 pt (Alternatif Padat)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 text-[10.5px] text-slate-600 font-medium">
                      Margin Resmi: <strong>Atas 2 cm</strong> • <strong>Bawah 2,5 cm</strong> • <strong>Kiri 2,5 cm</strong> • <strong>Kanan 2 cm</strong> • <strong>Rata Kiri-Kanan (Justify)</strong>
                    </div>
                  </div>

                  {/* Header Settings */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold text-[11px] text-slate-700">Header / Kop Surat</span>
                      <div className="flex items-center gap-1.5">
                        <label className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-[11px] font-bold text-[#1e3a5f] cursor-pointer flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          <span>Ganti Gambar Kop</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleHeaderFooterImageUpload(e, 'headerImageUrl')}
                          />
                        </label>
                        {selectedDraft.headerImageUrl && (
                          <button
                            type="button"
                            onClick={() => updateHeaderFooter({ headerImageUrl: undefined })}
                            className="px-2 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            Hapus Gambar
                          </button>
                        )}
                      </div>
                    </div>

                    {selectedDraft.headerImageUrl ? (
                      <div className="p-2 bg-white rounded-lg border border-slate-200">
                        <img src={selectedDraft.headerImageUrl} alt="Kop Surat Kustom" className="max-h-20 mx-auto object-contain" />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={selectedDraft.headerTitle ?? DEFAULT_DRAFT_HEADER.headerTitle}
                          onChange={(e) => updateHeaderFooter({ headerTitle: e.target.value })}
                          placeholder="Judul Kop Surat"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={selectedDraft.headerLine1 ?? DEFAULT_DRAFT_HEADER.headerLine1}
                          onChange={(e) => updateHeaderFooter({ headerLine1: e.target.value })}
                          placeholder="Baris Alamat"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={selectedDraft.headerLine2 ?? DEFAULT_DRAFT_HEADER.headerLine2}
                            onChange={(e) => updateHeaderFooter({ headerLine2: e.target.value })}
                            placeholder="Baris Telp / Fax"
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                          />
                          <input
                            type="text"
                            value={selectedDraft.headerLine3 ?? DEFAULT_DRAFT_HEADER.headerLine3}
                            onChange={(e) => updateHeaderFooter({ headerLine3: e.target.value })}
                            placeholder="Email / Website"
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer Settings */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold text-[11px] text-slate-700">Footer Surat &amp; Banner Bawah</span>
                      <div className="flex items-center gap-1.5">
                        <label className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-[11px] font-bold text-[#1e3a5f] cursor-pointer flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          <span>Ganti Gambar Footer</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleHeaderFooterImageUpload(e, 'footerImageUrl')}
                          />
                        </label>
                        {selectedDraft.footerImageUrl && (
                          <button
                            type="button"
                            onClick={() => updateHeaderFooter({ footerImageUrl: undefined })}
                            className="px-2 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            Hapus Gambar
                          </button>
                        )}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={selectedDraft.footerText ?? DEFAULT_DRAFT_FOOTER.footerText}
                      onChange={(e) => updateHeaderFooter({ footerText: e.target.value })}
                      placeholder="Teks footer / pernyataan integritas BerAKHLAK (kosongkan jika tidak perlu)"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                    />

                    {selectedDraft.footerImageUrl && (
                      <div className="p-2 bg-white rounded-lg border border-slate-200">
                        <img src={selectedDraft.footerImageUrl} alt="Footer Surat Kustom" className="max-h-16 w-full object-cover rounded" />
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* RIGHT PANE: LIVE OFFICIAL LETTER PREVIEW (6 cols) */}
              <div
                className={`lg:col-span-6 xl:col-span-6 overflow-auto p-4 sm:p-5 bg-slate-200/80 ${
                  mobilePane === 'PREVIEW' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-700 flex-wrap gap-2 sticky top-0 z-10 bg-slate-200/95 backdrop-blur-xs py-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-emerald-700" />
                        <span>Pratinjau {selectedDraft.paperSize === 'F4' ? 'F4 (Folio)' : 'A4'}</span>
                      </span>
                      <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-slate-300 text-slate-700">
                        Arial {selectedDraft.fontSizePt || 12}pt • Spasi 1.15 • Justify • T:2 B:2.5 L:2.5 R:2 cm
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center bg-white border border-slate-300 rounded-lg p-0.5 text-[10px] font-bold">
                        {[0.65, 0.72, 0.85, 1].map((z) => (
                          <button
                            key={z}
                            type="button"
                            onClick={() => setPreviewZoom(z)}
                            className={`px-1.5 py-0.5 rounded cursor-pointer ${
                              previewZoom === z ? 'bg-[#243b55] text-white' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {Math.round(z * 100)}%
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadFollowUpDraftWord(selectedDraft)}
                        className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg font-bold text-[#1e3a5f] flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh .doc ({selectedDraft.paperSize || 'A4'})</span>
                      </button>
                    </div>
                  </div>

                  {/* True Physical A4 / F4 Paper Sheet (prevents squishing or awkward wrapping) */}
                  <div className="overflow-x-auto pb-6 flex justify-center">
                    <div
                      style={{
                        width: selectedDraft.paperSize === 'F4' ? '215mm' : '210mm',
                        minHeight: selectedDraft.paperSize === 'F4' ? '330mm' : '297mm',
                        paddingTop: '2cm',
                        paddingRight: '2cm',
                        paddingBottom: '2.5cm',
                        paddingLeft: '2.5cm',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                        fontSize: `${selectedDraft.fontSizePt || 12}pt`,
                        lineHeight: 1.15,
                        zoom: previewZoom,
                      }}
                      className="bg-white shadow-xl border border-slate-300 text-slate-900 shrink-0 space-y-3"
                    >
                      {/* Kop Surat (Bisa Diganti) */}
                      {selectedDraft.headerImageUrl ? (
                        <div className="pb-2 text-center">
                          <img
                            src={selectedDraft.headerImageUrl}
                            alt="Kop Surat"
                            className="w-full max-h-32 mx-auto object-contain"
                          />
                        </div>
                      ) : (
                        <div className="border-b-4 border-double border-[#004085] pb-2 text-center space-y-0.5">
                          <div className="text-[13pt] font-extrabold tracking-wide leading-[1.15]">
                            {(() => {
                              const t = selectedDraft.headerTitle ?? DEFAULT_DRAFT_HEADER.headerTitle;
                              if (t.toUpperCase().startsWith('BALAI BESAR ')) {
                                return (
                                  <>
                                    <span className="text-[#004085]">BALAI BESAR </span>
                                    <span className="text-[#008542]">{t.slice('BALAI BESAR '.length)}</span>
                                  </>
                                );
                              }
                              return <span className="text-[#004085]">{t}</span>;
                            })()}
                          </div>
                          <div className="text-[9pt] text-slate-700 leading-[1.15]">
                            {selectedDraft.headerLine1 ?? DEFAULT_DRAFT_HEADER.headerLine1}
                          </div>
                          <div className="text-[9pt] text-slate-700 leading-[1.15]">
                            {selectedDraft.headerLine2 ?? DEFAULT_DRAFT_HEADER.headerLine2}
                          </div>
                          <div className="text-[9pt] text-slate-700 leading-[1.15]">
                            {selectedDraft.headerLine3 ?? DEFAULT_DRAFT_HEADER.headerLine3}
                          </div>
                        </div>
                      )}

                      {/* Metadata */}
                      <table className="w-full border-collapse">
                        <tbody>
                          <tr>
                            <td className="w-20 align-top py-0.5 whitespace-nowrap">Nomor</td>
                            <td className="w-3 align-top py-0.5">:</td>
                            <td className="align-top py-0.5 whitespace-nowrap">
                              {selectedDraft.letterNo || '(Draf — Menunggu Penomoran SRIKANDI)'}
                            </td>
                            <td className="align-top py-0.5 text-right whitespace-nowrap">
                              Semarang, {formatIndonesianDate(selectedDraft.letterDate)}
                            </td>
                          </tr>
                          <tr>
                            <td className="align-top py-0.5 whitespace-nowrap">Sifat</td>
                            <td className="align-top py-0.5">:</td>
                            <td colSpan={2} className="align-top py-0.5">
                              {selectedDraft.sifat}
                            </td>
                          </tr>
                          <tr>
                            <td className="align-top py-0.5 whitespace-nowrap">Lampiran</td>
                            <td className="align-top py-0.5">:</td>
                            <td colSpan={2} className="align-top py-0.5">
                              {selectedDraft.lampiran}
                            </td>
                          </tr>
                          <tr>
                            <td className="align-top py-0.5 whitespace-nowrap">Hal</td>
                            <td className="align-top py-0.5">:</td>
                            <td colSpan={2} className="align-top py-0.5 font-bold">
                              {selectedDraft.hal}
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      {/* Addressee */}
                      <div className="pt-1 text-left">
                        <div>Yth. Pemilik / Penanggung Jawab</div>
                        <div className="font-bold">{selectedDraft.facilityName || '[Nama Sarana]'}</div>
                        <div>{selectedDraft.facilityAddress || '[Alamat Sarana]'}</div>
                      </div>

                      {/* Surat Tugas Reference */}
                      <p className="text-justify">
                        Berdasarkan Surat Tugas Kepala Balai Besar Pengawas Obat dan Makanan di Semarang Nomor:{' '}
                        <strong>{selectedDraft.suratTugasNo || '[No. Surat Tugas]'}</strong> tanggal{' '}
                        <strong>{formatIndonesianDate(selectedDraft.suratTugasDate)}</strong> telah dilakukan{' '}
                        {selectedDraft.inspectionPurpose} terhadap:
                      </p>

                      {/* Facility Table */}
                      <table className="ml-4 border-collapse">
                        <tbody>
                          <tr>
                            <td className="w-40 align-top py-0.5 whitespace-nowrap">Nama Sarana</td>
                            <td className="w-3 align-top py-0.5">:</td>
                            <td className="align-top py-0.5 font-bold">{selectedDraft.facilityName || '-'}</td>
                          </tr>
                          <tr>
                            <td className="align-top py-0.5 whitespace-nowrap">Alamat</td>
                            <td className="align-top py-0.5">:</td>
                            <td className="align-top py-0.5">{selectedDraft.facilityAddress || '-'}</td>
                          </tr>
                          <tr>
                            <td className="align-top py-0.5 whitespace-nowrap">Penanggung Jawab</td>
                            <td className="align-top py-0.5">:</td>
                            <td className="align-top py-0.5">{selectedDraft.picName || '-'}</td>
                          </tr>
                          <tr>
                            <td className="align-top py-0.5 whitespace-nowrap">Tanggal Pemeriksaan</td>
                            <td className="align-top py-0.5">:</td>
                            <td className="align-top py-0.5">{formatIndonesianDate(selectedDraft.inspectionDate)}</td>
                          </tr>
                        </tbody>
                      </table>

                      {/* Intro */}
                      <p className="text-justify">{selectedDraft.introParagraph}</p>

                      {/* Findings Grouped */}
                      {kritisList.length > 0 && (
                        <div className="space-y-1">
                          <div className="font-bold text-rose-800">Terdapat Temuan Kritikal ({kritisList.length}):</div>
                          <ol className="list-decimal ml-5 space-y-1 text-justify">
                            {kritisList.map((f) => (
                              <li key={f.id}>
                                {f.description || '[Uraian temuan]'}{' '}
                                {f.clause && <span className="font-bold">({f.clause})</span>}
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {mayorList.length > 0 && (
                        <div className="space-y-1">
                          <div className="font-bold text-amber-900">Terdapat Temuan Mayor ({mayorList.length}):</div>
                          <ol className="list-decimal ml-5 space-y-1 text-justify">
                            {mayorList.map((f) => (
                              <li key={f.id}>
                                {f.description || '[Uraian temuan]'}{' '}
                                {f.clause && <span className="font-bold">({f.clause})</span>}
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {minorList.length > 0 && (
                        <div className="space-y-1">
                          <div className="font-bold text-slate-900">Temuan Minor ({minorList.length}):</div>
                          <ol className="list-decimal ml-5 space-y-1 text-justify">
                            {minorList.map((f) => (
                              <li key={f.id}>
                                {f.description || '[Uraian temuan]'}{' '}
                                {f.clause && <span className="font-bold">({f.clause})</span>}
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {/* Legal Basis */}
                      {selectedDraft.legalBasisText.trim() && (
                        <div className="space-y-1">
                          <div className="font-bold text-justify">
                            Hal tersebut di atas tidak sesuai dengan / mengacu pada ketentuan:
                          </div>
                          <div className="pl-4 space-y-1 text-justify">
                            {selectedDraft.legalBasisText
                              .split(/\r?\n/)
                              .map((l) => l.trim())
                              .filter(Boolean)
                              .map((line, i) => (
                                <p key={i} className="text-justify">
                                  {line}
                                </p>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Instructions */}
                      {selectedDraft.instructionsText.trim() && (
                        <div className="space-y-1">
                          <div className="font-bold text-justify">
                            Sehubungan dengan hal tersebut di atas, Saudara diminta untuk:
                          </div>
                          <div className="pl-4 space-y-1 text-justify">
                            {selectedDraft.instructionsText
                              .split(/\r?\n/)
                              .map((l) => l.trim())
                              .filter(Boolean)
                              .map((line, i) => (
                                <p key={i} className="text-justify">
                                  {line}
                                </p>
                              ))}
                          </div>
                        </div>
                      )}

                      <p className="text-justify">
                        Demikian kami sampaikan, atas perhatian dan kerja samanya diucapkan terima kasih.
                      </p>

                      {/* Footer Teks / Integritas BerAKHLAK (Bisa Diganti) */}
                      {(selectedDraft.footerText ?? DEFAULT_DRAFT_FOOTER.footerText).trim() && (
                        <p className="text-[9.5pt] text-slate-700 text-justify pt-1">
                          {selectedDraft.footerText ?? DEFAULT_DRAFT_FOOTER.footerText}
                        </p>
                      )}

                      {/* Signature Block */}
                      <div className="flex justify-end pt-3">
                        <div className="w-72 space-y-3 text-left">
                          <div>{selectedDraft.signerPosition},</div>
                          <div className="font-mono text-[10pt] px-2 py-1 bg-slate-100 border border-dashed border-slate-300 rounded text-slate-600 inline-block">
                            {selectedDraft.status === 'SUDAH_TTE' ? '✓ TTE BSrE Sah' : '${ttd_pengirim}'}
                          </div>
                          <div className="font-bold">{selectedDraft.signerName}</div>
                        </div>
                      </div>

                      {/* Tembusan */}
                      {selectedDraft.tembusanText.trim() && (
                        <div className="pt-2 text-left">
                          <div className="font-bold">Tembusan:</div>
                          <div className="pl-4 space-y-0.5">
                            {selectedDraft.tembusanText
                              .split(/\r?\n/)
                              .map((l) => l.trim())
                              .filter(Boolean)
                              .map((line, i) => (
                                <div key={i}>{line}</div>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Gambar Footer Kustom (Jika Diunggah) */}
                      {selectedDraft.footerImageUrl && (
                        <div className="pt-3">
                          <img
                            src={selectedDraft.footerImageUrl}
                            alt="Footer Surat"
                            className="w-full max-h-24 object-cover rounded"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
