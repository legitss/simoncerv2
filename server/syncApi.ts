import express from 'express';
import fs from 'fs';
import path from 'path';
import { INITIAL_INSPECTIONS } from '../src/data/mockData';

// --- DIRECTORY & STORAGE CONFIGURATION ---
const DATA_DIR = path.resolve('data');
const STORE_FILE = path.join(DATA_DIR, 'simoncer_store.json');
const WEBHOOK_CONFIG_FILE = path.join(DATA_DIR, 'sync_webhooks.json');

export const DEFAULT_SYNC_API_KEY = process.env.SIMONCER_SYNC_API_KEY || 'simoncer_secret_sync_key_2026';

/**
 * Inisialisasi berkas basis data penyimpanan lokal
 */
export function initDataStore(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_FILE)) {
      fs.writeFileSync(STORE_FILE, JSON.stringify(INITIAL_INSPECTIONS, null, 2), 'utf8');
      console.log(`[Sync Engine] Inisialisasi basis data SIMONCER di ${STORE_FILE} (${INITIAL_INSPECTIONS.length} sesi awal).`);
    }
  } catch (err) {
    console.error('[Sync Engine] Gagal menginisialisasi basis data store:', err);
  }
}

/**
 * Membaca data inspeksi dari berkas penyimpanan
 */
export function getStoredInspections(): any[] {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('[Sync Engine] Gagal membaca simoncer_store.json, menggunakan data mock awal:', err);
  }
  return INITIAL_INSPECTIONS;
}

/**
 * Menyimpan data inspeksi ke berkas penyimpanan
 */
export function saveStoredInspections(inspections: any[]): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(inspections, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('[Sync Engine] Gagal menulis ke simoncer_store.json:', err);
    return false;
  }
}

/**
 * Verifikasi API Key Autentikasi Sinkronisasi
 */
export function verifySyncAuth(req: express.Request): boolean {
  const currentKey = process.env.SIMONCER_SYNC_API_KEY || DEFAULT_SYNC_API_KEY;

  const xApiKey = req.headers['x-api-key'];
  const authHeader = req.headers['authorization'];
  const queryKey = req.query.api_key;

  if (xApiKey && String(xApiKey).trim() === currentKey) return true;
  if (queryKey && String(queryKey).trim() === currentKey) return true;

  if (authHeader) {
    const parts = authHeader.split(' ');
    if (parts.length === 2 && (parts[0] === 'Bearer' || parts[0] === 'ApiKey')) {
      if (parts[1].trim() === currentKey) return true;
    }
  }

  return false;
}

/**
 * Mendaftarkan seluruh Router REST API Sinkronisasi ke Express App
 */
export function registerSyncRoutes(app: express.Express): void {
  initDataStore();

  // =========================================================================
  // 1. STATUS & DOKUMENTASI API SINKRONISASI (Public check)
  // =========================================================================
  app.get('/api/v1/sync/status', (req, res) => {
    const inspections = getStoredInspections();
    const isAuthenticated = verifySyncAuth(req);

    res.json({
      success: true,
      service: 'SIMONCER v2 Data Synchronization REST API',
      institution: 'Balai Besar Pengawas Obat dan Makanan (BBPOM) di Semarang',
      version: '2.0.0',
      status: 'ONLINE',
      serverTime: new Date().toISOString(),
      totalRecords: inspections.length,
      authenticated: isAuthenticated,
      authMethod: 'Header "x-api-key" atau "Authorization: Bearer <API_KEY>"',
      defaultApiKey: 'simoncer_secret_sync_key_2026',
      endpoints: {
        status: 'GET /api/v1/sync/status',
        listInspections: 'GET /api/v1/sync/inspections?status={STATUS}&type={TIPE}&since={YYYY-MM-DD}&q={QUERY}&limit={LIMIT}&page={PAGE}',
        detailInspection: 'GET /api/v1/sync/inspections/:idOrCapaCode',
        summaryStatistics: 'GET /api/v1/sync/summary',
        exportAllJson: 'GET /api/v1/sync/export/json',
        pushDataToSimoncer: 'POST /api/v1/sync/push',
        triggerPushWebhook: 'POST /api/v1/sync/webhooks/trigger',
        testWebhookConnection: 'POST /api/v1/sync/webhooks/test',
      },
    });
  });

  // =========================================================================
  // 2. GET DAFTAR SESI PEMERIKSAAN CAPA (FILTER & PAGINATION)
  // =========================================================================
  app.get('/api/v1/sync/inspections', (req, res) => {
    if (!verifySyncAuth(req)) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED_ACCESS',
        message: 'Akses ditolak: API Key sinkronisasi tidak valid atau belum disertakan.',
        instruction: 'Gunakan header "x-api-key: simoncer_secret_sync_key_2026" atau "Authorization: Bearer simoncer_secret_sync_key_2026" atau sertakan query parameter "?api_key=simoncer_secret_sync_key_2026".',
      });
    }

    const {
      status,
      type,
      since,
      updated_after,
      q,
      limit = '50',
      page = '1',
      include_findings = 'true',
    } = req.query;

    let list = getStoredInspections();

    // Filter status jika ada
    if (status && status !== 'ALL') {
      const targetStatus = String(status).toUpperCase();
      list = list.filter((i) => i.status === targetStatus);
    }

    // Filter tipe sarana
    if (type) {
      const targetType = String(type).toLowerCase();
      list = list.filter((i) => (i.facility?.type || '').toLowerCase().includes(targetType));
    }

    // Filter perubahan sejak tanggal tertentu
    const sinceDate = since || updated_after;
    if (sinceDate) {
      const filterTimestamp = new Date(String(sinceDate)).getTime();
      if (!isNaN(filterTimestamp)) {
        list = list.filter((i) => {
          const itemTime = new Date(i.lastUpdated || i.inspectionDate || 0).getTime();
          return itemTime >= filterTimestamp;
        });
      }
    }

    // Filter pencarian teks
    if (q) {
      const query = String(q).toLowerCase();
      list = list.filter(
        (i) =>
          (i.facility?.name || '').toLowerCase().includes(query) ||
          (i.capaCode || '').toLowerCase().includes(query) ||
          (i.facility?.licenseNo || '').toLowerCase().includes(query) ||
          (i.leadAuditor || '').toLowerCase().includes(query) ||
          (i.srikandiLetter?.letterNo || '').toLowerCase().includes(query)
      );
    }

    const total = list.length;
    const numLimit = Math.min(Math.max(parseInt(String(limit), 10) || 50, 1), 500);
    const numPage = Math.max(parseInt(String(page), 10) || 1, 1);
    const totalPages = Math.ceil(total / numLimit) || 1;
    const startIndex = (numPage - 1) * numLimit;
    const pagedList = list.slice(startIndex, startIndex + numLimit);

    // Format data output
    const data = pagedList.map((ins) => {
      const findingsList = Array.isArray(ins.findings) ? ins.findings : [];
      const findingsSummary = {
        total: findingsList.length,
        kritis: findingsList.filter((f: any) => f.category === 'KRITIS').length,
        mayor: findingsList.filter((f: any) => f.category === 'MAYOR').length,
        minor: findingsList.filter((f: any) => f.category === 'MINOR').length,
        closed: findingsList.filter((f: any) => f.capa?.evaluationStatus === 'CLOSED').length,
        open: findingsList.filter((f: any) => f.capa?.evaluationStatus !== 'CLOSED').length,
      };

      return {
        id: ins.id,
        capaCode: ins.capaCode,
        facility: ins.facility,
        inspectionDate: ins.inspectionDate,
        inspectionScope: ins.inspectionScope,
        leadAuditor: ins.leadAuditor,
        assignedOfficer: ins.assignedOfficer,
        auditorTeam: ins.auditorTeam,
        status: ins.status,
        srikandiLetter: ins.srikandiLetter,
        srikandiWorkflow: ins.srikandiWorkflow,
        findingsSummary,
        findings: include_findings === 'false' ? undefined : findingsList,
        sibergasSurvey: ins.sibergasSurvey,
        notificationsCount: Array.isArray(ins.notifications) ? ins.notifications.length : 0,
        lastUpdated: ins.lastUpdated || ins.inspectionDate,
      };
    });

    return res.json({
      success: true,
      meta: {
        total,
        page: numPage,
        limit: numLimit,
        totalPages,
        returnedCount: data.length,
        syncTimestamp: new Date().toISOString(),
        filtersApplied: { status, type, since: sinceDate, q },
      },
      data,
    });
  });

  // =========================================================================
  // 3. GET DETAIL 1 SESI PEMERIKSAAN LENGKAP
  // =========================================================================
  app.get('/api/v1/sync/inspections/:idOrCapaCode', (req, res) => {
    if (!verifySyncAuth(req)) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED_ACCESS',
        message: 'Akses ditolak: API Key sinkronisasi tidak valid.',
      });
    }

    const { idOrCapaCode } = req.params;
    const list = getStoredInspections();
    const query = idOrCapaCode.toLowerCase().trim();

    const found = list.find(
      (i) =>
        i.id.toLowerCase() === query ||
        (i.capaCode && i.capaCode.toLowerCase() === query)
    );

    if (!found) {
      return res.status(404).json({
        success: false,
        error: 'NOT_FOUND',
        message: `Pemeriksaan dengan ID atau Kode CAPA "${idOrCapaCode}" tidak ditemukan di database SIMONCER.`,
      });
    }

    return res.json({
      success: true,
      syncTimestamp: new Date().toISOString(),
      data: found,
    });
  });

  // =========================================================================
  // 4. GET REKAP AGREGASI / STATISTIK SINKRONISASI
  // =========================================================================
  app.get('/api/v1/sync/summary', (req, res) => {
    if (!verifySyncAuth(req)) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED_ACCESS',
        message: 'Akses ditolak: API Key sinkronisasi tidak valid.',
      });
    }

    const list = getStoredInspections();
    const statusCounts: Record<string, number> = {};
    const facilityTypeCounts: Record<string, number> = {};
    let totalFindings = 0;
    let closedFindings = 0;
    let openFindings = 0;
    let sibergasCompleted = 0;
    let needsAdminCoverLetter = 0;

    for (const item of list) {
      statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
      const fType = item.facility?.type || 'Lainnya';
      facilityTypeCounts[fType] = (facilityTypeCounts[fType] || 0) + 1;

      if (item.sibergasSurvey?.completed) sibergasCompleted++;
      if (item.srikandiWorkflow?.needsAdminCoverLetter) needsAdminCoverLetter++;

      if (Array.isArray(item.findings)) {
        totalFindings += item.findings.length;
        for (const f of item.findings) {
          if (f.capa?.evaluationStatus === 'CLOSED') {
            closedFindings++;
          } else {
            openFindings++;
          }
        }
      }
    }

    return res.json({
      success: true,
      syncTimestamp: new Date().toISOString(),
      summary: {
        totalSessions: list.length,
        byStatus: statusCounts,
        byFacilityType: facilityTypeCounts,
        findings: {
          total: totalFindings,
          closed: closedFindings,
          open: openFindings,
          completionPercentage: totalFindings > 0 ? Number(((closedFindings / totalFindings) * 100).toFixed(1)) : 0,
        },
        srikandiIntegration: {
          needsAdminCoverLetter,
        },
        sibergasSurveys: {
          completed: sibergasCompleted,
          pending: list.length - sibergasCompleted,
        },
      },
    });
  });

  // =========================================================================
  // 5. EXPORT FULL JSON FILE
  // =========================================================================
  app.get('/api/v1/sync/export/json', (req, res) => {
    if (!verifySyncAuth(req)) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED_ACCESS',
        message: 'Akses ditolak: API Key sinkronisasi tidak valid.',
      });
    }

    const list = getStoredInspections();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="simoncer_sync_export_${new Date().toISOString().slice(0, 10)}.json"`
    );
    return res.send(JSON.stringify(list, null, 2));
  });

  // =========================================================================
  // 6. POST MENERIMA DATA DARI APLIKASI LAIN (TWO-WAY SYNC)
  // =========================================================================
  app.post('/api/v1/sync/push', (req, res) => {
    if (!verifySyncAuth(req)) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED_ACCESS',
        message: 'Akses ditolak: API Key sinkronisasi tidak valid.',
      });
    }

    const { inspections, inspection } = req.body;
    const currentList = getStoredInspections();
    let updatedCount = 0;
    let insertedCount = 0;

    const itemsToProcess = Array.isArray(inspections) ? inspections : inspection ? [inspection] : [];

    if (itemsToProcess.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Payload tidak valid: Sertakan "inspections" (array) atau "inspection" (object).',
      });
    }

    for (const item of itemsToProcess) {
      if (!item.id && !item.capaCode) continue;

      const existingIndex = currentList.findIndex(
        (c) => c.id === item.id || (item.capaCode && c.capaCode === item.capaCode)
      );

      if (existingIndex >= 0) {
        currentList[existingIndex] = {
          ...currentList[existingIndex],
          ...item,
          lastUpdated: new Date().toISOString(),
        };
        updatedCount++;
      } else {
        currentList.unshift({
          ...item,
          id: item.id || `INS-${new Date().getFullYear()}-${String(currentList.length + 1).padStart(3, '0')}`,
          createdAt: item.createdAt || new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
        });
        insertedCount++;
      }
    }

    saveStoredInspections(currentList);

    return res.json({
      success: true,
      message: `Sinkronisasi berhasil: ${updatedCount} diperbarui, ${insertedCount} ditambahkan.`,
      stats: { updatedCount, insertedCount, totalRecords: currentList.length },
      syncTimestamp: new Date().toISOString(),
    });
  });

  // =========================================================================
  // 7. WEBHOOK: TRIGGER PUSH DATA KE APLIKASI LAIN
  // =========================================================================
  app.post('/api/v1/sync/webhooks/trigger', async (req, res) => {
    if (!verifySyncAuth(req)) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED_ACCESS',
        message: 'Akses ditolak: API Key sinkronisasi tidak valid.',
      });
    }

    const { targetUrl, authHeader, event = 'MANUAL_SYNC_TRIGGER', filterStatus } = req.body;

    if (!targetUrl || !targetUrl.startsWith('http')) {
      return res.status(400).json({
        success: false,
        message: 'targetUrl wajib berupa URL HTTP/HTTPS yang valid.',
      });
    }

    let list = getStoredInspections();
    if (filterStatus && filterStatus !== 'ALL') {
      list = list.filter((i) => i.status === filterStatus);
    }

    const payload = {
      source: 'SIMONCER v2 - BBPOM di Semarang',
      event,
      timestamp: new Date().toISOString(),
      totalRecords: list.length,
      data: list,
    };

    const startTime = Date.now();
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'SIMONCER-SyncEngine/2.0',
      };
      if (authHeader) {
        headers['Authorization'] = authHeader.startsWith('Bearer ') ? authHeader : `Bearer ${authHeader}`;
      }

      const response = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const durationMs = Date.now() - startTime;
      const responseText = await response.text();
      let responseData: any = responseText;
      try {
        responseData = JSON.parse(responseText);
      } catch {}

      return res.json({
        success: response.ok,
        httpStatus: response.status,
        durationMs,
        targetUrl,
        recordsSent: list.length,
        responseRaw: responseData,
        message: response.ok
          ? `Data berhasil dikirimkan ke aplikasi tujuan (HTTP ${response.status}) dalam ${durationMs}ms.`
          : `Aplikasi tujuan merespons dengan kode HTTP ${response.status}.`,
      });
    } catch (err: any) {
      const durationMs = Date.now() - startTime;
      return res.status(502).json({
        success: false,
        error: 'WEBHOOK_DISPATCH_FAILED',
        message: `Koneksi gagal ke target ${targetUrl}: ${err.message || 'Koneksi jaringan terputus'}`,
        durationMs,
        targetUrl,
      });
    }
  });

  // =========================================================================
  // 8. WEBHOOK: TEST KONEKSI KE APLIKASI LAIN
  // =========================================================================
  app.post('/api/v1/sync/webhooks/test', async (req, res) => {
    const { targetUrl, authHeader } = req.body;

    if (!targetUrl || !targetUrl.startsWith('http')) {
      return res.status(400).json({
        success: false,
        message: 'targetUrl wajib berupa URL HTTP/HTTPS yang valid.',
      });
    }

    const payload = {
      source: 'SIMONCER v2 - BBPOM di Semarang',
      event: 'TEST_CONNECTION',
      timestamp: new Date().toISOString(),
      message: 'Uji coba koneksi sinkronisasi data dari aplikasi SIMONCER berhasil terhubung.',
      sampleData: {
        capaCode: 'CAPA-2026-SRN01',
        facilityName: 'PT Farma Husada Sejahtera',
        status: 'TERVALIDASI',
      },
    };

    const startTime = Date.now();
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'SIMONCER-SyncEngine/2.0',
      };
      if (authHeader) {
        headers['Authorization'] = authHeader.startsWith('Bearer ') ? authHeader : `Bearer ${authHeader}`;
      }

      const response = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const durationMs = Date.now() - startTime;
      const responseText = await response.text();

      return res.json({
        success: response.ok,
        httpStatus: response.status,
        durationMs,
        targetUrl,
        message: response.ok
          ? `Tes webhook berhasil! Aplikasi tujuan merespons HTTP ${response.status} dalam ${durationMs}ms.`
          : `Aplikasi tujuan merespons dengan kode HTTP ${response.status}.`,
        rawResponsePreview: responseText.slice(0, 300),
      });
    } catch (err: any) {
      return res.status(502).json({
        success: false,
        error: 'TEST_FAILED',
        message: `Koneksi gagal ke ${targetUrl}: ${err.message}`,
      });
    }
  });

  // =========================================================================
  // 9. INTERNAL: SYNC ANTARA FRONTEND SIMONCER DENGAN BACKEND STORE
  // =========================================================================
  app.post('/api/internal/sync-store', (req, res) => {
    const { inspections } = req.body;
    if (Array.isArray(inspections) && inspections.length > 0) {
      saveStoredInspections(inspections);
      return res.json({ success: true, count: inspections.length });
    }
    return res.status(400).json({ success: false, message: 'Invalid inspections array' });
  });

  app.get('/api/internal/load-store', (_req, res) => {
    const data = getStoredInspections();
    return res.json({ success: true, data });
  });

  console.log('[Sync Engine] Rute REST API Sinkronisasi v1 siap aktif pada /api/v1/sync/*');
}
