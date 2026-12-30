/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * PLANT OPERATIONS OVERVIEW & DASHBOARD
 * Real-time operational KPIs, line statuses, silo inventory gauges,
 * and high-priority governance alerts.
 */

import React from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { NavTabId } from './Sidebar';
import {
  LayoutDashboard,
  Scale,
  Cog,
  Activity,
  FlaskConical,
  Warehouse,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Clock,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  FileCheck2,
  Workflow,
  GitBranch,
  Cpu,
  Database,
  Sparkles,
  Check
} from 'lucide-react';

interface DashboardViewProps {
  setActiveTab: (tab: NavTabId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab }) => {
  const {
    language,
    activeCompany,
    activePlant,
    productionLines,
    productionBatches,
    weighbridgeTickets,
    qcSamples,
    stockItems,
    conditionReadings,
    silos,
    stockpiles,
    syncQueue,
    isOffline
  } = useERP();

  const t = translations[language];

  // Aggregated metrics
  const totalNetWeighed = weighbridgeTickets.reduce((a, b) => a + b.netWeightTonnes, 0);
  const totalPackedTonnes = productionBatches.reduce((a, b) => a + b.actualPackedTonnes, 0);
  const runningLinesCount = productionLines.filter(l => l.currentStatus === 'RUNNING').length;
  const qcPendingCount = qcSamples.filter(s => s.status === 'PENDING').length;
  const qcHoldCount = qcSamples.filter(s => s.status === 'QC_HOLD').length;
  const pendingSync = syncQueue.filter(s => s.syncState === 'Pending synchronization').length;
  const alarmsCount = conditionReadings.filter(c => c.hasAlarm).length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {activeCompany.code} • {activePlant.code}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Shift S1 (06:00 - 14:00 UTC+4)
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1.5 tracking-tight">
              {activePlant.name}
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              {language === 'ar'
                ? 'مجمع المعالجة المستمرة للمعادن الصناعية: خط الكسارة، مطحنة ريموند 3 درافيل، المطحنة الرأسية 32 درفيل، المطحنة الكروية، ومطحنة التغطية.'
                : 'Continuous mineral milling operations: Crusher series, Raymond 3-roll, Vertical 32-roll, Ball Mill, and Shared Downstream Coating.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Network Mode</span>
              <span className={`text-xs font-bold font-mono ${isOffline ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
                {isOffline ? 'OFFLINE (LOCAL BUFFER)' : 'CENTRAL CONNECTED'}
              </span>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Replication Queue</span>
              <span className="text-xs font-bold font-mono text-amber-400">
                {pendingSync} Transactions
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Production Throughput */}
        <div
          onClick={() => setActiveTab('production')}
          className="bg-slate-900 hover:bg-slate-850 border border-slate-800 p-4 rounded-xl transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'الإنتاج المعبأ الفعلي' : 'Actual Packed Output'}</span>
            <Cog className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">
            {totalPackedTonnes.toFixed(1)} <span className="text-xs text-slate-400 font-normal">t</span>
          </div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <span>{runningLinesCount} / {productionLines.length} lines active</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* Weighbridge Intake */}
        <div
          onClick={() => setActiveTab('weighbridge')}
          className="bg-slate-900 hover:bg-slate-850 border border-slate-800 p-4 rounded-xl transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'المواد الخام المستلمة بالميزان' : 'Weighbridge Ore Intake'}</span>
            <Scale className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 mt-2 font-mono">
            {totalNetWeighed.toFixed(1)} <span className="text-xs text-slate-400 font-normal">t</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>{weighbridgeTickets.length} trucks certified</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* QC Hold & Pending Tests */}
        <div
          onClick={() => setActiveTab('qc')}
          className="bg-slate-900 hover:bg-slate-850 border border-slate-800 p-4 rounded-xl transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'دفعات تحت حجز الجودة' : 'Batches On QC Hold'}</span>
            <FlaskConical className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-2 font-mono">
            {qcHoldCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>{qcPendingCount} pending lab testing</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* Condition Alarms */}
        <div
          onClick={() => setActiveTab('monitoring')}
          className="bg-slate-900 hover:bg-slate-850 border border-slate-800 p-4 rounded-xl transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'تنبيهات حرارة الكراسي' : 'Bearing Temp Alarms'}</span>
            <Activity className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400 mt-2 font-mono">
            {alarmsCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span>{alarmsCount > 0 ? 'Warning >= 60°C triggered' : 'All equipment normal'}</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* 8-Pillar Architecture Mind Map & Live Deep Analysis Showcase */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900/95 to-amber-950/20 border border-amber-500/30 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Workflow className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  {language === 'ar' ? 'خريطة البنية المعمارية والتحليل العميق المتكامل (8 محاور)' : 'System Architecture Mind Map & Live Deep Governance Analysis'}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  8 / 8 DOMAINS ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {language === 'ar'
                  ? 'بناء النظام الفعلي المتوافق مع مواصفات الـ 149 صفحة (TFA-01..08, POC-00..01, REQ-PRD, REQ-SHF, REQ-QC, INT-01..03)'
                  : 'Synthesized from the 149-page Industrial Minerals ERP Specification (TFA-01..08, POC-00..01, REQ-PRD, REQ-SHF, REQ-QC, INT-01..03)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('protocols')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition cursor-pointer shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'تشغيل التحليل العميق وتصفح الخريطة' : 'Open Mind Map & Deep Analysis'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              onClick={() => setActiveTab('production')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'ar' ? 'سجل التوقفات وتقارير الورديات' : 'Downtime & Shift Reports'}</span>
            </button>
          </div>
        </div>

        {/* 8 Architectural Pillars Quick Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Pillar 1 */}
          <div
            onClick={() => setActiveTab('sync')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-amber-300">1. Hybrid Edge Sync</span>
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">Autonomous edge execution with idempotent UUID store-and-forward queue.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40">
              TFA-01..08 Idempotent
            </span>
          </div>

          {/* Pillar 2 */}
          <div
            onClick={() => setActiveTab('weighbridge')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-cyan-300">2. Weighbridge Mass Balance</span>
              <Scale className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">Net = Gross - Tare (≤ 0.01 t tolerance), 2.4 t bucket factor, duplicate check.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/40">
              REQ-RM-003 Net = G - T
            </span>
          </div>

          {/* Pillar 3 */}
          <div
            onClick={() => setActiveTab('production')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-amber-300">3. 5 Milling Lines & 8 Silos</span>
              <Cog className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">Crusher, Raymond, Vertical, Ball, Coating. REQ-PRD-008 packing reconciliation.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800/40">
              5 Lines • 8 Silos (50t)
            </span>
          </div>

          {/* Pillar 4 */}
          <div
            onClick={() => setActiveTab('production')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-red-300">4. Shifts & 15 DT Codes</span>
              <Clock className="w-3.5 h-3.5 text-red-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">S1/S2/S3 continuous 8,760h; codes A001..F003; Daily, EOM, EOQ, EOY integrated.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800/40">
              REQ-SHF-008 Codes A-F
            </span>
          </div>

          {/* Pillar 5 */}
          <div
            onClick={() => setActiveTab('qc')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-indigo-300">5. Laser PSD & QC Gates</span>
              <FlaskConical className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">Laser D10 &lt; D50 &lt; D97, optical Ry/R457/E313 distinct, missing != PASS.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/40">
              REQ-QC-017 Strict Gate
            </span>
          </div>

          {/* Pillar 6 */}
          <div
            onClick={() => setActiveTab('monitoring')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-rose-300">6. Thermal Condition Monitor</span>
              <Activity className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">Twice per shift; DE/NDE bearing temps (60°C warning, 65°C alarm), Amps &amp; Volts.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800/40">
              REQ-MON-003 &lt; 65°C
            </span>
          </div>

          {/* Pillar 7 */}
          <div
            onClick={() => setActiveTab('security')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-purple-300">7. Security &amp; Biometric Isolation</span>
              <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">Clearance L1-L5, SoD separation, INT-03 privacy: 0 raw templates stored.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/40">
              INT-03 Privacy Hardened
            </span>
          </div>

          {/* Pillar 8 */}
          <div
            onClick={() => setActiveTab('backup')}
            className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 p-3 rounded-xl transition cursor-pointer space-y-1.5 group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-bold text-white text-[11px] group-hover:text-emerald-300">8. Disaster Recovery &amp; RTO</span>
              <Database className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-[10px] text-slate-400 line-clamp-2">SHA-256 backup integrity checksums, isolated sandbox restore, RPO ≤ 15 min.</p>
            <span className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40">
              POC-DR-01..06 RPO 15m
            </span>
          </div>
        </div>
      </div>

      {/* Production Lines Overview & Silos Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Production Lines Live Telemetry */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cog className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">
                {language === 'ar' ? 'حالة خطوط الإنتاج والمطاحن' : 'Production Milling Lines Status (SRS Baseline)'}
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('production')}
              className="text-xs text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Lines</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {productionLines.map(line => {
              const isRunning = line.currentStatus === 'RUNNING';
              return (
                <div key={line.id} className="bg-slate-950 p-3.5 rounded-lg border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs">{line.name}</span>
                      <span className="font-mono text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                        {line.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Rated: <span className="font-mono text-slate-300">{line.ratedCapacityTonnesPerHour} t/h</span> • Power: <span className="font-mono text-slate-300">{line.ratedPowerKw} kW</span> • Range: <span className="font-mono text-amber-400">{line.operatingRangeMicron}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider ${
                      isRunning
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {line.currentStatus}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Quick Action Launchpad */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              {language === 'ar' ? 'إجراءات سريعة واختبارات الحوكمة' : 'Operational Quick Launch'}
            </h3>
          </div>

          <div className="space-y-2 text-xs">
            <button
              onClick={() => setActiveTab('weighbridge')}
              className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 p-2.5 rounded-lg flex items-center justify-between transition cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <Scale className="w-4 h-4 text-amber-400" />
                <span>Receive Truck & Record Gross/Tare</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => setActiveTab('production')}
              className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 p-2.5 rounded-lg flex items-center justify-between transition cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <Cog className="w-4 h-4 text-cyan-400" />
                <span>Log Shift Batch & Bag Counters</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => setActiveTab('qc')}
              className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 p-2.5 rounded-lg flex items-center justify-between transition cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <FlaskConical className="w-4 h-4 text-indigo-400" />
                <span>Input Laser PSD & Sign COA Release</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => setActiveTab('warehouse')}
              className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 p-2.5 rounded-lg flex items-center justify-between transition cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <Warehouse className="w-4 h-4 text-emerald-400" />
                <span>Test Dispatch (Check QC Hold Block)</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => setActiveTab('sync')}
              className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 p-2.5 rounded-lg flex items-center justify-between transition cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 text-amber-500" />
                <span>Replicate Local Queue to Central</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 p-2.5 rounded-lg flex items-center justify-between transition cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <span>Run Negative Security Tests</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => setActiveTab('protocols')}
              className="w-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 p-2.5 rounded-lg flex items-center justify-between transition cursor-pointer text-left font-medium"
            >
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="w-4 h-4 text-amber-400" />
                <span>Audit Protocols Suite (RTM / Debug / Privacy)</span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded font-mono font-bold">
                100%
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
