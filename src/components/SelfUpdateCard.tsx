import React, { useState } from 'react';
import {
  Rocket,
  Search,
  ArrowUpCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  GitBranch,
} from 'lucide-react';

interface UpdateStatusResponse {
  success: boolean;
  branch?: string;
  remoteUrl?: string;
  currentCommit?: string;
  remoteCommit?: string;
  behindCount?: number;
  hasUpdate?: boolean;
  commits?: string[];
  checkedAt?: string;
  message?: string;
}

export const SelfUpdateCard: React.FC = () => {
  const [status, setStatus] = useState<'IDLE' | 'CHECKING' | 'UP_TO_DATE' | 'UPDATE_AVAILABLE' | 'UPDATING' | 'UPDATED' | 'ERROR'>('IDLE');
  const [info, setInfo] = useState<UpdateStatusResponse | null>(null);
  const [updateMsg, setUpdateMsg] = useState<string>('');

  const handleCheckUpdate = async () => {
    setStatus('CHECKING');
    setUpdateMsg('');
    try {
      const res = await fetch('/api/system/update-status');
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setStatus('ERROR');
        setUpdateMsg('Server backend perlu di-restart agar endpoint Cek Update aktif (respons bukan JSON).');
        return;
      }
      const data: UpdateStatusResponse = await res.json();
      setInfo(data);
      if (!data.success) {
        setStatus('ERROR');
        setUpdateMsg(data.message || 'Gagal memeriksa pembaruan.');
      } else if (data.hasUpdate) {
        setStatus('UPDATE_AVAILABLE');
      } else {
        setStatus('UP_TO_DATE');
      }
    } catch (err: any) {
      setStatus('ERROR');
      setUpdateMsg(err?.message || 'Tidak dapat terhubung ke server SIMONCER.');
    }
  };

  const handleApplyUpdate = async () => {
    setStatus('UPDATING');
    setUpdateMsg('');
    try {
      const res = await fetch('/api/system/apply-update', { method: 'POST' });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setStatus('ERROR');
        setUpdateMsg('Server backend perlu di-restart agar endpoint Update aktif (respons bukan JSON).');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setStatus('UPDATED');
        setUpdateMsg(data.message || 'Aplikasi berhasil diperbarui!');
      } else {
        setStatus('ERROR');
        setUpdateMsg(data.message || 'Gagal menerapkan pembaruan.');
      }
    } catch (err: any) {
      setStatus('ERROR');
      setUpdateMsg(err?.message || 'Gagal menjalankan pembaruan.');
    }
  };

  const renderStatusBadge = () => {
    switch (status) {
      case 'IDLE':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700/70">
            Belum diperiksa
          </span>
        );
      case 'CHECKING':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700/70 flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Memeriksa...</span>
          </span>
        );
      case 'UP_TO_DATE':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/70 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Versi Terbaru ({info?.currentCommit})</span>
          </span>
        );
      case 'UPDATE_AVAILABLE':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200 border border-emerald-400 animate-pulse flex items-center gap-1.5">
            <ArrowUpCircle className="w-3.5 h-3.5" />
            <span>Update Tersedia ({info?.behindCount} pembaruan)</span>
          </span>
        );
      case 'UPDATING':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-300 flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Mengunduh &amp; Memasang...</span>
          </span>
        );
      case 'UPDATED':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Berhasil Diperbarui!</span>
          </span>
        );
      case 'ERROR':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-300 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Kendala Pemeriksaan</span>
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl border-2 border-emerald-500/40 bg-emerald-50/40 dark:bg-[#071a14] space-y-3 shadow-xs">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#1e3a5f] dark:text-white leading-tight">
              Pembaruan Aplikasi 1-Klik (Self-Update)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Klik <strong>Cek Update</strong> untuk memeriksa versi terbaru dari repository Git. Data pemeriksaan, pengaturan, dan sesi WhatsApp tetap aman 100% saat update.
            </p>
          </div>
        </div>
        <div className="shrink-0">{renderStatusBadge()}</div>
      </div>

      {/* Commit / Version Details */}
      {info?.success && (
        <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-emerald-200 dark:border-emerald-900/60 text-xs space-y-1.5">
          <div className="flex items-center justify-between flex-wrap gap-2 text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <GitBranch className="w-3.5 h-3.5 text-emerald-600" />
              <span>Branch: <strong>{info.branch}</strong></span>
              <span>•</span>
              <span>Versi Saat Ini: <strong>{info.currentCommit}</strong></span>
              {info.remoteCommit && (
                <>
                  <span>•</span>
                  <span>Versi Server: <strong>{info.remoteCommit}</strong></span>
                </>
              )}
            </span>
          </div>
          {info.commits && info.commits.length > 0 && (
            <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                Daftar Pembaruan Terbaru:
              </div>
              <ul className="space-y-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300 pl-2">
                {info.commits.map((c, idx) => (
                  <li key={idx}>• {c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {updateMsg && (
        <div
          className={`p-3 rounded-xl text-xs font-medium flex items-start gap-2 border ${
            status === 'UPDATED'
              ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
              : status === 'ERROR'
              ? 'bg-rose-50 border-rose-300 text-rose-800'
              : 'bg-blue-50 border-blue-200 text-blue-900'
          }`}
        >
          {status === 'ERROR' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{updateMsg}</span>
        </div>
      )}

      <div className="flex items-center gap-2.5 flex-wrap pt-1">
        <button
          type="button"
          disabled={status === 'CHECKING' || status === 'UPDATING'}
          onClick={handleCheckUpdate}
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1e3a5f] dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs transition-colors"
        >
          {status === 'CHECKING' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5 text-emerald-600" />
          )}
          <span>Cek Update</span>
        </button>

        <button
          type="button"
          disabled={status === 'CHECKING' || status === 'UPDATING'}
          onClick={handleApplyUpdate}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm transition-colors"
        >
          {status === 'UPDATING' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ArrowUpCircle className="w-3.5 h-3.5" />
          )}
          <span>{status === 'UPDATING' ? 'Sedang Mengupdate...' : 'Update Sekarang'}</span>
        </button>

        {status === 'UPDATED' && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl bg-[#243b55] hover:bg-[#1a2c42] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang Aplikasi</span>
          </button>
        )}
      </div>
    </div>
  );
};
