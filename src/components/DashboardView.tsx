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
  FileCheck2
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
