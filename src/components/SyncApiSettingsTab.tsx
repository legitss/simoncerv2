import React, { useState } from 'react';
import { 
  Share2, 
  Key, 
  Copy, 
  Check, 
  Eye, 
  EyeOff, 
  Play, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Globe, 
  Code, 
  Terminal, 
  Server, 
  Database, 
  ExternalLink,
  RefreshCw,
  Sliders,
  ShieldCheck
} from 'lucide-react';

export const SyncApiSettingsTab: React.FC = () => {
  const [apiKeyShow, setApiKeyShow] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [selectedSnippetLang, setSelectedSnippetLang] = useState<'CURL' | 'JS' | 'PYTHON' | 'PHP'>('CURL');

  // Live Test State
  const [testEndpoint, setTestEndpoint] = useState<'status' | 'inspections' | 'summary'>('status');
  const [liveTestLoading, setLiveTestLoading] = useState(false);
  const [liveTestResult, setLiveTestResult] = useState<string | null>(null);

  // Webhook Push State
  const [webhookTargetUrl, setWebhookTargetUrl] = useState('');
  const [webhookAuthToken, setWebhookAuthToken] = useState('');
  const [webhookFilterStatus, setWebhookFilterStatus] = useState('ALL');
  const [webhookSending, setWebhookSending] = useState(false);
  const [webhookTestLoading, setWebhookTestLoading] = useState(false);
  const [webhookResult, setWebhookResult] = useState<{
    success: boolean;
    message: string;
    httpStatus?: number;
    durationMs?: number;
    recordsSent?: number;
    responseRaw?: any;
  } | null>(null);

  const defaultApiKey = 'simoncer_secret_sync_key_2026';
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const baseApiUrl = `${origin}/api/v1/sync`;

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(defaultApiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCopyEndpoint = (path: string) => {
    navigator.clipboard.writeText(`${origin}${path}`);
    setCopiedEndpoint(path);
    setTimeout(() => setCopiedEndpoint(null), 2000);
  };

  const handleRunLiveTest = async (endpoint: 'status' | 'inspections' | 'summary') => {
    setLiveTestLoading(true);
    setLiveTestResult(null);
    setTestEndpoint(endpoint);

    try {
      let targetPath = `/api/v1/sync/${endpoint}`;
      if (endpoint === 'inspections') {
        targetPath += '?limit=3';
      }

      const res = await fetch(targetPath, {
        method: 'GET',
        headers: {
          'x-api-key': defaultApiKey,
          'Accept': 'application/json',
        },
      });

      const json = await res.json();
      setLiveTestResult(JSON.stringify(json, null, 2));
    } catch (err: any) {
      setLiveTestResult(JSON.stringify({ error: 'Koneksi gagal', detail: err?.message || String(err) }, null, 2));
    } finally {
      setLiveTestLoading(false);
    }
  };

  const handleTriggerPushWebhook = async () => {
    if (!webhookTargetUrl.trim() || !webhookTargetUrl.startsWith('http')) {
      alert('Silakan masukkan URL tujuan HTTP/HTTPS yang valid.');
      return;
    }

    setWebhookSending(true);
    setWebhookResult(null);

    try {
      const res = await fetch('/api/v1/sync/webhooks/trigger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': defaultApiKey,
        },
        body: JSON.stringify({
          targetUrl: webhookTargetUrl.trim(),
          authHeader: webhookAuthToken.trim() || undefined,
          filterStatus: webhookFilterStatus,
          event: 'MANUAL_DASHBOARD_PUSH',
        }),
      });

      const json = await res.json();
      setWebhookResult({
        success: json.success,
        message: json.message || 'Proses selesai',
        httpStatus: json.httpStatus,
        durationMs: json.durationMs,
        recordsSent: json.recordsSent,
        responseRaw: json.responseRaw,
      });
    } catch (err: any) {
      setWebhookResult({
        success: false,
        message: `Gagal mengirim: ${err.message || 'Koneksi jaringan terputus'}`,
      });
    } finally {
      setWebhookSending(false);
    }
  };

  const handleTestPingWebhook = async () => {
    if (!webhookTargetUrl.trim() || !webhookTargetUrl.startsWith('http')) {
      alert('Silakan masukkan URL tujuan HTTP/HTTPS yang valid.');
      return;
    }

    setWebhookTestLoading(true);
    setWebhookResult(null);

    try {
      const res = await fetch('/api/v1/sync/webhooks/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': defaultApiKey,
        },
        body: JSON.stringify({
          targetUrl: webhookTargetUrl.trim(),
          authHeader: webhookAuthToken.trim() || undefined,
        }),
      });

      const json = await res.json();
      setWebhookResult({
        success: json.success,
        message: json.message || 'Tes ping selesai',
        httpStatus: json.httpStatus,
        durationMs: json.durationMs,
        responseRaw: json.rawResponsePreview,
      });
    } catch (err: any) {
      setWebhookResult({
        success: false,
        message: `Tes ping gagal: ${err.message}`,
      });
    } finally {
      setWebhookTestLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-[#1e3a5f] dark:text-slate-200">
      
      {/* 1. Header Banner & Status */}
      <div className="bpom-hero-gradient p-5 rounded-2xl border border-blue-400/40 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/95 dark:bg-slate-800 text-blue-700 dark:text-sky-400 border border-blue-300 dark:border-slate-700 shadow-sm flex items-center justify-center shrink-0">
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-base text-[#1e3a5f] dark:text-white">
                API Sinkronisasi Data Antar-Aplikasi (REST API v1)
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500 text-white font-extrabold shadow-2xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                ONLINE & SIAP PAKAI
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
              Kirim dan sinkronkan data hasil pemeriksaan CAPA, status SRIKANDI TTE, dan butir temuan dari SIMONCER ke aplikasi lain (Aplikasi Pusat BPOM, Portal Dinas Kesehatan, atau Sistem Manajemen Sarana Eksternal).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
          <a
            href="/api/v1/sync/export/json"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-white/90 hover:bg-white dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 shadow-xs flex items-center gap-1.5 transition-all"
            title="Download seluruh data CAPA dalam format JSON utuh"
          >
            <Download className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
            <span>Ekspor Semua JSON</span>
          </a>
        </div>
      </div>

      {/* 2. Authentication Credentials Card */}
      <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-amber-500" />
            <h4 className="font-bold text-sm text-[#1e3a5f] dark:text-white">Kredensial Autentikasi API Key</h4>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Diteruskan via HTTP Header <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">x-api-key</code>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <input
              type={apiKeyShow ? 'text' : 'password'}
              readOnly
              value={defaultApiKey}
              className="w-full font-mono text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 pr-20 select-all"
            />
            <button
              type="button"
              onClick={() => setApiKeyShow(!apiKeyShow)}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-xs flex items-center gap-1 cursor-pointer"
            >
              {apiKeyShow ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyApiKey}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              copiedKey
                ? 'bg-emerald-600 text-white'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-xs'
            }`}
          >
            {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedKey ? 'Kunci Disalin!' : 'Salin API Key'}</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Kunci ini dapat diubah melalui konfigurasi <code className="font-mono text-emerald-700 dark:text-emerald-400">SIMONCER_SYNC_API_KEY</code> di dalam berkas <code className="font-mono">.env</code> server.
        </p>
      </div>

      {/* 3. Daftar Endpoint REST API Tersedia */}
      <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            <h4 className="font-bold text-sm text-[#1e3a5f] dark:text-white">Daftar Endpoint API Sinkronisasi</h4>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Base: {baseApiUrl}</span>
        </div>

        <div className="space-y-2.5">
          {/* Endpoint 1: List Inspections */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-mono font-bold rounded">GET</span>
                <code className="text-xs font-mono font-bold text-blue-900 dark:text-sky-300">/api/v1/sync/inspections</code>
                <span className="text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-sky-300 px-1.5 py-0.5 rounded font-medium">Utama</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Mengambil daftar seluruh sesi CAPA. Mendukung filter: <code className="font-mono">?status=TERVALIDASI</code>, <code className="font-mono">?type=Farmasi</code>, <code className="font-mono">?since=2026-09-01</code>, <code className="font-mono">?limit=50&page=1</code>.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyEndpoint('/api/v1/sync/inspections')}
                className="p-1.5 bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 cursor-pointer"
                title="Salin URL Lengkap"
              >
                {copiedEndpoint === '/api/v1/sync/inspections' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => handleRunLiveTest('inspections')}
                className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Play className="w-3 h-3" />
                <span>Test JSON</span>
              </button>
            </div>
          </div>

          {/* Endpoint 2: Detail 1 Sesi */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-mono font-bold rounded">GET</span>
                <code className="text-xs font-mono font-bold text-blue-900 dark:text-sky-300">/api/v1/sync/inspections/:idOrCapaCode</code>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Mengambil detail 1 sesi lengkap (seluruh butir temuan, dokumen CAPA sarana, lembar evaluasi auditor, surat SRIKANDI TTE, dan kuesioner SIBERGAS). Contoh: <code className="font-mono">/api/v1/sync/inspections/CAPA-2026-SRN01</code>.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyEndpoint('/api/v1/sync/inspections/CAPA-2026-SRN01')}
                className="p-1.5 bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 cursor-pointer"
                title="Salin URL Lengkap"
              >
                {copiedEndpoint === '/api/v1/sync/inspections/CAPA-2026-SRN01' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Endpoint 3: Summary Statistics */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-mono font-bold rounded">GET</span>
                <code className="text-xs font-mono font-bold text-blue-900 dark:text-sky-300">/api/v1/sync/summary</code>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Mengambil agregasi rekapitulasi data: jumlah sesi per status, persentase temuan selesai (Closed vs Open), status SLA, dan survei integritas.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyEndpoint('/api/v1/sync/summary')}
                className="p-1.5 bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 cursor-pointer"
                title="Salin URL Lengkap"
              >
                {copiedEndpoint === '/api/v1/sync/summary' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => handleRunLiveTest('summary')}
                className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Play className="w-3 h-3" />
                <span>Test JSON</span>
              </button>
            </div>
          </div>

          {/* Endpoint 4: Push Data from other app */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-amber-600 text-white text-[10px] font-mono font-bold rounded">POST</span>
                <code className="text-xs font-mono font-bold text-blue-900 dark:text-sky-300">/api/v1/sync/push</code>
                <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded font-medium">Sinkronisasi 2 Arah</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Aplikasi eksternal dapat mengirimkan data / tanggapan baru ke SIMONCER dengan mem-POST JSON: <code className="font-mono">&#123; "inspections": [...] &#125;</code>.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyEndpoint('/api/v1/sync/push')}
                className="p-1.5 bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 cursor-pointer"
                title="Salin URL Lengkap"
              >
                {copiedEndpoint === '/api/v1/sync/push' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Live Test Console Result Box */}
        {liveTestResult && (
          <div className="mt-4 p-3.5 bg-slate-900 text-slate-100 rounded-xl border border-slate-800 space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between text-xs pb-1 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="font-mono font-bold text-emerald-400">Respons Hasil Uji Coba: /api/v1/sync/{testEndpoint}</span>
              </div>
              <button
                type="button"
                onClick={() => setLiveTestResult(null)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <pre className="font-mono text-[11px] max-h-56 overflow-y-auto leading-relaxed text-emerald-300 selection:bg-emerald-700">
              {liveTestResult}
            </pre>
          </div>
        )}
      </div>

      {/* 4. Form Webhook: SIMONCER Push Data ke Aplikasi Lain */}
      <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-600" />
            <h4 className="font-bold text-sm text-[#1e3a5f] dark:text-white">Kirim Data Langsung ke Aplikasi Lain (Webhook Push)</h4>
          </div>
          <span className="text-[11px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded font-bold">
            Fitur Sinkronisasi Aktif
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          Masukkan URL endpoint penerima pada aplikasi lain. SIMONCER akan mengirimkan paket data dalam format JSON melalui metode <code className="font-mono">HTTP POST</code>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              URL Webhook Aplikasi Tujuan <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              placeholder="https://aplikasi-eksternal.go.id/api/sync-simoncer"
              value={webhookTargetUrl}
              onChange={(e) => setWebhookTargetUrl(e.target.value)}
              className="w-full text-xs font-mono px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Authorization Token Aplikasi Tujuan (Opsional)
            </label>
            <input
              type="text"
              placeholder="Bearer secret_token_aplikasi_tujuan"
              value={webhookAuthToken}
              onChange={(e) => setWebhookAuthToken(e.target.value)}
              className="w-full text-xs font-mono px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Filter Data yang Dikirim
            </label>
            <select
              value={webhookFilterStatus}
              onChange={(e) => setWebhookFilterStatus(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-medium"
            >
              <option value="ALL">Semua Sesi Pemeriksaan</option>
              <option value="TERVALIDASI">Hanya Status TERVALIDASI / SELESAI</option>
              <option value="EVALUASI_PETUGAS">Hanya Status Evaluasi Petugas</option>
              <option value="MENUNGGU_CAPA">Hanya Status Menunggu CAPA</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-2 flex-wrap">
          <button
            type="button"
            onClick={handleTriggerPushWebhook}
            disabled={webhookSending}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{webhookSending ? 'Mengirim Data...' : 'Kirim Data Sinkronisasi Sekarang'}</span>
          </button>

          <button
            type="button"
            onClick={handleTestPingWebhook}
            disabled={webhookTestLoading}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${webhookTestLoading ? 'animate-spin' : ''}`} />
            <span>Tes Ping Koneksi Webhook</span>
          </button>
        </div>

        {/* Webhook Result Notification */}
        {webhookResult && (
          <div className={`p-3.5 rounded-xl border text-xs space-y-1.5 animate-in fade-in ${
            webhookResult.success
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
          }`}>
            <div className="flex items-center gap-2 font-bold">
              {webhookResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
              <span>{webhookResult.message}</span>
            </div>
            {webhookResult.httpStatus && (
              <div className="text-[11px] font-mono flex items-center gap-3">
                <span>Status HTTP: {webhookResult.httpStatus}</span>
                {webhookResult.durationMs && <span>Latensi: {webhookResult.durationMs}ms</span>}
                {webhookResult.recordsSent !== undefined && <span>Data Terkirim: {webhookResult.recordsSent} sesi</span>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. Contoh Kode Integrasi untuk Aplikasi Lain */}
      <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-purple-600" />
            <h4 className="font-bold text-sm text-[#1e3a5f] dark:text-white">Contoh Kode Integrasi (Untuk Developer Aplikasi Lain)</h4>
          </div>
          
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            {(['CURL', 'JS', 'PYTHON', 'PHP'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedSnippetLang(lang)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedSnippetLang === lang
                    ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-sky-300 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <pre className="p-4 bg-slate-950 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
            {selectedSnippetLang === 'CURL' && `# 1. Ambil seluruh data sesi pemeriksaan CAPA dari SIMONCER:
curl -X GET "${origin}/api/v1/sync/inspections?status=ALL&limit=50" \\
  -H "x-api-key: ${defaultApiKey}" \\
  -H "Accept: application/json"

# 2. Ambil detail spesifik 1 sesi (dengan temuan & evaluasi):
curl -X GET "${origin}/api/v1/sync/inspections/CAPA-2026-SRN01" \\
  -H "x-api-key: ${defaultApiKey}"`}

            {selectedSnippetLang === 'JS' && `// Node.js atau Browser JavaScript (Fetch API)
async function syncFromSimoncer() {
  const url = '${origin}/api/v1/sync/inspections?limit=50';
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-api-key': '${defaultApiKey}',
      'Accept': 'application/json'
    }
  });

  const result = await response.json();
  if (result.success) {
    console.log(\`Berhasil sinkron \${result.data.length} sesi dari SIMONCER!\`);
    // Lakukan pembaruan di database aplikasi Anda di sini
  }
}
syncFromSimoncer();`}

            {selectedSnippetLang === 'PYTHON' && `import requests

# Python script untuk sinkronisasi data dari SIMONCER
url = "${origin}/api/v1/sync/inspections"
headers = {
    "x-api-key": "${defaultApiKey}"
}
params = {
    "limit": 50,
    "include_findings": "true"
}

response = requests.get(url, headers=headers, params=params)
if response.status_code == 200:
    data = response.json()
    print(f"Total Sesi: {data['meta']['total']}")
    for item in data["data"]:
        print(f"[{item['capaCode']}] {item['facility']['name']} -> Status: {item['status']}")
else:
    print(f"Gagal: HTTP {response.status_code}")`}

            {selectedSnippetLang === 'PHP' && `<?php
// PHP cURL Sinkronisasi SIMONCER
$curl = curl_init();
curl_setopt_array($curl, [
    CURLOPT_URL => "${origin}/api/v1/sync/inspections?limit=50",
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        "x-api-key: ${defaultApiKey}",
        "Accept: application/json"
    ]
]);

$response = curl_exec($curl);
curl_close($curl);

$result = json_decode($response, true);
if ($result && $result['success']) {
    foreach ($result['data'] as $session) {
        // Simpan / update ke database aplikasi Anda
        echo "Sesi: " . $session['capaCode'] . " - Sarana: " . $session['facility']['name'] . "\\n";
    }
}
?>`}
          </pre>

          <button
            type="button"
            onClick={() => {
              let snippet = '';
              if (selectedSnippetLang === 'CURL') {
                snippet = `curl -X GET "${origin}/api/v1/sync/inspections?status=ALL&limit=50" -H "x-api-key: ${defaultApiKey}" -H "Accept: application/json"`;
              } else if (selectedSnippetLang === 'JS') {
                snippet = `const res = await fetch('${origin}/api/v1/sync/inspections', { headers: { 'x-api-key': '${defaultApiKey}' } });\nconst data = await res.json();`;
              } else if (selectedSnippetLang === 'PYTHON') {
                snippet = `import requests\nres = requests.get('${origin}/api/v1/sync/inspections', headers={'x-api-key': '${defaultApiKey}'})\nprint(res.json())`;
              } else {
                snippet = `<?php $res = file_get_contents('${origin}/api/v1/sync/inspections', false, stream_context_create(['http' => ['header' => 'x-api-key: ${defaultApiKey}']])); ?>`;
              }
              navigator.clipboard.writeText(snippet);
              alert('Contoh kode berhasil disalin ke clipboard!');
            }}
            className="absolute right-3 top-3 p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold cursor-pointer border border-slate-700"
            title="Salin cuplikan kode"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
