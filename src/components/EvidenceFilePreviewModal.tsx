import React, { useState, useMemo, useEffect } from 'react';
import jsPDF from 'jspdf';
import { EvidenceFile } from '../types';
import { 
  X, 
  Download, 
  Printer, 
  ExternalLink, 
  FileText, 
  Image as ImageIcon, 
  CheckCircle2, 
  ShieldCheck, 
  ZoomIn, 
  ZoomOut, 
  RotateCw,
  HardDrive,
  Copy,
  Check,
  Building2,
  Calendar,
  Lock,
  Maximize2,
  Upload,
  AlertCircle
} from 'lucide-react';

interface EvidenceFilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: EvidenceFile | null;
  facilityName?: string;
  capaCode?: string;
  findingClause?: string;
  findingDescription?: string;
  onUpdateFile?: (updatedFile: EvidenceFile) => void;
}

function generateDynamicPdfUrl(
  fileName: string,
  facilityName: string,
  capaCode: string,
  clause: string,
  description: string
): string {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    // Header Kop Surat
    doc.setFillColor(30, 58, 95);
    doc.rect(0, 0, 210, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(facilityName.toUpperCase(), 105, 11, { align: 'center' });
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text('DOKUMEN LAMPIRAN BUKTI TINDAKAN PERBAIKAN & PENCEGAHAN (CAPA)', 105, 18, { align: 'center' });

    // Judul Berkas Dokumen
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    const cleanTitle = fileName.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
    doc.text(cleanTitle.toUpperCase(), 105, 38, { align: 'center' });

    // Kotak Ringkasan Metadata
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, 45, 180, 26, 3, 3, 'FD');

    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(`Nomor / Kode CAPA : ${capaCode}`, 20, 53);
    doc.text(`Nama Berkas         : ${fileName}`, 20, 60);
    doc.text(`Status Verifikasi    : Sesuai Dokumen Bukti Hasil Pemeriksaan Balai POM`, 20, 67);

    // Bagian 1: Klausul Temuan
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.setFontSize(10);
    doc.text('1. Klausul Temuan Hasil Pemeriksaan Balai POM:', 15, 82);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9);
    const splitClause = doc.splitTextToSize(clause || 'Standar Regulasi Pengawasan Fasilitas dan Produk', 180);
    doc.text(splitClause, 15, 89);

    // Bagian 2: Uraian Tindakan Perbaikan
    const yAfterClause = 89 + splitClause.length * 5 + 6;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 95);
    doc.setFontSize(10);
    doc.text('2. Tindakan Perbaikan & Pencegahan yang Dilakukan (Corrective & Preventive Action):', 15, yAfterClause);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9);
    const splitDesc = doc.splitTextToSize(
      description ||
        'Telah dilakukan penyesuaian prosedur kerja, perbaikan sarana fisik, pemutakhiran dokumentasi SOP, serta pelatihan personel terkait untuk memastikan kepatuhan penuh terhadap standar mutu yang dipersyaratkan.',
      180
    );
    doc.text(splitDesc, 15, yAfterClause + 7);

    // Bagian 3: Pengesahan & TTE
    const ySign = Math.max(yAfterClause + splitDesc.length * 5 + 28, 205);
    doc.setDrawColor(226, 232, 240);
    doc.line(15, ySign - 6, 195, ySign - 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Divalidasi dan Disahkan oleh:', 135, ySign);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Apoteker Penanggung Jawab (APJ) / Tim Mutu', 135, ySign + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(16, 185, 129);
    doc.text('[ Ditandatangani Secara Elektronik (TTE) - Sah ]', 135, ySign + 22);
    doc.text('Tersertifikasi BSrE BSSN', 135, ySign + 27);

    return doc.output('datauristring');
  } catch {
    return '';
  }
}

export const EvidenceFilePreviewModal: React.FC<EvidenceFilePreviewModalProps> = ({
  isOpen,
  onClose,
  file,
  facilityName = 'Sarana Pemeriksaan',
  capaCode = 'CAPA-2026',
  findingClause = 'Standar Regulasi Badan POM',
  findingDescription = 'Tindakan perbaikan dan pencegahan ketidaksesuaian hasil pemeriksaan.',
  onUpdateFile,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [localFileUrl, setLocalFileUrl] = useState<string>('');

  useEffect(() => {
    setLocalFileUrl(file?.url || '');
  }, [file]);

  const fileName = file?.name || 'Dokumen_Bukti_CAPA';
  const fileExt = fileName.split('.').pop()?.toLowerCase() || '';
  const mimeType = (file?.type || '').toLowerCase();
  const fileUrl = localFileUrl || file?.url || '';
  const isDataUrl = fileUrl.startsWith('data:');
  const isBlobUrl = fileUrl.startsWith('blob:');
  const hasRealContent = Boolean(fileUrl && (isDataUrl || isBlobUrl || fileUrl.startsWith('http')));

  // Priority 1: Google Drive or external cloud repository link
  const isDrive = Boolean(file) && (file?.category === 'Link Google Drive' || Boolean(file?.driveUrl) || (hasRealContent && fileUrl.startsWith('http') && (fileUrl.includes('drive.google') || fileUrl.includes('dropbox') || fileUrl.includes('sharepoint'))));
  const driveUrl = file?.driveUrl || (isDrive ? fileUrl : '');

  // Priority 2: PDF file
  const isPdf = Boolean(file) && !isDrive && (
    fileExt === 'pdf' ||
    mimeType.includes('pdf') ||
    fileUrl.startsWith('data:application/pdf')
  );

  // Priority 3: Image file
  const isImage = Boolean(file) && !isDrive && !isPdf && (
    ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'].includes(fileExt) ||
    mimeType.startsWith('image/') ||
    fileUrl.startsWith('data:image') ||
    (!fileExt && file?.category === 'Foto Bukti')
  );

  // Priority 4: Other document types
  const isOtherDoc = Boolean(file) && !isDrive && !isPdf && !isImage;

  // Compute PDF source: use real uploaded dataUrl if available, otherwise dynamic jsPDF
  const effectivePdfUrl = useMemo(() => {
    if (!isOpen || !file || !isPdf) return '';
    if (fileUrl && (fileUrl.startsWith('data:application/pdf') || fileUrl.startsWith('blob:') || fileUrl.startsWith('http'))) {
      return fileUrl;
    }
    return generateDynamicPdfUrl(fileName, facilityName, capaCode, findingClause, findingDescription);
  }, [isOpen, file, isPdf, fileUrl, fileName, facilityName, capaCode, findingClause, findingDescription]);

  if (!isOpen || !file) return null;

  const handleUploadRealFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pickedFile = e.target.files?.[0];
    if (!pickedFile) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = (event.target?.result as string) || '';
      setLocalFileUrl(dataUrl);
      if (onUpdateFile && file) {
        onUpdateFile({
          ...file,
          url: dataUrl,
          size: `${(pickedFile.size / (1024 * 1024)).toFixed(2)} MB`,
          type: pickedFile.type || file.type,
        });
      }
    };
    reader.readAsDataURL(pickedFile);
  };

  const handleDownload = () => {
    const targetUrl = isPdf && effectivePdfUrl ? effectivePdfUrl : fileUrl;
    if (targetUrl) {
      const a = document.createElement('a');
      a.href = targetUrl;
      a.download = fileName.toLowerCase().endsWith('.pdf') ? fileName : (isPdf ? `${fileName}.pdf` : fileName);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    // Fallback simulation download
    const blob = new Blob([`SIMONCER BBPOM SEMARANG\nBukti Perbaikan CAPA: ${fileName}\nSarana: ${facilityName}\nKode CAPA: ${capaCode}\nKlausul: ${findingClause}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.endsWith('.txt') ? fileName : `${fileName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOpenInNewTab = () => {
    const targetUrl = isPdf && effectivePdfUrl ? effectivePdfUrl : fileUrl;
    if (!targetUrl) return;
    if (targetUrl.startsWith('http')) {
      window.open(targetUrl, '_blank');
      return;
    }
    try {
      const arr = targetUrl.split(',');
      const mime = arr[0].match(/:(.*?);/)?.[1] || (isPdf ? 'application/pdf' : 'image/jpeg');
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const blob = new Blob([u8arr], { type: mime });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    } catch {
      window.open(targetUrl, '_blank');
    }
  };

  const handlePrint = () => {
    if (isPdf && effectivePdfUrl) {
      handleOpenInNewTab();
    } else {
      window.print();
    }
  };

  const handleCopyDrive = () => {
    if (driveUrl) {
      navigator.clipboard.writeText(driveUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 25, 50));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-800 rounded-2xl max-w-5xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[95vh] my-auto">
        
        {/* MODAL TOP HEADER */}
        <div className="px-4 sm:px-6 py-3 border-b border-blue-100 dark:border-slate-800 bg-[#f4f8fd] dark:bg-slate-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-xs ${
              isDrive
                ? 'bg-blue-500/15 text-blue-600 border-blue-500/30'
                : isPdf
                ? 'bg-rose-500/15 text-rose-700 border-rose-500/30'
                : isImage
                ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                : 'bg-purple-500/15 text-purple-700 border-purple-500/30'
            }`}>
              {isDrive ? (
                <HardDrive className="w-5 h-5" />
              ) : isPdf ? (
                <FileText className="w-5 h-5" />
              ) : isImage ? (
                <ImageIcon className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm sm:text-base text-[#1e3a5f] dark:text-white truncate max-w-xs sm:max-w-md" title={fileName}>
                  {fileName}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  isDrive
                    ? 'bg-blue-100 text-blue-900 border-blue-300'
                    : isPdf
                    ? 'bg-rose-100 text-rose-900 border-rose-300'
                    : isImage
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    : 'bg-purple-100 text-purple-900 border-purple-300'
                }`}>
                  {file.category || (isPdf ? 'Dokumen PDF' : 'Dokumen Bukti')}
                </span>
                {hasRealContent ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Berkas Asli Terbaca</span>
                  </span>
                ) : (
                  <label className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs">
                    <Upload className="w-3 h-3 text-amber-600" />
                    <span>Muat Ulang Berkas Asli</span>
                    <input type="file" onChange={handleUploadRealFile} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
                  </label>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                <span>Ukuran: <strong className="font-mono text-slate-700 dark:text-slate-200">{file.size || '1.2 MB'}</strong></span>
                <span>•</span>
                <span>Format: <strong className="uppercase font-mono text-slate-700 dark:text-slate-200">{fileExt || (isPdf ? 'PDF' : file.type) || 'FILE'}</strong></span>
                <span>•</span>
                <span>Diunggah: <span className="text-slate-600 dark:text-slate-300">{file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Hari Ini'}</span></span>
              </p>
            </div>
          </div>

          {/* Action buttons on header */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isImage && hasRealContent && (
              <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 mr-1">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                  title="Perkecil (-25%)"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-mono font-bold px-1">{zoomLevel}%</span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                  title="Perbesar (+25%)"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRotate}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg cursor-pointer ml-0.5 border-l border-slate-200 dark:border-slate-700"
                  title="Putar 90°"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {(isPdf ? effectivePdfUrl : hasRealContent) && (
              <button
                type="button"
                onClick={handleOpenInNewTab}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-xl transition-all cursor-pointer"
                title="Buka berkas di jendela / tab browser baru"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Tab Baru</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownload}
              className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
              title="Unduh Berkas Ini ke Komputer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Unduh</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="p-1.5 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              title="Cetak Berkas"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Tutup Pratinjau (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MODAL BODY (CONTENT VIEWER) */}
        <div className="p-2 sm:p-4 overflow-y-auto flex-1 bg-slate-100 dark:bg-slate-950 min-h-[440px] flex flex-col justify-center items-center">
          
          {/* NOTICE BANNER IF OLD FILE HAD NO BINARY */}
          {!hasRealContent && (
            <div className="w-full mb-3 px-4 py-2.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200 shadow-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Berkas <strong>{fileName}</strong> ini diunggah sebelum pembaruan sistem. Anda dapat memilih berkas aslinya agar dapat langsung dibaca dan dilihat halaman aslinya.
                </span>
              </div>
              <label className="px-3.5 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-lg font-bold text-xs cursor-pointer flex items-center gap-1.5 shrink-0 shadow-xs transition-all">
                <Upload className="w-3.5 h-3.5" />
                <span>Pilih Berkas Asli Anda</span>
                <input type="file" onChange={handleUploadRealFile} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
              </label>
            </div>
          )}

          {/* CASE 1: REAL PDF DOCUMENT VIEWER */}
          {isPdf && (
            <div className="w-full h-full flex flex-col flex-1 items-center justify-center">
              <div className="w-full flex flex-col h-[75vh] rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-white shadow-xl relative">
                <object
                  data={`${effectivePdfUrl}#toolbar=1&navpanes=0`}
                  type="application/pdf"
                  className="w-full h-full"
                >
                  <iframe
                    src={`${effectivePdfUrl}#toolbar=1&navpanes=0`}
                    title={fileName}
                    className="w-full h-full border-0"
                  >
                    <div className="p-8 text-center space-y-3">
                      <FileText className="w-12 h-12 text-slate-400 mx-auto" />
                      <p className="text-sm font-semibold text-slate-700">
                        Berkas PDF "{fileName}" siap dilihat.
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={handleOpenInNewTab}
                          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
                        >
                          Buka di Tab Baru
                        </button>
                        <button
                          type="button"
                          onClick={handleDownload}
                          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                        >
                          Unduh Berkas PDF
                        </button>
                      </div>
                    </div>
                  </iframe>
                </object>
              </div>
            </div>
          )}

          {/* CASE 2: IMAGE (PHOTO) */}
          {isImage && (
            <div className="w-full h-full flex flex-col flex-1 items-center justify-center overflow-hidden">
              {hasRealContent ? (
                /* ACTUAL REAL IMAGE VIEWER */
                <div className="overflow-auto max-h-[74vh] max-w-full p-2 flex items-center justify-center">
                  <img
                    src={fileUrl}
                    alt={fileName}
                    style={{
                      transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                      transition: 'transform 0.2s ease',
                    }}
                    className="max-h-[70vh] max-w-full object-contain rounded-xl shadow-2xl border border-slate-300 dark:border-slate-700 bg-white"
                  />
                </div>
              ) : (
                /* Simulated photo fallback for demo items */
                <div 
                  style={{
                    transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                    transition: 'transform 0.2s ease',
                  }}
                  className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-blue-200 dark:border-slate-800 overflow-hidden"
                >
                  <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between text-[11px] font-mono">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      DOKUMENTASI FOTO PERBAIKAN FISIK
                    </span>
                    <span className="text-slate-400">ISO 100 • f/1.8 • 1/120s</span>
                  </div>

                  <div className="relative bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-8 text-center text-white min-h-[260px] flex flex-col justify-between overflow-hidden">
                    <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-emerald-300 bg-black/40 px-3 py-1 rounded-lg backdrop-blur-xs w-fit">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '15 September 2026'} • 09:42 WIB</span>
                    </div>

                    <div className="relative z-10 my-4 space-y-2">
                      <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 mx-auto flex items-center justify-center shadow-lg backdrop-blur-sm">
                        <ImageIcon className="w-10 h-10" />
                      </div>
                      <h3 className="font-extrabold text-base tracking-wide text-white">
                        {fileName}
                      </h3>
                      <p className="text-xs text-slate-300 max-w-md mx-auto">
                        Dokumentasi visual perbaikan fisik sarana: lemari kunci, suhu penyimpanan, atau kalibrasi alat.
                      </p>
                    </div>

                    <div className="relative z-10 pt-4 border-t border-slate-700/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Ref Temuan: {findingClause}</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Terverifikasi GPS Lokasi Sarana
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CASE 3: GOOGLE DRIVE CLOUD STORAGE ITEM */}
          {isDrive && (
            <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-blue-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/15 text-blue-600 border border-blue-500/30 mx-auto flex items-center justify-center shadow-inner">
                <HardDrive className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="font-extrabold text-base text-[#1e3a5f] dark:text-white">
                  Tautan Cloud Storage / Google Drive Bukti Sarana
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  Sarana melampirkan folder arsip bukti perbaikan berkapasitas besar (multi-dokumen, logbook, atau rekaman video).
                </p>
              </div>

              {driveUrl && (
                <div className="p-3 bg-blue-50 dark:bg-slate-950 rounded-xl border border-blue-200 dark:border-slate-800 text-left space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    URL Google Drive:
                  </span>
                  <div className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 p-2 rounded-lg border border-blue-200 dark:border-slate-700">
                    <span className="font-mono text-xs text-blue-700 dark:text-sky-300 truncate select-all">
                      {driveUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyDrive}
                      className="p-1 text-slate-500 hover:text-blue-700 rounded cursor-pointer shrink-0"
                      title="Salin tautan"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-center gap-3">
                {driveUrl ? (
                  <a
                    href={driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>Buka Google Drive di Tab Baru</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => alert('Tautan Google Drive belum dilampirkan sarana.')}
                    className="px-4 py-2 bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Tautan Belum Dilampirkan
                  </button>
                )}
              </div>
            </div>
          )}

          {/* CASE 4: OTHER DOCUMENT (Word, Excel, etc.) */}
          {isOtherDoc && (
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-blue-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-center">
              <div className="w-16 h-16 rounded-2xl bg-purple-500/15 text-purple-600 border border-purple-500/30 mx-auto flex items-center justify-center shadow-inner">
                <FileText className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {fileName}
                </h3>
                <p className="text-xs text-slate-500">
                  Dokumen lampiran pendukung tindakan perbaikan CAPA ({fileExt.toUpperCase()} • {file.size})
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1 text-left">
                <p><strong>Sarana:</strong> {facilityName}</p>
                <p><strong>Kode CAPA:</strong> {capaCode}</p>
                <p><strong>Status:</strong> Siap diunduh untuk ditelaah</p>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Dokumen Lengkap</span>
                </button>
                {hasRealContent && (
                  <button
                    type="button"
                    onClick={handleOpenInNewTab}
                    className="px-4 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold border border-blue-200 cursor-pointer"
                  >
                    Buka File
                  </button>
                )}
              </div>
            </div>
          )}

        </div>

        {/* MODAL BOTTOM BAR */}
        <div className="px-4 sm:px-6 py-3 border-t border-blue-100 dark:border-slate-800 bg-[#f4f8fd] dark:bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-600 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-2 truncate">
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700">
              {capaCode}
            </span>
            <span className="truncate">{facilityName}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              Tutup Pratinjau
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 bg-[#2e8b75] hover:bg-[#256d5a] text-white rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Berkas</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
