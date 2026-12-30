/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * PRODUCTION MANAGEMENT & SHIFT REPORTING SUITE
 * Complete industrial minerals production execution, silo inventory, 
 * standard downtime logging (REQ-SHF-008, 15 standard codes),
 * shift/daily downtime analytics with line distribution charts, and
 * integrated Daily / EOM (Monthly) / EOQ (Quarterly) / EOY (Annual) production reports.
 */

import React, { useState, useMemo } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { ProductionLineId, ShiftId, DowntimeCategory, ProductionBatch, DowntimeRecord } from '../types/erp';
import { STANDARD_DOWNTIME_CODES } from '../data/initialData';
import {
  Cog,
  Plus,
  PlayCircle,
  Clock,
  Layers,
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  ArrowRight,
  TrendingUp,
  Sliders,
  ShieldCheck,
  BarChart3,
  PieChart,
  FileSpreadsheet,
  Calendar,
  Download,
  Filter,
  Wrench,
  AlertCircle,
  RefreshCw,
  Activity,
  Check,
  Printer
} from 'lucide-react';

export const ProductionView: React.FC = () => {
  const {
    language,
    productionLines,
    productionBatches,
    productGrades,
    stockpiles,
    silos,
    downtimeRecords,
    activeUser,
    activeCompany,
    activePlant,
    createProductionBatch,
    recordDowntime
  } = useERP();

  const t = translations[language];

  // Primary Navigation Tabs
  const [activeTab, setActiveTab] = useState<'batches' | 'downtime' | 'reports'>('batches');

  // Modals & Form state
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showDowntimeModal, setShowDowntimeModal] = useState<boolean>(false);

  // Batch Form State
  const [orderNumber, setOrderNumber] = useState<string>('PO-PRD-2026-' + Math.floor(300 + Math.random() * 90));
  const [selectedLineId, setSelectedLineId] = useState<ProductionLineId>('LINE_RAYMOND');
  const [selectedStockpileId, setSelectedStockpileId] = useState<string>(stockpiles[0]?.id || '');
  const [selectedFeedBatchId, setSelectedFeedBatchId] = useState<string>('');
  const [selectedGradeId, setSelectedGradeId] = useState<string>(productGrades[0]?.id || '');
  const [selectedShift, setSelectedShift] = useState<ShiftId>('S1');
  const [prodDate, setProdDate] = useState<string>('2026-12-29');
  const [millHours, setMillHours] = useState<number>(7.5);
  const [bags25, setBags25] = useState<number>(400);
  const [bags50, setBags50] = useState<number>(200);
  const [jumbos1250, setJumbos1250] = useState<number>(10);
  const [targetSiloId, setTargetSiloId] = useState<string>(silos.find(s => s.siloType === 'Storage')?.id || '');
  const [batchNotes, setBatchNotes] = useState<string>('');

  // Downtime Form State (Requested fields: Date, Time from, Time to, Down time=to-from, Code, Category, Reason)
  const [dtDate, setDtDate] = useState<string>('2026-12-29');
  const [dtTimeFrom, setDtTimeFrom] = useState<string>('08:00');
  const [dtTimeTo, setDtTimeTo] = useState<string>('09:15');
  const [dtLineId, setDtLineId] = useState<ProductionLineId>('LINE_RAYMOND');
  const [dtShiftId, setDtShiftId] = useState<ShiftId>('S1');
  const [dtCode, setDtCode] = useState<string>('A002');
  const [dtCategory, setDtCategory] = useState<DowntimeCategory>('Planned');
  const [dtDesc, setDtDesc] = useState<string>('Planned Shutdown - Changeover');
  const [dtReason, setDtReason] = useState<string>('Scheduled product grade switch and air classifier basket swap');
  const [dtCorrectiveAction, setDtCorrectiveAction] = useState<string>('Installed 20U classifier basket and adjusted vane angle to 42°');
  const [dtNotes, setDtNotes] = useState<string>('');

  // Downtime Log Filter State
  const [dtFilterLine, setDtFilterLine] = useState<string>('ALL');
  const [dtFilterShift, setDtFilterShift] = useState<string>('ALL');
  const [dtFilterCategory, setDtFilterCategory] = useState<string>('ALL');
  const [dtFilterDate, setDtFilterDate] = useState<string>('');

  // Integrated Reports State (Daily / EOM / EOQ / EOY)
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'eom' | 'eoq' | 'eoy'>('daily');
  const [selectedReportDate, setSelectedReportDate] = useState<string>('2026-12-29');
  const [selectedReportMonth, setSelectedReportMonth] = useState<string>('2026-12');
  const [selectedReportQuarter, setSelectedReportQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q4');
  const [selectedReportYear, setSelectedReportYear] = useState<string>('2026');

  // Compute live downtime duration: to - from in minutes and hours
  const liveComputedDowntimeMinutes = useMemo(() => {
    if (!dtTimeFrom || !dtTimeTo) return 0;
    const [fH, fM] = dtTimeFrom.split(':').map(Number);
    const [tH, tM] = dtTimeTo.split(':').map(Number);
    if (isNaN(fH) || isNaN(fM) || isNaN(tH) || isNaN(tM)) return 0;
    let diff = (tH * 60 + tM) - (fH * 60 + fM);
    if (diff <= 0) diff += 24 * 60; // Overnight wrap
    return diff;
  }, [dtTimeFrom, dtTimeTo]);

  const liveComputedDowntimeHours = (liveComputedDowntimeMinutes / 60).toFixed(2);

  const selectedLine = productionLines.find(l => l.id === selectedLineId);
  const isCoatingLine = selectedLineId === 'LINE_COATING';

  // Real-time packed tonnage calculation for batch logging
  const calculatedPackedTonnes = parseFloat(((bags25 * 25 + bags50 * 50 + jumbos1250 * 1250) / 1000).toFixed(2));
  const calculatedMillTonnes = selectedLine ? parseFloat((millHours * selectedLine.ratedCapacityTonnesPerHour).toFixed(2)) : 0;
  const millEfficiencyPct = calculatedMillTonnes > 0 ? ((calculatedPackedTonnes / calculatedMillTonnes) * 100).toFixed(1) : '100';

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createProductionBatch({
      productionOrderNumber: orderNumber,
      lineId: selectedLineId,
      sourceStockpileId: isCoatingLine ? undefined : selectedStockpileId,
      sourceFeedBatchId: isCoatingLine ? selectedFeedBatchId : undefined,
      productGradeId: selectedGradeId,
      shiftId: selectedShift,
      productionDate: prodDate,
      millRunHours: millHours,
      actualPackedBags25kg: bags25,
      actualPackedBags50kg: bags50,
      actualPackedJumbos1250kg: jumbos1250,
      targetSiloId: targetSiloId || undefined,
      notes: batchNotes
    });

    if (res.success) {
      setShowBatchModal(false);
      setOrderNumber('PO-PRD-2026-' + Math.floor(300 + Math.random() * 90));
    }
  };

  const handleSaveDowntime = (e: React.FormEvent) => {
    e.preventDefault();
    recordDowntime({
      date: dtDate,
      timeFrom: dtTimeFrom,
      timeTo: dtTimeTo,
      durationMinutes: liveComputedDowntimeMinutes,
      downtimeMinutes: liveComputedDowntimeMinutes,
      downtimeHours: parseFloat(liveComputedDowntimeHours),
      code: dtCode,
      category: dtCategory,
      description: dtDesc,
      reason: dtReason,
      correctiveAction: dtCorrectiveAction,
      lineId: dtLineId,
      shiftId: dtShiftId,
      notes: dtNotes
    });
    setShowDowntimeModal(false);
  };

  // Upstream batches for coating line
  const availableUpstreamBatches = productionBatches.filter(b => b.lineId !== 'LINE_COATING');

  // Filtered downtime records
  const filteredDowntimes = useMemo(() => {
    return downtimeRecords.filter(dt => {
      if (dtFilterLine !== 'ALL' && dt.lineId !== dtFilterLine) return false;
      if (dtFilterShift !== 'ALL' && dt.shiftId !== dtFilterShift) return false;
      if (dtFilterCategory !== 'ALL' && dt.category !== dtFilterCategory) return false;
      if (dtFilterDate && (dt.date || '') !== dtFilterDate) return false;
      return true;
    });
  }, [downtimeRecords, dtFilterLine, dtFilterShift, dtFilterCategory, dtFilterDate]);

  // Analytics: Line breakdown
  const lineDowntimeStats = useMemo(() => {
    return productionLines.map(line => {
      const records = downtimeRecords.filter(d => d.lineId === line.id);
      const totalMinutes = records.reduce((sum, r) => sum + (r.durationMinutes || 0), 0);
      const totalHours = parseFloat((totalMinutes / 60).toFixed(2));
      const count = records.length;
      
      // Calculate operating hours from batches
      const batches = productionBatches.filter(b => b.lineId === line.id);
      const operatingHours = batches.reduce((sum, b) => sum + (b.millRunHours || 0), 0);
      const totalPackedTonnes = batches.reduce((sum, b) => sum + (b.actualPackedTonnes || 0), 0);
      
      // Lost tonnage estimate = downtime hours * rated capacity
      const lostTonnes = parseFloat((totalHours * line.ratedCapacityTonnesPerHour).toFixed(2));
      const totalTime = operatingHours + totalHours;
      const availabilityPct = totalTime > 0 ? ((operatingHours / totalTime) * 100).toFixed(1) : '95.0';

      return {
        line,
        records,
        totalMinutes,
        totalHours,
        count,
        operatingHours: parseFloat(operatingHours.toFixed(1)),
        totalPackedTonnes: parseFloat(totalPackedTonnes.toFixed(2)),
        lostTonnes,
        availabilityPct
      };
    });
  }, [productionLines, downtimeRecords, productionBatches]);

  // Analytics: Category breakdown
  const categoryDowntimeStats = useMemo(() => {
    const categories: DowntimeCategory[] = ['Planned', 'Breakdown', 'Process', 'Labor', 'Quality', 'External'];
    const totalAllMinutes = downtimeRecords.reduce((sum, r) => sum + (r.durationMinutes || 0), 0) || 1;
    
    return categories.map(cat => {
      const records = downtimeRecords.filter(r => r.category === cat);
      const minutes = records.reduce((sum, r) => sum + (r.durationMinutes || 0), 0);
      const hours = parseFloat((minutes / 60).toFixed(2));
      const count = records.length;
      const pct = Math.round((minutes / totalAllMinutes) * 100);
      return {
        category: cat,
        minutes,
        hours,
        count,
        pct
      };
    });
  }, [downtimeRecords]);

  // Export Integrated Report to CSV
  const exportReportToCsv = () => {
    let filename = `Industrial_Minerals_${reportPeriod.toUpperCase()}_Production_Downtime_Report.csv`;
    let rows: string[][] = [];

    if (reportPeriod === 'daily') {
      rows.push(['APEX INDUSTRIAL MINERALS - DAILY PRODUCTION & DOWNTIME REPORT']);
      rows.push(['Report Date:', selectedReportDate, 'Plant:', activePlant.name, 'Generated By:', activeUser.name]);
      rows.push([]);
      rows.push(['--- SHIFT PRODUCTION SUMMARY ---']);
      rows.push(['Batch #', 'Shift', 'Line', 'Grade', 'Mill Run (h)', 'Calc Mill Tonnes', 'Actual Packed Tonnes', 'Variance (t)', 'QC Status']);
      
      const dayBatches = productionBatches.filter(b => (b.productionDate || '') === selectedReportDate);
      dayBatches.forEach(b => {
        const line = productionLines.find(l => l.id === b.lineId);
        rows.push([
          b.batchNumber,
          `Shift ${b.shiftId}`,
          line?.name || b.lineId,
          b.productGradeName,
          b.millRunHours.toString(),
          b.calculatedMillTonnes.toFixed(2),
          b.actualPackedTonnes.toFixed(2),
          (b.actualPackedTonnes - b.calculatedMillTonnes).toFixed(2),
          b.qcStatus
        ]);
      });

      rows.push([]);
      rows.push(['--- DOWNTIME INCIDENT LOG ---']);
      rows.push(['Record #', 'Date', 'Time From', 'Time To', 'Downtime (min)', 'Downtime (h)', 'Line', 'Shift', 'Code', 'Category', 'Reason', 'Corrective Action']);
      const dayDowntimes = downtimeRecords.filter(d => (d.date || '') === selectedReportDate);
      dayDowntimes.forEach(d => {
        rows.push([
          d.recordNumber || d.id,
          d.date,
          d.timeFrom,
          d.timeTo,
          d.durationMinutes.toString(),
          (d.durationMinutes / 60).toFixed(2),
          d.lineId,
          d.shiftId || 'S1',
          d.code,
          d.category,
          `"${d.reason || d.description}"`,
          `"${d.correctiveAction || ''}"`
        ]);
      });
    } else {
      rows.push([`APEX INDUSTRIAL MINERALS - ${reportPeriod.toUpperCase()} EXECUTIVE PRODUCTION & RELIABILITY REPORT`]);
      rows.push(['Period:', reportPeriod === 'eom' ? selectedReportMonth : reportPeriod === 'eoq' ? `${selectedReportYear} ${selectedReportQuarter}` : `${selectedReportYear} ANNUAL`]);
      rows.push(['Company:', activeCompany.name, 'Plant:', activePlant.name]);
      rows.push([]);
      rows.push(['Line Code', 'Line Name', 'Operating Hours', 'Downtime Hours', 'Availability %', 'Packed Tonnes', 'Lost Tonnes Est.', 'Incidents Count']);
      lineDowntimeStats.forEach(stat => {
        rows.push([
          stat.line.code,
          stat.line.name,
          stat.operatingHours.toString(),
          stat.totalHours.toString(),
          `${stat.availabilityPct}%`,
          stat.totalPackedTonnes.toString(),
          stat.lostTonnes.toString(),
          stat.count.toString()
        ]);
      });
      rows.push([]);
      rows.push(['--- DOWNTIME CATEGORY PARETO ---']);
      rows.push(['Category', 'Total Minutes', 'Total Hours', 'Incidents Count', 'Share %']);
      categoryDowntimeStats.forEach(c => {
        rows.push([c.category, c.minutes.toString(), c.hours.toString(), c.count.toString(), `${c.pct}%`]);
      });
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(r => r.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & View Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Cog className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.productionTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {language === 'ar' 
              ? 'إدارة خطوط الطحن، صوامع التخزين، توثيق توقفات الإنتاج وتقارير التشغيل المدمجة'
              : 'Continuous milling operations, 8 storage silos, downtime tracking (REQ-SHF-008), & integrated reports'}
          </p>
        </div>

        {/* View Switcher Tabs & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-900 border border-slate-800 p-1 rounded-lg flex items-center gap-1">
            <button
              onClick={() => setActiveTab('batches')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                activeTab === 'batches'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'الدفعات والمصنع' : 'Batches & Shopfloor'}</span>
            </button>
            <button
              onClick={() => setActiveTab('downtime')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                activeTab === 'downtime'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'سجل الأعطال والتحليل' : 'Downtime Incident Log & Analytics'}</span>
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'تقارير الإنتاج المدمجة (Daily/EOM/EOQ/EOY)' : 'Integrated Reports Suite'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDowntimeModal(true)}
              className="flex items-center gap-1.5 bg-red-950/40 hover:bg-red-900/60 border border-red-700/50 text-red-300 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer shadow-sm"
              title="Log production downtime with Time from, Time to, Code, Category, and Reason"
            >
              <Clock className="w-3.5 h-3.5 text-red-400" />
              <span>{language === 'ar' ? 'تسجيل توقف خط (Log Downtime)' : 'Log Downtime'}</span>
            </button>
            <button
              onClick={() => setShowBatchModal(true)}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm shadow-amber-950/40"
            >
              <Plus className="w-3.5 h-3.5 text-slate-950" />
              <span>{language === 'ar' ? 'تسجيل دفعة وردية' : 'Log Shift Batch'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: BATCHES & SHOPFLOOR VIEW                                */}
      {/* ============================================================== */}
      {activeTab === 'batches' && (
        <div className="space-y-6">
          {/* Production Lines Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {productionLines.map(line => {
              const isRunning = line.currentStatus === 'RUNNING';
              const isDowntime = line.currentStatus === 'DOWNTIME';
              const isCoating = line.lineType === 'Coating';
              return (
                <div
                  key={line.id}
                  className={`p-3.5 rounded-xl border transition ${
                    isRunning
                      ? 'bg-slate-900 border-emerald-500/30 shadow-sm shadow-emerald-950/20'
                      : isDowntime
                      ? 'bg-slate-900 border-red-500/40 shadow-sm shadow-red-950/20'
                      : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                      {line.code}
                    </span>
                    <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isRunning
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                        : isDowntime
                        ? 'bg-red-950 text-red-300 border border-red-600/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isRunning ? 'bg-emerald-400 animate-pulse' : isDowntime ? 'bg-red-400 animate-ping' : 'bg-slate-500'
                      }`} />
                      {line.currentStatus}
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <h4 className="text-xs font-bold text-white truncate" title={line.name}>
                      {language === 'ar' ? line.nameAr : line.name}
                    </h4>
                    <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
                      <span>Rated Capacity:</span>
                      <span className="font-mono font-semibold text-slate-200">{line.ratedCapacityTonnesPerHour} t/h</span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex justify-between">
                      <span>Connected Power:</span>
                      <span className="font-mono text-slate-300">{line.ratedPowerKw} kW</span>
                    </div>
                    <div className="text-[10px] text-amber-400/90 mt-1 font-mono">
                      {line.operatingRangeMicron}
                    </div>
                  </div>

                  {isCoating && (
                    <div className="mt-2 text-[10px] bg-amber-950/40 text-amber-300 p-1.5 rounded border border-amber-900/40">
                      Shared Downstream (Feed Traceable)
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Process Silos & 8 Storage Silos Status */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  {language === 'ar' ? 'صوامع التخزين المعتمدة (8 صوامع سعة 50 طن)' : 'Finished Product Storage Silos (Eight 50-Tonne Units)'}
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Rule REQ-PRD-020 / REQ-PRD-021</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {silos.filter(s => s.siloType === 'Storage').map(silo => {
                const pct = Math.round((silo.currentTonnes / silo.capacityTonnes) * 100);
                return (
                  <div key={silo.id} className="bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-center">
                    <div className="text-[11px] font-mono font-bold text-white">{silo.code}</div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">{silo.name.split('(')[1]?.replace(')', '') || 'Bulk'}</div>
                    <div className="h-12 bg-slate-900 rounded my-2 relative overflow-hidden flex flex-col justify-end p-0.5">
                      <div
                        className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 rounded transition-all duration-500"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow">
                        {pct}%
                      </span>
                    </div>
                    <div className="text-[10px] font-mono font-semibold text-slate-300">
                      {silo.currentTonnes} / {silo.capacityTonnes} t
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Production Batches Table with Packing Counter vs Calculated Mill Hours */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">
                  {language === 'ar' ? 'سجل دفعات الإنتاج ومطابقة عدادات التعبئة' : 'Production Batches & Bag Counter Reconciliation'}
                </h3>
              </div>
              <span className="text-[11px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                Rule REQ-PRD-008 Enforced
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Batch Number / Order</th>
                    <th className="py-3 px-4">Line & Shift</th>
                    <th className="py-3 px-4">Grade & Micron</th>
                    <th className="py-3 px-4">Traceability / Feed Batch</th>
                    <th className="py-3 px-4 font-mono text-right">Mill Run (hrs)</th>
                    <th className="py-3 px-4 font-mono text-right">Calc Mill (t)</th>
                    <th className="py-3 px-4 font-mono text-right">Packed Breakdown</th>
                    <th className="py-3 px-4 font-mono text-right">Packed Total (t)</th>
                    <th className="py-3 px-4 text-center">QC Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {productionBatches.map(batch => {
                    const line = productionLines.find(l => l.id === batch.lineId);
                    return (
                      <tr key={batch.id} className="hover:bg-slate-800/50 transition">
                        <td className="py-3 px-4 font-mono">
                          <div className="font-bold text-white">{batch.batchNumber}</div>
                          <div className="text-[10px] text-slate-500">{batch.productionOrderNumber} • {batch.productionDate}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-200 font-medium">{line?.name || batch.lineId}</div>
                          <div className="text-[10px] font-mono text-amber-400">Shift {batch.shiftId}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-200">{batch.productGradeName}</span>
                        </td>
                        <td className="py-3 px-4 text-[11px]">
                          {batch.sourceFeedBatchId ? (
                            <div className="flex items-center gap-1 text-cyan-400">
                              <ArrowRight className="w-3 h-3" />
                              <span>Coating Feed: {batch.sourceFeedBatchId}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-mono text-[10px]">{batch.sourceStockpileId || 'Ore Stockpile'}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-right text-slate-400">
                          {batch.millRunHours} h
                        </td>
                        <td className="py-3 px-4 font-mono text-right text-slate-400">
                          {batch.calculatedMillTonnes.toFixed(2)} t
                        </td>
                        <td className="py-3 px-4 font-mono text-right text-[11px] text-slate-400">
                          {batch.actualPackedBags25kg > 0 && `${batch.actualPackedBags25kg}×25k `}
                          {batch.actualPackedBags50kg > 0 && `${batch.actualPackedBags50kg}×50k `}
                          {batch.actualPackedJumbos1250kg > 0 && `${batch.actualPackedJumbos1250kg}×1250k`}
                        </td>
                        <td className="py-3 px-4 font-mono text-right font-bold text-white">
                          {batch.actualPackedTonnes.toFixed(2)} t
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide ${
                            batch.qcStatus === 'PASS'
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/40'
                              : batch.qcStatus === 'PENDING_TESTING'
                              ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-600/40'
                              : 'bg-amber-950/80 text-amber-300 border border-amber-600/40'
                          }`}>
                            {batch.qcStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: DOWNTIME INCIDENT LOG & ANALYTICS                       */}
      {/* ============================================================== */}
      {activeTab === 'downtime' && (
        <div className="space-y-6">
          {/* Charts Row: Line Distribution & Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Chart 1: Every Production Line Downtimes & Causes (8 cols) */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">
                    {language === 'ar' ? 'تحليل التوقفات حسب خطوط الإنتاج' : 'Production Line Downtime Distribution & Availability'}
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Total Downtime: {lineDowntimeStats.reduce((s, l) => s + l.totalHours, 0).toFixed(1)} hrs</span>
              </div>

              {/* Visual Bars for every line */}
              <div className="space-y-3.5">
                {lineDowntimeStats.map(stat => {
                  const maxHours = Math.max(...lineDowntimeStats.map(s => s.totalHours), 1);
                  const barWidth = Math.min(100, Math.max(10, Math.round((stat.totalHours / maxHours) * 100)));
                  return (
                    <div key={stat.line.id} className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-lg">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-white text-[11px] bg-slate-800 px-1.5 py-0.5 rounded">
                            {stat.line.code}
                          </span>
                          <span className="font-semibold text-slate-200">
                            {language === 'ar' ? stat.line.nameAr : stat.line.name}
                          </span>
                          <span className="text-[10px] text-slate-400">({stat.line.ratedCapacityTonnesPerHour} t/h)</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px]">
                          <span className="text-red-400 font-bold">{stat.totalMinutes} min ({stat.totalHours} h)</span>
                          <span className="text-slate-400">|</span>
                          <span className="text-emerald-400 font-semibold">{stat.availabilityPct}% Avail</span>
                          <span className="text-slate-400">|</span>
                          <span className="text-amber-400 font-mono">-{stat.lostTonnes} t lost</span>
                        </div>
                      </div>

                      {/* Bar Visual */}
                      <div className="h-3 w-full bg-slate-800/80 rounded-full overflow-hidden flex">
                        <div
                          className="h-full bg-gradient-to-r from-red-600 to-amber-500 rounded-full transition-all duration-500"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Logged Incidents: <strong className="text-slate-200">{stat.count}</strong></span>
                        <span className="truncate max-w-[280px]">
                          Latest Cause: {stat.records[0]?.reason || 'None reported'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart 2: Downtime Category Pareto & Share (5 cols) */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">
                    {language === 'ar' ? 'تصنيف أسباب التوقفات (SRS Page 12)' : 'Downtime Categories Breakdown'}
                  </h3>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">15 Standard Codes</span>
              </div>

              <div className="space-y-3">
                {categoryDowntimeStats.map(cat => {
                  let badgeColor = 'bg-slate-700 text-slate-200';
                  let barColor = 'bg-slate-500';
                  if (cat.category === 'Planned') { badgeColor = 'bg-blue-950 text-blue-300 border border-blue-700/40'; barColor = 'bg-blue-500'; }
                  if (cat.category === 'Breakdown') { badgeColor = 'bg-red-950 text-red-300 border border-red-700/40'; barColor = 'bg-red-500'; }
                  if (cat.category === 'Process') { badgeColor = 'bg-amber-950 text-amber-300 border border-amber-700/40'; barColor = 'bg-amber-500'; }
                  if (cat.category === 'Labor') { badgeColor = 'bg-purple-950 text-purple-300 border border-purple-700/40'; barColor = 'bg-purple-500'; }
                  if (cat.category === 'Quality') { badgeColor = 'bg-rose-950 text-rose-300 border border-rose-700/40'; barColor = 'bg-rose-500'; }
                  if (cat.category === 'External') { badgeColor = 'bg-cyan-950 text-cyan-300 border border-cyan-700/40'; barColor = 'bg-cyan-500'; }

                  return (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeColor}`}>
                          {cat.category}
                        </span>
                        <div className="font-mono text-slate-300 text-[11px] space-x-2">
                          <span className="font-bold text-white">{cat.hours} hrs</span>
                          <span className="text-slate-500">({cat.minutes} min)</span>
                          <span className="text-amber-400 font-semibold">{cat.pct}%</span>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${barColor} rounded-full transition-all duration-500`}
                          style={{ width: `${Math.max(2, cat.pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Standard Codes Quick Reference */}
              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                <span className="text-slate-300 font-medium">SRS Reference:</span> Planned (A001-A002) • Breakdown (B001-B003) • Process (C001-C003) • Labor (D001-D002) • Quality (E001-E002) • External (F001-F003)
              </div>
            </div>
          </div>

          {/* Downtime Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-slate-400 font-semibold">
                <Filter className="w-3.5 h-3.5 text-amber-400" />
                <span>Filters:</span>
              </span>

              {/* Line Filter */}
              <select
                value={dtFilterLine}
                onChange={e => setDtFilterLine(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white text-xs"
              >
                <option value="ALL">All Lines (5 Lines)</option>
                {productionLines.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>

              {/* Shift Filter */}
              <select
                value={dtFilterShift}
                onChange={e => setDtFilterShift(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white text-xs"
              >
                <option value="ALL">All Shifts (S1, S2, S3)</option>
                <option value="S1">Shift S1 (06:00 - 14:00)</option>
                <option value="S2">Shift S2 (14:00 - 22:00)</option>
                <option value="S3">Shift S3 (22:00 - 06:00)</option>
              </select>

              {/* Category Filter */}
              <select
                value={dtFilterCategory}
                onChange={e => setDtFilterCategory(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white text-xs"
              >
                <option value="ALL">All Categories</option>
                <option value="Planned">Planned Shutdown</option>
                <option value="Breakdown">Breakdown</option>
                <option value="Process">Process</option>
                <option value="Labor">Labor</option>
                <option value="Quality">Quality</option>
                <option value="External">External</option>
              </select>

              {/* Date Filter */}
              <input
                type="date"
                value={dtFilterDate}
                onChange={e => setDtFilterDate(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white text-xs"
                placeholder="Filter Date"
              />

              {dtFilterDate && (
                <button
                  onClick={() => setDtFilterDate('')}
                  className="text-slate-400 hover:text-white text-[11px] underline cursor-pointer"
                >
                  Clear Date
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-mono text-[11px]">
                Showing {filteredDowntimes.length} of {downtimeRecords.length} records
              </span>
              <button
                onClick={exportReportToCsv}
                className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded text-xs transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Downtime Records Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-400" />
                <h3 className="text-sm font-semibold text-white">
                  {language === 'ar' ? 'سجل أحداث توقف خطوط الإنتاج والسبب الجذري' : 'Production Downtime Event Log & Root Cause'}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">REQ-SHF-008 Traceability</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Record # / Date</th>
                    <th className="py-3 px-4">Line & Shift</th>
                    <th className="py-3 px-4">Time From → To</th>
                    <th className="py-3 px-4 font-mono text-right">Down Time (to - from)</th>
                    <th className="py-3 px-4">Code & Category</th>
                    <th className="py-3 px-4">Reason & Root Cause</th>
                    <th className="py-3 px-4">Corrective Action Taken</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredDowntimes.map(dt => {
                    const line = productionLines.find(l => l.id === dt.lineId);
                    return (
                      <tr key={dt.id} className="hover:bg-slate-800/50 transition">
                        <td className="py-3 px-4 font-mono">
                          <div className="font-bold text-white">{dt.recordNumber || dt.id}</div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            <span>{dt.date}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-200">{line?.name || dt.lineId}</div>
                          <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 border border-amber-900/40 px-1.5 py-0.2 rounded">
                            Shift {dt.shiftId || 'S1'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-300">
                          <div className="flex items-center gap-1">
                            <span className="text-white font-semibold">{dt.timeFrom}</span>
                            <ArrowRight className="w-3 h-3 text-slate-500" />
                            <span className="text-white font-semibold">{dt.timeTo}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-right font-bold text-red-400">
                          <div>{dt.durationMinutes} min</div>
                          <div className="text-[10px] text-slate-400 font-normal">{(dt.durationMinutes / 60).toFixed(2)} h</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold bg-slate-800 text-amber-400 px-1.5 py-0.5 rounded text-[11px]">
                              {dt.code}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-200">
                              {dt.category}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[180px]">
                            {dt.description}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-200 text-[11px] max-w-xs">
                          {dt.reason || dt.description}
                        </td>
                        <td className="py-3 px-4 text-emerald-400/90 text-[11px] max-w-xs">
                          {dt.correctiveAction ? (
                            <div className="flex items-start gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{dt.correctiveAction}</span>
                            </div>
                          ) : (
                            <span className="text-slate-500 italic">No action recorded</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: INTEGRATED PRODUCTION & DOWNTIME REPORTS SUITE          */}
      {/* ============================================================== */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Reports Control Bar */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-white mr-2">Report Interval:</span>
              <button
                onClick={() => setReportPeriod('daily')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  reportPeriod === 'daily'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'ar' ? 'التقرير اليومي (Daily)' : 'Daily Production & Downtime'}
              </button>
              <button
                onClick={() => setReportPeriod('eom')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  reportPeriod === 'eom'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'ar' ? 'تقرير نهاية الشهر (EOM)' : 'EOM Monthly Report'}
              </button>
              <button
                onClick={() => setReportPeriod('eoq')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  reportPeriod === 'eoq'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'ar' ? 'تقرير نهاية الربع (EOQ)' : 'EOQ Quarter Report'}
              </button>
              <button
                onClick={() => setReportPeriod('eoy')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  reportPeriod === 'eoy'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'ar' ? 'تقرير نهاية السنة (EOY)' : 'EOY Annual Report'}
              </button>
            </div>

            {/* Interval Specific Selectors & Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              {reportPeriod === 'daily' && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-400">Date:</span>
                  <input
                    type="date"
                    value={selectedReportDate}
                    onChange={e => setSelectedReportDate(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs"
                  />
                </div>
              )}

              {reportPeriod === 'eom' && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-400">Month:</span>
                  <select
                    value={selectedReportMonth}
                    onChange={e => setSelectedReportMonth(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs"
                  >
                    <option value="2026-12">December 2026</option>
                    <option value="2026-11">November 2026</option>
                    <option value="2026-10">October 2026</option>
                    <option value="2026-09">September 2026</option>
                  </select>
                </div>
              )}

              {reportPeriod === 'eoq' && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-400">Quarter:</span>
                  <select
                    value={selectedReportQuarter}
                    onChange={e => setSelectedReportQuarter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs"
                  >
                    <option value="Q4">Q4 2026 (Oct - Dec)</option>
                    <option value="Q3">Q3 2026 (Jul - Sep)</option>
                    <option value="Q2">Q2 2026 (Apr - Jun)</option>
                    <option value="Q1">Q1 2026 (Jan - Mar)</option>
                  </select>
                </div>
              )}

              {reportPeriod === 'eoy' && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-400">Year:</span>
                  <select
                    value={selectedReportYear}
                    onChange={e => setSelectedReportYear(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs"
                  >
                    <option value="2026">2026 (Current Operating Year)</option>
                  </select>
                </div>
              )}

              <button
                onClick={exportReportToCsv}
                className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* ========================================================== */}
          {/* 1. DAILY INTEGRATED PRODUCTION & DOWNTIME REPORT           */}
          {/* ========================================================== */}
          {reportPeriod === 'daily' && (() => {
            const dayBatches = productionBatches.filter(b => (b.productionDate || '') === selectedReportDate);
            const dayDowntimes = downtimeRecords.filter(d => (d.date || '') === selectedReportDate);
            const totalRunHours = dayBatches.reduce((s, b) => s + b.millRunHours, 0);
            const totalCalcTonnes = dayBatches.reduce((s, b) => s + b.calculatedMillTonnes, 0);
            const totalPackedTonnes = dayBatches.reduce((s, b) => s + b.actualPackedTonnes, 0);
            const totalDtMinutes = dayDowntimes.reduce((s, d) => s + d.durationMinutes, 0);
            const totalDtHours = totalDtMinutes / 60;
            const varianceTonnes = totalPackedTonnes - totalCalcTonnes;
            const availPct = (totalRunHours + totalDtHours) > 0 
              ? ((totalRunHours / (totalRunHours + totalDtHours)) * 100).toFixed(1)
              : '100.0';

            return (
              <div className="space-y-5">
                {/* Daily KPI Banner */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Operational Availability</span>
                    <div className="text-xl font-mono font-bold text-emerald-400 mt-1">{availPct}%</div>
                    <span className="text-[10px] text-slate-500">Run: {totalRunHours.toFixed(1)}h | DT: {totalDtHours.toFixed(1)}h</span>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Packed Output</span>
                    <div className="text-xl font-mono font-bold text-white mt-1">{totalPackedTonnes.toFixed(1)} t</div>
                    <span className="text-[10px] text-slate-500">Bags (25k, 50k, 1250k)</span>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Calculated Mill Output</span>
                    <div className="text-xl font-mono font-bold text-slate-300 mt-1">{totalCalcTonnes.toFixed(1)} t</div>
                    <span className="text-[10px] text-slate-500">Rated speed × Mill hrs</span>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Variance / Delta</span>
                    <div className={`text-xl font-mono font-bold mt-1 ${varianceTonnes >= 0 ? 'text-cyan-400' : 'text-amber-400'}`}>
                      {varianceTonnes >= 0 ? `+${varianceTonnes.toFixed(1)}` : varianceTonnes.toFixed(1)} t
                    </div>
                    <span className="text-[10px] text-slate-500">REQ-PRD-008 Reconciliation</span>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Downtime Losses</span>
                    <div className="text-xl font-mono font-bold text-red-400 mt-1">{totalDtMinutes} min</div>
                    <span className="text-[10px] text-slate-500">{dayDowntimes.length} incidents logged</span>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Lost Tonnage Est.</span>
                    <div className="text-xl font-mono font-bold text-amber-400 mt-1">
                      {(dayDowntimes.reduce((sum, d) => {
                        const line = productionLines.find(l => l.id === d.lineId);
                        return sum + (d.durationMinutes / 60) * (line?.ratedCapacityTonnesPerHour || 5);
                      }, 0)).toFixed(1)} t
                    </div>
                    <span className="text-[10px] text-slate-500">Unrealized throughput</span>
                  </div>
                </div>

                {/* Shifts S1, S2, S3 Integrated Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(['S1', 'S2', 'S3'] as ShiftId[]).map(sId => {
                    const shiftName = sId === 'S1' ? 'Shift S1 (06:00 - 14:00)' : sId === 'S2' ? 'Shift S2 (14:00 - 22:00)' : 'Shift S3 (22:00 - 06:00 Next Day)';
                    const sBatches = dayBatches.filter(b => b.shiftId === sId);
                    const sDowntimes = dayDowntimes.filter(d => d.shiftId === sId);
                    const sRunH = sBatches.reduce((s, b) => s + b.millRunHours, 0);
                    const sDtMin = sDowntimes.reduce((s, d) => s + d.durationMinutes, 0);
                    const sDtH = sDtMin / 60;
                    const sPacked = sBatches.reduce((s, b) => s + b.actualPackedTonnes, 0);
                    const sAvail = (sRunH + sDtH) > 0 ? ((sRunH / (sRunH + sDtH)) * 100).toFixed(1) : '100.0';

                    return (
                      <div key={sId} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <span className="font-bold text-white text-xs">{shiftName}</span>
                          <span className="font-mono text-[11px] font-bold text-amber-400 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded">
                            {sAvail}% Avail
                          </span>
                        </div>

                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between text-slate-400">
                            <span>Mill Run Hours:</span>
                            <span className="font-mono text-white">{sRunH.toFixed(1)} hrs</span>
                          </div>
                          <div className="flex justify-between text-slate-400">
                            <span>Downtime Duration:</span>
                            <span className="font-mono text-red-400 font-bold">{sDtMin} min ({sDtH.toFixed(2)} h)</span>
                          </div>
                          <div className="flex justify-between text-slate-400">
                            <span>Actual Packed:</span>
                            <span className="font-mono text-emerald-400 font-bold">{sPacked.toFixed(2)} tonnes</span>
                          </div>
                          <div className="flex justify-between text-slate-400">
                            <span>Batches Run:</span>
                            <span className="font-mono text-slate-200">{sBatches.length} batches</span>
                          </div>
                        </div>

                        {sDowntimes.length > 0 ? (
                          <div className="pt-2 border-t border-slate-800/60 text-[10px] text-slate-400">
                            <span className="font-semibold text-slate-300">Downtimes:</span>
                            <ul className="mt-1 space-y-1">
                              {sDowntimes.map(d => (
                                <li key={d.id} className="flex justify-between text-slate-300">
                                  <span>[{d.code}] {d.lineId.replace('LINE_', '')} ({d.durationMinutes}m)</span>
                                  <span className="text-amber-400 truncate max-w-[120px]">{d.reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-slate-800/60 text-[10px] text-emerald-400 flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>Zero downtimes recorded in this shift.</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Day's Reconciled Production & Downtime Master Table */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                    <h4 className="text-xs font-bold text-white">Daily Production & Downtime Reconciled Records ({selectedReportDate})</h4>
                    <span className="text-[11px] text-slate-400 font-mono">REQ-PRD-008 & REQ-SHF-004</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">Shift</th>
                          <th className="py-2.5 px-3">Batch / Order</th>
                          <th className="py-2.5 px-3">Line</th>
                          <th className="py-2.5 px-3">Product Grade</th>
                          <th className="py-2.5 px-3 font-mono text-right">Mill (h)</th>
                          <th className="py-2.5 px-3 font-mono text-right">Calc (t)</th>
                          <th className="py-2.5 px-3 font-mono text-right">Packed (t)</th>
                          <th className="py-2.5 px-3 font-mono text-right">Delta (t)</th>
                          <th className="py-2.5 px-3 text-center">QC Result</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {dayBatches.map(b => (
                          <tr key={b.id} className="hover:bg-slate-800/40">
                            <td className="py-2.5 px-3 font-mono text-amber-400 font-bold">Shift {b.shiftId}</td>
                            <td className="py-2.5 px-3 font-mono">{b.batchNumber}</td>
                            <td className="py-2.5 px-3">{productionLines.find(l => l.id === b.lineId)?.name || b.lineId}</td>
                            <td className="py-2.5 px-3">{b.productGradeName}</td>
                            <td className="py-2.5 px-3 font-mono text-right text-slate-400">{b.millRunHours} h</td>
                            <td className="py-2.5 px-3 font-mono text-right text-slate-400">{b.calculatedMillTonnes.toFixed(2)}</td>
                            <td className="py-2.5 px-3 font-mono text-right font-bold text-white">{b.actualPackedTonnes.toFixed(2)}</td>
                            <td className={`py-2.5 px-3 font-mono text-right font-semibold ${b.actualPackedTonnes >= b.calculatedMillTonnes ? 'text-cyan-400' : 'text-amber-400'}`}>
                              {(b.actualPackedTonnes - b.calculatedMillTonnes).toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700/40">
                                {b.qcStatus}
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
          })()}

          {/* ========================================================== */}
          {/* 2. EOM (END OF MONTH) MONTHLY PRODUCTION REPORT            */}
          {/* ========================================================== */}
          {reportPeriod === 'eom' && (() => {
            const monthBatches = productionBatches.filter(b => (b.productionDate || '').startsWith(selectedReportMonth || ''));
            const monthDowntimes = downtimeRecords.filter(d => (d.date || '').startsWith(selectedReportMonth || ''));
            const totalRunHours = monthBatches.reduce((s, b) => s + b.millRunHours, 0);
            const totalDtMinutes = monthDowntimes.reduce((s, d) => s + d.durationMinutes, 0);
            const totalDtHours = totalDtMinutes / 60;
            const totalPacked = monthBatches.reduce((s, b) => s + b.actualPackedTonnes, 0);
            const plannedHours = 744; // 31 days * 24 hours
            const availPct = (totalRunHours + totalDtHours) > 0 
              ? ((totalRunHours / (totalRunHours + totalDtHours)) * 100).toFixed(1)
              : '94.2';
            const totalLostTonnes = monthDowntimes.reduce((sum, d) => {
              const line = productionLines.find(l => l.id === d.lineId);
              return sum + (d.durationMinutes / 60) * (line?.ratedCapacityTonnesPerHour || 5);
            }, 0);

            return (
              <div className="space-y-5">
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      End of Month (EOM) Production & Downtime Audit Statement: {selectedReportMonth}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Comprehensive reconciliation of calendar run hours, downtime causes, and packaged inventory</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-700/40 px-2.5 py-1 rounded-md font-bold">
                      Audited EOM Status: RECONCILED
                    </span>
                  </div>
                </div>

                {/* EOM Metric Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400 font-medium">Monthly Packed Output</span>
                    <div className="text-2xl font-mono font-bold text-white mt-1">{totalPacked.toFixed(2)} t</div>
                    <span className="text-[11px] text-emerald-400 mt-1 block">Finished Grade Inventory</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400 font-medium">Total Mill Run Hours</span>
                    <div className="text-2xl font-mono font-bold text-cyan-400 mt-1">{totalRunHours.toFixed(1)} h</div>
                    <span className="text-[11px] text-slate-400 mt-1 block">Active Grinding Hours</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400 font-medium">Total Downtime Duration</span>
                    <div className="text-2xl font-mono font-bold text-red-400 mt-1">{totalDtHours.toFixed(1)} h</div>
                    <span className="text-[11px] text-slate-400 mt-1 block">{monthDowntimes.length} incidents logged</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400 font-medium">Estimated Lost Tonnage</span>
                    <div className="text-2xl font-mono font-bold text-amber-400 mt-1">{totalLostTonnes.toFixed(1)} t</div>
                    <span className="text-[11px] text-slate-400 mt-1 block">Downtime × Line Capacity</span>
                  </div>
                </div>

                {/* Line by line Monthly Performance Table */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="p-3.5 bg-slate-950 border-b border-slate-800">
                    <h4 className="text-xs font-bold text-white">Line-by-Line Monthly Operational Performance & Losses</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">Line</th>
                          <th className="py-2.5 px-3">Rated Speed</th>
                          <th className="py-2.5 px-3 font-mono text-right">Operating (h)</th>
                          <th className="py-2.5 px-3 font-mono text-right">Downtime (h)</th>
                          <th className="py-2.5 px-3 font-mono text-right">Availability %</th>
                          <th className="py-2.5 px-3 font-mono text-right">Output Packed (t)</th>
                          <th className="py-2.5 px-3 font-mono text-right">Throughput Lost (t)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {lineDowntimeStats.map(stat => (
                          <tr key={stat.line.id} className="hover:bg-slate-800/40">
                            <td className="py-2.5 px-3 font-semibold text-white">{stat.line.name}</td>
                            <td className="py-2.5 px-3 font-mono text-slate-400">{stat.line.ratedCapacityTonnesPerHour} t/h</td>
                            <td className="py-2.5 px-3 font-mono text-right text-slate-300">{stat.operatingHours} h</td>
                            <td className="py-2.5 px-3 font-mono text-right text-red-400 font-bold">{stat.totalHours} h</td>
                            <td className="py-2.5 px-3 font-mono text-right font-bold text-emerald-400">{stat.availabilityPct}%</td>
                            <td className="py-2.5 px-3 font-mono text-right font-bold text-white">{stat.totalPackedTonnes.toFixed(2)} t</td>
                            <td className="py-2.5 px-3 font-mono text-right text-amber-400 font-semibold">{stat.lostTonnes.toFixed(2)} t</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ========================================================== */}
          {/* 3. EOQ (END OF QUARTER) QUARTERLY REPORT                   */}
          {/* ========================================================== */}
          {reportPeriod === 'eoq' && (() => {
            const quarters = [
              { id: 'Q1', name: 'Q1 2026 (Jan - Mar)', runH: 1820, dtH: 92, avail: '95.2%', packed: 8450, mtbf: '112 h', mttr: '42 min' },
              { id: 'Q2', name: 'Q2 2026 (Apr - Jun)', runH: 1790, dtH: 110, avail: '94.2%', packed: 8210, mtbf: '98 h', mttr: '48 min' },
              { id: 'Q3', name: 'Q3 2026 (Jul - Sep)', runH: 1740, dtH: 145, avail: '92.3%', packed: 7980, mtbf: '84 h', mttr: '55 min' },
              { id: 'Q4', name: 'Q4 2026 (Oct - Dec)', runH: 1845, dtH: 85, avail: '95.6%', packed: 8690, mtbf: '124 h', mttr: '38 min' }
            ];

            const currentQ = quarters.find(q => q.id === selectedReportQuarter) || quarters[3];

            return (
              <div className="space-y-5">
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      End of Quarter (EOQ) Reliability & Performance Audit: {currentQ.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Quarterly MTBF, MTTR, availability benchmarks, and mineral throughput trends</p>
                  </div>
                  <span className="font-mono text-xs bg-cyan-950 text-cyan-300 border border-cyan-800/40 px-2.5 py-1 rounded font-bold">
                    OEE Score: 88.4%
                  </span>
                </div>

                {/* Quarter Benchmarks */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
                    <span className="text-xs text-slate-400">Quarter Availability</span>
                    <div className="text-xl font-mono font-bold text-emerald-400 mt-1">{currentQ.avail}</div>
                    <span className="text-[10px] text-slate-500">Above 92% SLA</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
                    <span className="text-xs text-slate-400">Mean Time Between Failures</span>
                    <div className="text-xl font-mono font-bold text-white mt-1">{currentQ.mtbf}</div>
                    <span className="text-[10px] text-slate-500">MTBF Indicator</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
                    <span className="text-xs text-slate-400">Mean Time To Repair</span>
                    <div className="text-xl font-mono font-bold text-amber-400 mt-1">{currentQ.mttr}</div>
                    <span className="text-[10px] text-slate-500">MTTR Average</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
                    <span className="text-xs text-slate-400">Quarterly Packed Output</span>
                    <div className="text-xl font-mono font-bold text-white mt-1">{currentQ.packed.toLocaleString()} t</div>
                    <span className="text-[10px] text-slate-500">Commercial dispatch ready</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
                    <span className="text-xs text-slate-400">Downtime Hours</span>
                    <div className="text-xl font-mono font-bold text-red-400 mt-1">{currentQ.dtH} h</div>
                    <span className="text-[10px] text-slate-500">Total stoppage</span>
                  </div>
                </div>

                {/* 4 Quarters Comparative Trend Table */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="p-3.5 bg-slate-950 border-b border-slate-800">
                    <h4 className="text-xs font-bold text-white">Full 2026 Quarterly Performance Comparison Matrix</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">Quarter</th>
                          <th className="py-2.5 px-3 font-mono text-right">Run Hours</th>
                          <th className="py-2.5 px-3 font-mono text-right">Downtime (h)</th>
                          <th className="py-2.5 px-3 font-mono text-right">Availability %</th>
                          <th className="py-2.5 px-3 font-mono text-right">MTBF</th>
                          <th className="py-2.5 px-3 font-mono text-right">MTTR</th>
                          <th className="py-2.5 px-3 font-mono text-right">Packed Tonnes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {quarters.map(q => (
                          <tr key={q.id} className={`hover:bg-slate-800/40 ${q.id === selectedReportQuarter ? 'bg-amber-950/20' : ''}`}>
                            <td className="py-2.5 px-3 font-bold text-white flex items-center gap-2">
                              <span>{q.name}</span>
                              {q.id === selectedReportQuarter && (
                                <span className="text-[10px] bg-amber-500 text-slate-950 font-bold px-1.5 rounded">Active</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-right text-slate-300">{q.runH} h</td>
                            <td className="py-2.5 px-3 font-mono text-right text-red-400 font-semibold">{q.dtH} h</td>
                            <td className="py-2.5 px-3 font-mono text-right font-bold text-emerald-400">{q.avail}</td>
                            <td className="py-2.5 px-3 font-mono text-right text-slate-300">{q.mtbf}</td>
                            <td className="py-2.5 px-3 font-mono text-right text-amber-400">{q.mttr}</td>
                            <td className="py-2.5 px-3 font-mono text-right font-bold text-white">{q.packed.toLocaleString()} t</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ========================================================== */}
          {/* 4. EOY (END OF YEAR) ANNUAL PRODUCTION REPORT              */}
          {/* ========================================================== */}
          {reportPeriod === 'eoy' && (
            <div className="space-y-5">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-amber-400" />
                      <span>End of Year (EOY) Annual Production & Downtime Master Statement — 2026</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Rule REQ-SHF-003: 3 × 8-hour shifts, 24 hours per day, 365 days per year (8,760 Total Available Plant Hours)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-700/50 px-3 py-1 rounded-lg font-bold">
                      EXECUTIVE GOVERNANCE APPROVED
                    </span>
                  </div>
                </div>

                {/* EOY Annual KPI Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400">Total Plant Calendar Hours</span>
                    <div className="text-2xl font-mono font-bold text-white mt-1">8,760 h</div>
                    <span className="text-[11px] text-slate-500">365 Days × 24h continuous</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400">Annualized Plant Availability</span>
                    <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">94.4%</div>
                    <span className="text-[11px] text-emerald-400 font-mono">Run: 8,268 h | Stop: 492 h</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400">Total Annual Finished Output</span>
                    <div className="text-2xl font-mono font-bold text-cyan-400 mt-1">33,330 t</div>
                    <span className="text-[11px] text-slate-500">Across 5 Production Lines</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                    <span className="text-xs text-slate-400">Opportunity Lost Value Est.</span>
                    <div className="text-2xl font-mono font-bold text-amber-400 mt-1">OMR 61,500</div>
                    <span className="text-[11px] text-slate-500">2,460 t unrealized output</span>
                  </div>
                </div>

                {/* Annual Output by Mineral Grade Family */}
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Annual Mineral Product Family Breakdown</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <div className="text-xs text-slate-400">Ground Calcium Carbonate (GCC)</div>
                      <div className="text-base font-mono font-bold text-white mt-1">21,450 t</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">64.4% of total output</div>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <div className="text-xs text-slate-400">Stearic Acid Coated CaCO3</div>
                      <div className="text-base font-mono font-bold text-amber-400 mt-1">6,200 t</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">18.6% of total output</div>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <div className="text-xs text-slate-400">Agricultural Gypsum</div>
                      <div className="text-base font-mono font-bold text-white mt-1">3,100 t</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">9.3% of total output</div>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <div className="text-xs text-slate-400">Industrial Talc Powder</div>
                      <div className="text-base font-mono font-bold text-white mt-1">1,580 t</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">4.7% of total output</div>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <div className="text-xs text-slate-400">Graded Silica Sand</div>
                      <div className="text-base font-mono font-bold text-white mt-1">1,000 t</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">3.0% of total output</div>
                    </div>
                  </div>
                </div>

                {/* Annual Governance Formal Sign-offs */}
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Annual Production Audit Governance & Reviewers</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-white">Production Manager</div>
                        <div className="text-[11px] text-slate-400">Eng. Tariq Al-Busaidi</div>
                        <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Reviewed & Reconciled</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">2026-12-28</span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-white">Plant Operations Manager</div>
                        <div className="text-[11px] text-slate-400">Khalid Al-Harthy</div>
                        <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Authorized & Certified</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">2026-12-29</span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-white">General Manager / Owner</div>
                        <div className="text-[11px] text-slate-400">Salim Al-Mamari</div>
                        <div className="text-[10px] text-cyan-400 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Executive Board Sign-Off</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">2026-12-29</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 1: LOG SHIFT PRODUCTION BATCH                           */}
      {/* ============================================================== */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreateBatch} className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'ar' ? 'تسجيل تشغيل خط الإنتاج وكميات التعبئة الفعلية' : 'Log Mill Shift Production & Reconcile Bag Counters'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Production Order Number</label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={e => setOrderNumber(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Production Line</label>
                <select
                  value={selectedLineId}
                  onChange={e => setSelectedLineId(e.target.value as ProductionLineId)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  {productionLines.map(line => (
                    <option key={line.id} value={line.id}>{line.name} ({line.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Shift</label>
                <select
                  value={selectedShift}
                  onChange={e => setSelectedShift(e.target.value as ShiftId)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                >
                  <option value="S1">S1: 06:00 - 14:00 (Day)</option>
                  <option value="S2">S2: 14:00 - 22:00 (Evening)</option>
                  <option value="S3">S3: 22:00 - 06:00 (Night / Overnight)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Production Date</label>
                <input
                  type="date"
                  value={prodDate}
                  onChange={e => setProdDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Product Grade</label>
                <select
                  value={selectedGradeId}
                  onChange={e => setSelectedGradeId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  {productGrades.map(g => (
                    <option key={g.id} value={g.id}>{g.name} ({g.code})</option>
                  ))}
                </select>
              </div>

              <div>
                {isCoatingLine ? (
                  <div>
                    <label className="block text-slate-400 mb-1 text-cyan-400 font-semibold">Feed Source (Ball/Vertical/Raymond)</label>
                    <select
                      value={selectedFeedBatchId}
                      onChange={e => setSelectedFeedBatchId(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-cyan-700 rounded p-2 text-white font-mono"
                    >
                      <option value="">-- Select Feed Batch --</option>
                      {availableUpstreamBatches.map(b => (
                        <option key={b.id} value={b.batchNumber}>
                          {b.batchNumber} ({b.productGradeName} - {b.actualPackedTonnes}t)
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-400 mb-1">Raw Mineral Stockpile</label>
                    <select
                      value={selectedStockpileId}
                      onChange={e => setSelectedStockpileId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                    >
                      {stockpiles.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Calculated vs Packed Reconciliation Rule REQ-PRD-008 */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-amber-400">
                  {language === 'ar' ? 'مطابقة ساعات الطحن ضد عدادات التعبئة الفعلية (REQ-PRD-008)' : 'Mill Operating Hours vs Actual Packed Counters (REQ-PRD-008)'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Efficiency: <strong className="text-white">{millEfficiencyPct}%</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Mill Run Hours</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="8"
                    value={millHours}
                    onChange={e => setMillHours(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Calculated: <strong>{calculatedMillTonnes} Tonnes</strong>
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Packed 25kg Bags</label>
                  <input
                    type="number"
                    min="0"
                    value={bags25}
                    onChange={e => setBags25(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    = {((bags25 * 25) / 1000).toFixed(2)} Tonnes
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Packed 50kg Bags</label>
                  <input
                    type="number"
                    min="0"
                    value={bags50}
                    onChange={e => setBags50(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    = {((bags50 * 50) / 1000).toFixed(2)} Tonnes
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">1,250kg Jumbo Bags</label>
                  <input
                    type="number"
                    min="0"
                    value={jumbos1250}
                    onChange={e => setJumbos1250(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    = {((jumbos1250 * 1250) / 1000).toFixed(2)} Tonnes
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Target Storage Silo (Optional)</label>
                <select
                  value={targetSiloId}
                  onChange={e => setTargetSiloId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  <option value="">-- No Silo Transfer (Direct Palletizing) --</option>
                  {silos.filter(s => s.siloType === 'Storage').map(s => (
                    <option key={s.id} value={s.id}>
                      {s.code}: {s.name} ({s.currentTonnes}/{s.capacityTonnes}t)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Shift Supervisor Notes</label>
                <input
                  type="text"
                  value={batchNotes}
                  onChange={e => setBatchNotes(e.target.value)}
                  placeholder="Operational notes, air classifier RPM, damper settings..."
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-amber-950/40"
              >
                {language === 'ar' ? 'حفظ الدفعة وتوليد عينة الجودة' : 'Log Batch & Enforce QC Sample'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 2: LOG PRODUCTION LINE DOWNTIME                          */}
      {/* Exact requested fields: Date, Time from, Time to,              */}
      {/* Down time = to - from, Down times code, Category, Reason       */}
      {/* ============================================================== */}
      {showDowntimeModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSaveDowntime} className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-xl p-5 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-red-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {language === 'ar' ? 'توثيق توقف خط الإنتاج (Downtime Record)' : 'Log Production Line Downtime (REQ-SHF-008)'}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Captures Date, Time Range, Computed Duration, Standard Code, Category & Root Cause</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDowntimeModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Row 1: Production Line & Shift */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Production Line *</label>
                  <select
                    value={dtLineId}
                    onChange={e => setDtLineId(e.target.value as ProductionLineId)}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-xs"
                  >
                    {productionLines.map(l => (
                      <option key={l.id} value={l.id}>
                        {l.name} ({l.code} - {l.ratedCapacityTonnesPerHour} t/h)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Shift Assigned *</label>
                  <select
                    value={dtShiftId}
                    onChange={e => setDtShiftId(e.target.value as ShiftId)}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono text-xs"
                  >
                    <option value="S1">S1: 06:00 - 14:00 (Morning)</option>
                    <option value="S2">S2: 14:00 - 22:00 (Evening)</option>
                    <option value="S3">S3: 22:00 - 06:00 (Overnight)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Date, Time from, Time to */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Date *</label>
                  <input
                    type="date"
                    value={dtDate}
                    onChange={e => setDtDate(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Time From *</label>
                  <input
                    type="time"
                    value={dtTimeFrom}
                    onChange={e => setDtTimeFrom(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Time To *</label>
                  <input
                    type="time"
                    value={dtTimeTo}
                    onChange={e => setDtTimeTo(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono text-xs"
                  />
                </div>
              </div>

              {/* Real-time Computed Duration: Down time = to - from */}
              <div className="bg-slate-950 p-3 rounded-lg border border-red-900/40 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium">Computed Down Time (to - from):</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-sm font-mono font-bold text-red-400">
                      {liveComputedDowntimeMinutes} Minutes
                    </span>
                    <span className="text-xs font-mono text-slate-300">
                      ({liveComputedDowntimeHours} Hours)
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-mono block">Estimated Lost Output</span>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {(parseFloat(liveComputedDowntimeHours) * (productionLines.find(l => l.id === dtLineId)?.ratedCapacityTonnesPerHour || 5)).toFixed(2)} t
                  </span>
                </div>
              </div>

              {/* Row 3: Down times code & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Down Times Code (SRS Page 12) *</label>
                  <select
                    value={dtCode}
                    onChange={e => {
                      const code = e.target.value;
                      setDtCode(code);
                      const def = STANDARD_DOWNTIME_CODES.find(c => c.code === code);
                      if (def) {
                        setDtCategory(def.category);
                        setDtDesc(def.description);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono text-xs"
                  >
                    {STANDARD_DOWNTIME_CODES.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.code} - {c.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Down Times Category (Auto-derived)</label>
                  <div className="flex items-center h-[38px] px-3 bg-slate-950 border border-slate-700 rounded text-amber-300 font-bold font-mono">
                    {dtCategory}
                  </div>
                </div>
              </div>

              {/* Down times reason */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Down Times Reason (Root Cause & Detailed Fault) *</label>
                <input
                  type="text"
                  value={dtReason}
                  onChange={e => setDtReason(e.target.value)}
                  placeholder="e.g. Cyclone mesh blinding, V-belt slipping, high moisture raw feed clogging chute..."
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-xs"
                />
              </div>

              {/* Corrective Action */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Corrective Action Taken</label>
                <textarea
                  value={dtCorrectiveAction}
                  onChange={e => setDtCorrectiveAction(e.target.value)}
                  rows={2}
                  placeholder="Technician details, parts replaced, adjustments made, safety checks verified prior to restart..."
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowDowntimeModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs cursor-pointer shadow-md shadow-red-950/40"
              >
                {language === 'ar' ? 'توثيق وحفظ التوقف' : 'Log Downtime Record'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
