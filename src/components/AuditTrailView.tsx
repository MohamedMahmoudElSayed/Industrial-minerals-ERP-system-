/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * STRUCTURED AUDIT TRAIL & COMPLIANCE LEDGER (SECTION 5 COMPLIANT)
 * Immutable chronological ledger capturing creation, modification, approvals,
 * and security events with Before/After JSON inspection and export.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { AuditLogEntry, AuditSeverity } from '../types/erp';
import {
  FileText,
  Search,
  Filter,
  Download,
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle2,
  XCircle,
  Eye,
  X
} from 'lucide-react';

export const AuditTrailView: React.FC = () => {
  const {
    language,
    auditLogs
  } = useERP();

  const t = translations[language];

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);

  const filteredLogs = auditLogs.filter(log => {
    if (severityFilter !== 'ALL' && log.severity !== severityFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        log.eventId.toLowerCase().includes(q) ||
        log.moduleName.toLowerCase().includes(q) ||
        log.operation.toLowerCase().includes(q) ||
        log.recordRef.toLowerCase().includes(q) ||
        log.userId.toLowerCase().includes(q) ||
        (log.diagnostics && log.diagnostics.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `audit_trail_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCsv = () => {
    const headers = ['TimestampUtc', 'Severity', 'EventId', 'Module', 'Operation', 'UserId', 'UserRole', 'RecordRef', 'CorrelationId', 'Outcome', 'Diagnostics'];
    const rows = auditLogs.map(l => [
      `"${l.timestampUtc}"`,
      `"${l.severity}"`,
      `"${l.eventId}"`,
      `"${l.moduleName}"`,
      `"${l.operation}"`,
      `"${l.userId}"`,
      `"${l.userRole}"`,
      `"${l.recordRef}"`,
      `"${l.correlationId}"`,
      `"${l.outcome}"`,
      `"${(l.diagnostics || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', url);
    downloadAnchor.setAttribute('download', `audit_trail_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.auditTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.auditDesc}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportJson}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 px-3 py-1.5 rounded-lg text-slate-300 w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search Event ID, Record, User, or Module..."
            className="bg-transparent outline-none text-xs text-white w-full"
          />
        </div>

        <div className="flex items-center gap-1">
          <span className="text-slate-400 text-[11px] mr-2 ml-2">Severity:</span>
          {['ALL', 'INFO', 'WARN', 'ERROR', 'SECURITY'].map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition cursor-pointer ${
                severityFilter === sev
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              Immutable System & Business Audit Ledger
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {filteredLogs.length} entries shown
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Event ID / Module</th>
                <th className="py-3 px-4">Operation & Record Ref</th>
                <th className="py-3 px-4">User & Role</th>
                <th className="py-3 px-4 text-center">Outcome</th>
                <th className="py-3 px-4 text-right">Inspection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
              {filteredLogs.map(log => {
                return (
                  <tr key={log.id} className="hover:bg-slate-800/50 transition">
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {log.timestampUtc.replace('T', ' ').substring(0, 19)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.severity === 'SECURITY' ? 'bg-purple-950 text-purple-300 border border-purple-700/60' :
                        log.severity === 'WARN' ? 'bg-amber-950 text-amber-300 border border-amber-700/60' :
                        log.severity === 'ERROR' ? 'bg-rose-950 text-rose-300 border border-rose-700/60' :
                        'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white font-mono">{log.eventId}</div>
                      <div className="text-[10px] text-slate-500 font-sans">{log.moduleName}</div>
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <div className="text-slate-200 font-medium">{log.operation}</div>
                      <div className="text-[10px] font-mono text-cyan-400">{log.recordRef}</div>
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <div className="text-slate-200">{log.userId}</div>
                      <div className="text-[10px] text-slate-500">{log.userRole}</div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.outcome === 'SUCCESS' ? 'text-emerald-400 bg-emerald-950/60' :
                        log.outcome === 'DENIED' ? 'text-rose-400 bg-rose-950/60' : 'text-amber-400 bg-amber-950/60'
                      }`}>
                        {log.outcome}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-sans">
                      <button
                        onClick={() => setSelectedEntry(log)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded text-[11px] transition cursor-pointer flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Entry Inspection Detail Modal (Before vs After Values) */}
      {selectedEntry && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  Audit Entry Inspection: {selectedEntry.eventId}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEntry(null)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div>
                <span className="text-slate-500 block text-[10px]">Timestamp (UTC):</span>
                <span className="text-slate-200 font-mono">{selectedEntry.timestampUtc}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Correlation ID:</span>
                <span className="text-slate-200 font-mono">{selectedEntry.correlationId}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">User & Role:</span>
                <span className="text-slate-200">{selectedEntry.userId} ({selectedEntry.userRole})</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Plant / Company:</span>
                <span className="text-slate-200 font-mono">{selectedEntry.plantId} / {selectedEntry.companyId}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 block text-[10px]">Diagnostics & Reason:</span>
                <span className="text-amber-300">{selectedEntry.diagnostics || 'Normal execution logged.'}</span>
              </div>
            </div>

            {/* Before vs After JSON Diffs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Previous Value (Before):</span>
                <pre className="text-[11px] text-slate-300 font-mono whitespace-pre-wrap overflow-x-auto max-h-40">
                  {selectedEntry.previousValueJson
                    ? JSON.stringify(JSON.parse(selectedEntry.previousValueJson), null, 2)
                    : '// Record Creation (No prior state)'}
                </pre>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400 block">Committed Value (After):</span>
                <pre className="text-[11px] text-emerald-300 font-mono whitespace-pre-wrap overflow-x-auto max-h-40">
                  {selectedEntry.newValueJson
                    ? JSON.stringify(JSON.parse(selectedEntry.newValueJson), null, 2)
                    : '// Mutation Denied / No new state written'}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedEntry(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
