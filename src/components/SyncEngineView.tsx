/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * HYBRID OFFLINE SYNCHRONIZATION ENGINE & CONFLICT CONSOLE (TFA-03 / POC-01)
 * Idempotent replication, transaction lifecycle management, conflict detection,
 * and auditable manual resolution.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { SyncTransaction } from '../types/erp';
import {
  RefreshCw,
  Wifi,
  WifiOff,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RotateCw,
  GitMerge,
  Server,
  Layers,
  ArrowRight
} from 'lucide-react';

export const SyncEngineView: React.FC = () => {
  const {
    language,
    isOffline,
    setIsOffline,
    syncQueue,
    activePlant,
    triggerSync,
    resolveSyncConflict
  } = useERP();

  const t = translations[language];

  const [selectedTx, setSelectedTx] = useState<SyncTransaction | null>(null);

  const pendingList = syncQueue.filter(t => t.syncState === 'Pending synchronization');
  const acceptedList = syncQueue.filter(t => t.syncState === 'Central accepted');
  const conflictList = syncQueue.filter(t => t.syncState === 'Conflict / Rejected');

  const handleManualSync = () => {
    triggerSync();
  };

  const handleResolve = (txId: string, resolution: 'ACCEPT_LOCAL' | 'ACCEPT_CENTRAL' | 'OVERWRITE') => {
    resolveSyncConflict(txId, resolution);
    setSelectedTx(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.syncTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.syncDesc}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsOffline(!isOffline)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              isOffline
                ? 'bg-rose-950 text-rose-300 border border-rose-600/50 hover:bg-rose-900'
                : 'bg-emerald-950 text-emerald-300 border border-emerald-600/50 hover:bg-emerald-900'
            }`}
          >
            {isOffline ? <WifiOff className="w-4 h-4 text-rose-400" /> : <Wifi className="w-4 h-4 text-emerald-400" />}
            <span>{isOffline ? 'Simulate Reconnection' : 'Simulate Outage (Offline)'}</span>
          </button>

          <button
            onClick={handleManualSync}
            disabled={isOffline || pendingList.length === 0}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm shadow-amber-950/40"
          >
            <RotateCw className="w-4 h-4 text-slate-950" />
            <span>{language === 'ar' ? 'مزامنة الطابور الآن' : 'Trigger Sync Batch'}</span>
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${
        isOffline
          ? 'bg-rose-950/40 border-rose-800/60 text-rose-300'
          : 'bg-slate-900 border-slate-800 text-slate-300'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isOffline ? 'bg-rose-500 animate-ping' : 'bg-emerald-400'}`} />
          <div>
            <div className="text-xs font-bold text-white">
              {isOffline
                ? 'Plant Network Outage Active (Transactions Safely Queued Locally)'
                : 'Connected to Central ERP Cloud Node'}
            </div>
            <div className="text-[11px] text-slate-400">
              Plant Node: <span className="font-mono text-slate-200">{activePlant.code}</span> • Idempotency: Enforced (SY-002)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div>
            <span className="text-slate-400">Pending: </span>
            <span className="font-bold text-amber-400">{pendingList.length}</span>
          </div>
          <div>
            <span className="text-slate-400">Accepted: </span>
            <span className="font-bold text-emerald-400">{acceptedList.length}</span>
          </div>
          <div>
            <span className="text-slate-400">Conflicts: </span>
            <span className={`font-bold ${conflictList.length > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
              {conflictList.length}
            </span>
          </div>
        </div>
      </div>

      {/* Transaction Lifecycle Visual Pipeline (TFA-03 Section 4) */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Offline Transaction Lifecycle (TFA-03 / POC-SYN-01)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-center text-xs">
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Stage 1</span>
            <span className="font-bold text-white">Draft</span>
            <p className="text-[10px] text-slate-500 mt-1">Local entry created</p>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Stage 2</span>
            <span className="font-bold text-cyan-400">Locally Validated</span>
            <p className="text-[10px] text-slate-500 mt-1">Field types & rules OK</p>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-lg border border-amber-600/40">
            <span className="text-amber-400 text-[10px] block">Stage 3</span>
            <span className="font-bold text-amber-300">Pending Sync</span>
            <p className="text-[10px] text-slate-400 mt-1">{pendingList.length} in queue</p>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-lg border border-emerald-600/40">
            <span className="text-emerald-400 text-[10px] block">Stage 4</span>
            <span className="font-bold text-emerald-300">Central Accepted</span>
            <p className="text-[10px] text-slate-400 mt-1">{acceptedList.length} synchronized</p>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-lg border border-rose-600/40">
            <span className="text-rose-400 text-[10px] block">Stage 5</span>
            <span className="font-bold text-rose-300">Conflict / Exception</span>
            <p className="text-[10px] text-slate-400 mt-1">{conflictList.length} requires review</p>
          </div>
        </div>
      </div>

      {/* Conflicts Requiring Authorized Review (TFA-03 Section 7) */}
      {conflictList.length > 0 && (
        <div className="bg-rose-950/30 border border-rose-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
              <h3 className="text-sm font-bold text-rose-300">
                Synchronization Conflicts Requiring Resolution (Rule SY-003: No Silent Overwriting)
              </h3>
            </div>
            <span className="text-[11px] text-rose-400 font-mono">
              {conflictList.length} conflict(s)
            </span>
          </div>
          <p className="text-xs text-slate-300">
            The system detected concurrent modifications or conflicting business rules between local plant operations and the central ledger. In accordance with Section 7 of TFA-03, automated timestamp overwriting is strictly prohibited.
          </p>

          <div className="space-y-2">
            {conflictList.map(tx => (
              <div key={tx.id} className="bg-slate-950 p-3 rounded-lg border border-rose-900/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-mono font-bold text-white">{tx.transactionUuid}</div>
                  <div className="text-slate-400 mt-0.5">{tx.payloadSummary}</div>
                  <div className="text-[11px] text-rose-400 mt-1 font-mono">{tx.conflictDetails}</div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleResolve(tx.id, 'ACCEPT_LOCAL')}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-xs font-semibold cursor-pointer"
                  >
                    Accept Local
                  </button>
                  <button
                    onClick={() => handleResolve(tx.id, 'ACCEPT_CENTRAL')}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer border border-slate-700"
                  >
                    Accept Central
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sync Queue Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              {language === 'ar' ? 'سجل طابور المعاملات والمزامنة الهجينة' : 'Transaction Replication & Sync Queue (POC-SYN-01 to 07)'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {syncQueue.length} {language === 'ar' ? 'معاملة' : 'transactions'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">UUID / Timestamp</th>
                <th className="py-3 px-4">Entity Type</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Summary Payload</th>
                <th className="py-3 px-4 text-center">Sync State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {syncQueue.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-800/50 transition">
                  <td className="py-3 px-4 font-mono">
                    <div className="font-bold text-white truncate max-w-[200px]" title={tx.transactionUuid}>
                      {tx.transactionUuid}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {new Date(tx.localTimestamp).toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px]">
                      {tx.entityType}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-slate-200">
                    {tx.action}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {tx.payloadSummary}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide ${
                      tx.syncState === 'Central accepted'
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/40'
                        : tx.syncState === 'Pending synchronization'
                        ? 'bg-amber-950/80 text-amber-300 border border-amber-600/40 animate-pulse'
                        : 'bg-rose-950/80 text-rose-300 border border-rose-600/40'
                    }`}>
                      {tx.syncState}
                    </span>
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
