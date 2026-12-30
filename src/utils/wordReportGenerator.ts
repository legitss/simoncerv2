import { InspectionSession, FindingItem } from '../types';
import { formatIndonesianDate } from './date';
import { getCommodityMatrixConfig, CommodityMatrixColumn } from './commodityMatrix';

/**
 * Mendapatkan isi teks sel yang bersih dan rapi sesuai kolom komoditi
 */
function getCellHtmlForColumn(
  col: CommodityMatrixColumn,
  finding: FindingItem,
  idx: number,
  inspection: InspectionSession
): string {
  const capa = finding.capa;

  const escapeHtml = (text: string | undefined | null) => {
    if (!text) return '-';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\n/g, '<br/>');
  };

  switch (col.id) {
    case 'no':
      return `<strong>${idx + 1}</strong>`;

    case 'finding':
      let findingHtml = `<strong>${escapeHtml(finding.clause)}</strong><br/><br/>${escapeHtml(finding.description)}`;
      if (finding.initialEvidenceDescription) {
        findingHtml += `<br/><br/><em>(Observasi: ${escapeHtml(finding.initialEvidenceDescription)})</em>`;
      }
      return findingHtml;

    case 'classification':
      const catColor = finding.category === 'KRITIS' ? '#dc2626' : finding.category === 'MAYOR' ? '#d97706' : '#2563eb';
      return `<span style="font-weight:bold; color:${catColor};">[${finding.category}]</span>`;

    case 'requirement':
      return escapeHtml(capa.requirement || finding.clause || '-');

    case 'currentCondition':
      return escapeHtml(capa.currentCondition || finding.description || '-');

    case 'gapAnalysis':
      return escapeHtml(capa.gapAnalysis || 'Belum diisi sarana');

    case 'rootCause':
      return escapeHtml(capa.rootCauseAnalysis || 'Belum diisi sarana');

    case 'impact':
      return escapeHtml(capa.impact || 'Belum diisi sarana');

    case 'capa':
    case 'capaCombined':
      return `<strong>Tindakan Perbaikan (CA):</strong><br/>${escapeHtml(capa.correctiveAction || '-')}<br/><br/><strong>Tindakan Pencegahan (PA):</strong><br/>${escapeHtml(capa.preventiveAction || '-')}`;

    case 'deadlineStatus':
      const dDate = capa.targetCompletionDate
        ? formatIndonesianDate(capa.targetCompletionDate)
        : inspection.srikandiLetter.deadlineDate;
      const dStat =
        capa.progressStatus ||
        (capa.evaluationStatus === 'MEMADAI' ? 'Sudah Selesai' : 'Dalam Proses');
      return `<strong>${dDate}</strong><br/>Status: <em>${dStat}</em>`;

    case 'deadline':
      return capa.targetCompletionDate
        ? formatIndonesianDate(capa.targetCompletionDate)
        : inspection.srikandiLetter.deadlineDate;

    case 'status':
      return (
        capa.progressStatus ||
        (capa.evaluationStatus === 'MEMADAI' ? 'Sudah Selesai' : 'Dalam Proses')
      );

    case 'pic':
      return escapeHtml(capa.pic || inspection.facility.picName);

    case 'evidence':
      const docNo = capa.evidenceDocNumber ? `<strong>No. Dok:</strong> ${escapeHtml(capa.evidenceDocNumber)}<br/>` : '';
      const driveLink = capa.evidenceDriveUrl ? `<strong>Drive:</strong> <a href="${capa.evidenceDriveUrl}">${escapeHtml(capa.evidenceDriveUrl)}</a><br/>` : '';
      const files =
        capa.evidenceFiles && capa.evidenceFiles.length > 0
          ? capa.evidenceFiles.map((f) => `• ${escapeHtml(f.name)}`).join('<br/>')
          : (capa.evidenceDriveUrl ? 'Tautan Cloud Drive Terlampir' : 'Belum ada berkas terlampir');
      return `${docNo}${driveLink}${files}`;

    case 'evaluationResult':
      const statusText = capa.evaluationStatus || 'BELUM_DIEVALUASI';
      const statusColor = (statusText as string) === 'CLOSED' || statusText === 'MEMADAI' ? '#15803d' : '#b45309';
      return `<strong style="color: ${statusColor};">Status: ${statusText}</strong>${
        capa.evaluatorNotes ? '<br/><br/><strong>Catatan Balai:</strong><br/>' + escapeHtml(capa.evaluatorNotes) : ''
      }`;

    default:
      return '-';
  }
}

/**
 * GENERATE OFFICIAL COMMODITY MATRIX AS MICROSOFT WORD DOCUMENT (.doc)
 * Menghasilkan berkas Word resmi dalam orientasi Landscape A4
 * lengkap dengan Kop BBPOM, tabel matriks komoditi, catatan standar, dan tanda tangan.
 */
export async function generateCommodityMatrixWord(inspection: InspectionSession): Promise<void> {
  const matrixConfig = getCommodityMatrixConfig(
    inspection.facility.type,
    inspection.facility.name,
    inspection.inspectionScope
  );

  const activeCols = [...matrixConfig.columns];
  if (!activeCols.some((c) => c.id === 'evaluationResult')) {
    activeCols.push({
      id: 'evaluationResult',
      label: 'Evaluasi & Catatan Balai',
    });
  }

  // Baris data temuan
  const tableRowsHtml = inspection.findings.map((f, idx) => {
    const cellsHtml = activeCols
      .map((c) => {
        const align = c.id === 'no' || c.id === 'classification' ? 'center' : 'left';
        return `<td style="padding: 6pt 7pt; border: 1px solid #94a3b8; font-size: 8.5pt; text-align: ${align}; vertical-align: top;">
          ${getCellHtmlForColumn(c, f, idx, inspection)}
        </td>`;
      })
      .join('');

    const rowBg = idx % 2 === 1 ? '#f8fafc' : '#ffffff';
    return `<tr style="background-color: ${rowBg};">${cellsHtml}</tr>`;
  }).join('');

  // Kolom header tabel
  const tableHeaderHtml = activeCols
    .map(
      (c) =>
        `<th style="background-color: #1e3a5f; color: #ffffff; padding: 7pt 6pt; border: 1px solid #0f172a; font-size: 8.5pt; font-weight: bold; text-align: center; vertical-align: middle;">
          ${c.label}
        </th>`
    )
    .join('');

  // Catatan standar formulir
  let notesHtml = '';
  if (matrixConfig.notes && matrixConfig.notes.length > 0) {
    const notesList = matrixConfig.notes
      .map((n) => `<li style="margin-bottom: 2pt;">${n}</li>`)
      .join('');
    notesHtml = `
      <div style="margin-top: 14pt; font-size: 8pt; color: #475569;">
        <strong>Catatan & Ketentuan Standar Formulir:</strong>
        <ul style="margin: 4pt 0 0 16pt; padding: 0;">
          ${notesList}
        </ul>
      </div>
    `;
  }

  const officerName = inspection.assignedOfficer?.name || inspection.leadAuditor;
  const officerNip = inspection.assignedOfficer?.nip
    ? `NIP. ${inspection.assignedOfficer.nip}`
    : 'Pengawas Farmasi & Makanan';

  // Format Dokumen Microsoft Word HTML / MIME XML
  const wordDocumentHtml = `
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset='utf-8'>
  <title>Matriks CAPA - ${inspection.facility.name}</title>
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
      size: 29.7cm 21.0cm; /* A4 Landscape */
      mso-page-orientation: landscape;
      margin: 1.2cm 1.2cm 1.2cm 1.2cm;
      mso-header-margin: 28pt;
      mso-footer-margin: 28pt;
    }
    div.Section1 {
      page: Section1;
      font-family: Arial, 'Helvetica Neue', Helvetica, sans-serif;
      font-size: 9pt;
      color: #0f172a;
      line-height: 1.35;
    }
    table.matrix-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10pt;
      margin-bottom: 12pt;
    }
    table.info-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6pt;
      margin-bottom: 8pt;
    }
    table.info-table td {
      padding: 2.5pt 4pt;
      font-size: 8.5pt;
      vertical-align: top;
      border: none;
    }
    table.signature-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20pt;
    }
    table.signature-table td {
      border: none;
      padding: 0;
      font-size: 8.5pt;
      vertical-align: top;
    }
  </style>
</head>
<body>
<div class="Section1">

  <!-- BLOK LAMPIRAN KANAN ATAS (SESUAI FORMAT RESMI BBPOM) -->
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 10pt;">
    <tr>
      <td style="width: 55%;"></td>
      <td style="width: 45%; font-size: 9.5pt; line-height: 1.3; vertical-align: top;">
        <div>Lampiran</div>
        <div>Surat Dinas ${inspection.srikandiLetter.signerPosition || 'Plt. Kepala Balai Besar POM di Semarang'}</div>
        <table style="border-collapse: collapse; font-size: 9.5pt; margin-top: 2pt;">
          <tr>
            <td style="width: 55pt; vertical-align: top;">Nomor</td>
            <td style="width: 8pt; vertical-align: top;">:</td>
            <td style="vertical-align: top;">${inspection.srikandiLetter.letterNo}</td>
          </tr>
          <tr>
            <td style="vertical-align: top;">Tanggal</td>
            <td style="vertical-align: top;">:</td>
            <td style="vertical-align: top;">${formatIndonesianDate(inspection.srikandiLetter.issuedDate)}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- JUDUL DOKUMEN MATRIKS -->
  <div style="text-align: center; margin-bottom: 10pt;">
    <div style="font-size: 11pt; font-weight: bold; color: #0f172a; text-transform: uppercase;">
      ${matrixConfig.title}
    </div>
  </div>

  <!-- TABEL INFORMASI SARANA & PEMERIKSAAN (4 BARIS SESUAI FORMAT RESMI) -->
  <table class="info-table" style="width: 100%; border-collapse: collapse; margin-bottom: 8pt;">
    <tr>
      <td style="width: 24%; font-weight: bold; color: #334155; padding: 1.5pt 2pt; vertical-align: top;">${matrixConfig.headerFields[0]?.label || 'Nama Sarana'}</td>
      <td style="width: 76%; padding: 1.5pt 2pt; vertical-align: top;">: <strong>${inspection.facility.name}</strong></td>
    </tr>
    <tr>
      <td style="font-weight: bold; color: #334155; padding: 1.5pt 2pt; vertical-align: top;">${matrixConfig.headerFields[1]?.label || 'Alamat'}</td>
      <td style="padding: 1.5pt 2pt; vertical-align: top;">: ${inspection.facility.address}</td>
    </tr>
    <tr>
      <td style="font-weight: bold; color: #334155; padding: 1.5pt 2pt; vertical-align: top;">${matrixConfig.headerFields[2]?.label || 'Tujuan Pemeriksaan'}</td>
      <td style="padding: 1.5pt 2pt; vertical-align: top;">: ${inspection.inspectionScope}</td>
    </tr>
    <tr>
      <td style="font-weight: bold; color: #334155; padding: 1.5pt 2pt; vertical-align: top;">${matrixConfig.headerFields[3]?.label || 'Tanggal Pemeriksaan'}</td>
      <td style="padding: 1.5pt 2pt; vertical-align: top;">: ${formatIndonesianDate(inspection.inspectionDate)}</td>
    </tr>
  </table>

  <!-- TABEL MATRIKS CAPA -->
  <table class="matrix-table">
    <thead>
      <tr>
        ${tableHeaderHtml}
      </tr>
    </thead>
    <tbody>
      ${tableRowsHtml}
    </tbody>
  </table>

  <!-- CATATAN STANDAR FORMULIR -->
  ${notesHtml}

  <!-- BLOK TANDA TANGAN -->
  <table class="signature-table">
    <tr>
      <td style="width: 50%; text-align: left; padding-left: 20pt;">
        <div>${matrixConfig.signatureLeft}</div>
        <div style="font-weight: bold; margin-top: 1pt;">${inspection.facility.name}</div>
        <div style="height: 48pt;"></div>
        <div style="font-weight: bold; text-decoration: underline;">${inspection.facility.picName}</div>
        <div style="font-size: 8pt; color: #64748b;">NIB / Izin: ${inspection.facility.licenseNo}</div>
      </td>
      <td style="width: 50%; text-align: left; padding-left: 60pt;">
        <div>Semarang, ${formatIndonesianDate(new Date().toISOString())}</div>
        <div style="font-weight: bold; margin-top: 1pt;">${matrixConfig.signatureRight}</div>
        <div style="height: 48pt;"></div>
        <div style="font-weight: bold; text-decoration: underline;">${officerName}</div>
        <div style="font-size: 8pt; color: #64748b;">${officerNip}</div>
      </td>
    </tr>
  </table>

</div>
</body>
</html>
  `;

  const safeFacilityName = (inspection.facility?.name || 'Sarana').replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `Lampiran_Matriks_CAPA_${inspection.capaCode}_${safeFacilityName}.doc`;

  const blob = new Blob(['\ufeff' + wordDocumentHtml], {
    type: 'application/msword;charset=utf-8',
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
