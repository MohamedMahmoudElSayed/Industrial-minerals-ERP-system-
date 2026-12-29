/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * BACKUP, DISASTER RECOVERY & INTEGRITY RECONCILIATION (TFA-05 / POC-DR-01 TO 06)
 * Encrypted snapshots, SHA-256 verification, and isolated sandbox point-in-time restoration.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { BackupRecord } from '../types/erp';
import {
  DatabaseBackup,
  Plus,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  FileCode,
  Lock,
  Download
} from 'lucide-react';

export const BackupRecoveryView: React.FC = () => {
  const {
    language,
    backupRecords,
    createBackup,
    simulateRestore
  } = useERP();

  const t = translations[language];

  const [restoreStatus, setRestoreStatus] = useState<string | null>(null);

  const handleCreate = () => {
    createBackup();
  };

  const handleSimulateRestore = (backupId: string) => {
    const res = simulateRestore(backupId);
    if (res.success) {
      setRestoreStatus(res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <DatabaseBackup className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.backupTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.backupDesc}</p>
        </div>

        <button
          onClick={handleCreate}
          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm shadow-amber-950/40"
        >
          <Plus className="w-4 h-4 text-slate-950" />
          <span>{language === 'ar' ? 'إنشاء لقطة نسخ احتياطي مشفرة' : 'Create Encrypted Snapshot'}</span>
        </button>
      </div>

      {/* RPO / RTO and Integrity Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Target RPO (Recovery Point Objective)</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-2 font-mono">
            &lt; 15 <span className="text-xs text-slate-400 font-normal">minutes</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Maximum acceptable transaction data loss
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Target RTO (Recovery Time Objective)</span>
            <RotateCcw className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 mt-2 font-mono">
            &lt; 60 <span className="text-xs text-slate-400 font-normal">minutes</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Plant operation restoration after major crash
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Integrity Checksum Security</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-2 font-mono">
            SHA-256
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Cryptographic tamper-evident validation
          </div>
        </div>
      </div>

      {/* Restoration Feedback Banner */}
      {restoreStatus && (
        <div className="bg-emerald-950/80 border border-emerald-600/60 p-4 rounded-xl text-xs text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{restoreStatus}</span>
          </div>
          <button
            onClick={() => setRestoreStatus(null)}
            className="text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Backup Records Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DatabaseBackup className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              Verified Snapshot Repository & Integrity Ledger
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {backupRecords.length} snapshots available
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Snapshot File Name</th>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">Backup Type</th>
                <th className="py-3 px-4 font-mono text-right">Records</th>
                <th className="py-3 px-4 font-mono text-right">Size (KB)</th>
                <th className="py-3 px-4">SHA-256 Checksum</th>
                <th className="py-3 px-4 text-center">Integrity</th>
                <th className="py-3 px-4 text-right">Disaster Recovery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
              {backupRecords.map(b => (
                <tr key={b.id} className="hover:bg-slate-800/50 transition">
                  <td className="py-3 px-4 font-bold text-white">
                    {b.fileName}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {new Date(b.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-sans">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                      {b.backupType}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-slate-200">
                    {b.recordCount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-400">
                    {b.sizeKb} KB
                  </td>
                  <td className="py-3 px-4 text-slate-500 truncate max-w-[150px]" title={b.checksumSha256}>
                    {b.checksumSha256.substring(0, 16)}...
                  </td>
                  <td className="py-3 px-4 text-center font-sans">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-600/40">
                      VERIFIED
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-sans">
                    <button
                      onClick={() => handleSimulateRestore(b.id)}
                      className="bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-600/50 text-cyan-300 px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer flex items-center gap-1 ml-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Test Restore</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
