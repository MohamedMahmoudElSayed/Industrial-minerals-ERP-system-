/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * PRODUCTION MANAGEMENT & SHIFT REPORTING
 * Independent milling lines, shared downstream coating traceability without double counting,
 * bag counter reconciliation, and downtime tracking.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { ProductionLineId, ShiftId } from '../types/erp';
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
  ShieldCheck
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
    createProductionBatch,
    recordDowntime
  } = useERP();

  const t = translations[language];

  // Modals & Form state
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showDowntimeModal, setShowDowntimeModal] = useState<boolean>(false);

  // Batch Form
  const [orderNumber, setOrderNumber] = useState<string>('PO-PRD-2026-' + Math.floor(300 + Math.random() * 90));
  const [selectedLineId, setSelectedLineId] = useState<ProductionLineId>('LINE_RAYMOND');
  const [selectedStockpileId, setSelectedStockpileId] = useState<string>(stockpiles[0]?.id || '');
  const [selectedFeedBatchId, setSelectedFeedBatchId] = useState<string>('');
  const [selectedGradeId, setSelectedGradeId] = useState<string>(productGrades[0]?.id || '');
  const [selectedShift, setSelectedShift] = useState<ShiftId>('S1');
  const [prodDate, setProdDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [millHours, setMillHours] = useState<number>(7.5);
  const [bags25, setBags25] = useState<number>(400);
  const [bags50, setBags50] = useState<number>(200);
  const [jumbos1250, setJumbos1250] = useState<number>(10);
  const [targetSiloId, setTargetSiloId] = useState<string>(silos.find(s => s.siloType === 'Storage')?.id || '');
  const [batchNotes, setBatchNotes] = useState<string>('');

  // Downtime Form
  const [dtLineId, setDtLineId] = useState<ProductionLineId>('LINE_RAYMOND');
  const [dtCode, setDtCode] = useState<string>('A002');
  const [dtCategory, setDtCategory] = useState<'Planned' | 'Breakdown' | 'Process' | 'Labor' | 'Quality' | 'External'>('Planned');
  const [dtDesc, setDtDesc] = useState<string>('Planned Shutdown - Changeover');
  const [dtDuration, setDtDuration] = useState<number>(30);
  const [dtNotes, setDtNotes] = useState<string>('');

  const selectedLine = productionLines.find(l => l.id === selectedLineId);
  const isCoatingLine = selectedLineId === 'LINE_COATING';

  // Real-time packed tonnage calculation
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
      code: dtCode,
      category: dtCategory,
      description: dtDesc,
      lineId: dtLineId,
      durationMinutes: dtDuration,
      notes: dtNotes
    });
    setShowDowntimeModal(false);
  };

  // Potential upstream feed batches for Coating (from Ball, Vertical, or Raymond mills)
  const availableUpstreamBatches = productionBatches.filter(b => b.lineId !== 'LINE_COATING');

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Cog className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.productionTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.productionDesc}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDowntimeModal(true)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{language === 'ar' ? 'تسجيل توقف خط (Downtime)' : 'Log Line Downtime'}</span>
          </button>
          <button
            onClick={() => setShowBatchModal(true)}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm shadow-amber-950/40"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>{language === 'ar' ? 'تسجيل دفعة إنتاج وردية' : 'Log Shift Production Batch'}</span>
          </button>
        </div>
      </div>

      {/* Production Lines Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {productionLines.map(line => {
          const isRunning = line.currentStatus === 'RUNNING';
          const isCoating = line.lineType === 'Coating';
          return (
            <div
              key={line.id}
              className={`p-3.5 rounded-xl border transition ${
                isRunning
                  ? 'bg-slate-900 border-emerald-500/30 shadow-sm shadow-emerald-950/20'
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
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                  {line.currentStatus}
                </span>
              </div>

              <div className="mt-2.5">
                <h4 className="text-xs font-bold text-white truncate" title={line.name}>
                  {line.name}
                </h4>
                <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
                  <span>Capacity:</span>
                  <span className="font-mono font-semibold text-slate-200">{line.ratedCapacityTonnesPerHour} t/h</span>
                </div>
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>Power:</span>
                  <span className="font-mono text-slate-300">{line.ratedPowerKw} kW</span>
                </div>
                <div className="text-[10px] text-amber-400/90 mt-1 font-mono">
                  {line.operatingRangeMicron}
                </div>
              </div>

              {isCoating && (
                <div className="mt-2 text-[10px] bg-amber-950/40 text-amber-300 p-1.5 rounded border border-amber-900/40">
                  Shared Downstream Process (Feed Traceable)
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

      {/* Log Shift Production Modal */}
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
                <label className="block text-slate-400 mb-1">Production Order #</label>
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
                  {productionLines.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Shift</label>
                <select
                  value={selectedShift}
                  onChange={e => setSelectedShift(e.target.value as ShiftId)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  <option value="S1">S1 (06:00 - 14:00 Day)</option>
                  <option value="S2">S2 (14:00 - 22:00 Evening)</option>
                  <option value="S3">S3 (22:00 - 06:00 Night)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Product Grade</label>
                <select
                  value={selectedGradeId}
                  onChange={e => setSelectedGradeId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  {productGrades.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.nominalSizeMicron} µm)
                    </option>
                  ))}
                </select>
              </div>

              {/* Shared Coating Feed Selection (Enforces REQ-PRD-014) */}
              {isCoatingLine ? (
                <div>
                  <label className="block text-amber-400 mb-1 font-semibold">Feed Batch (Upstream Mill)</label>
                  <select
                    value={selectedFeedBatchId}
                    onChange={e => setSelectedFeedBatchId(e.target.value)}
                    required
                    className="w-full bg-amber-950/60 border border-amber-600 rounded p-2 text-white"
                  >
                    <option value="">-- Select Feed Batch --</option>
                    {availableUpstreamBatches.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.batchNumber} ({b.productGradeName} - {b.actualPackedTonnes} t)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-slate-400 mb-1">Source Raw Stockpile</label>
                  <select
                    value={selectedStockpileId}
                    onChange={e => setSelectedStockpileId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                  >
                    {stockpiles.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.currentWeighbridgeTonnes} t)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1">Mill Run Hours</label>
                <input
                  type="number"
                  step="0.1"
                  value={millHours}
                  onChange={e => setMillHours(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>
            </div>

            {/* Bag Packing Machine Counters (Rule REQ-PRD-008) */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold text-amber-400">
                  Packing Machine Counter Readings (Bag Quantities)
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  Packed Tonnes: {calculatedPackedTonnes} t (Mill Calc: {calculatedMillTonnes} t, Efficiency: {millEfficiencyPct}%)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">25 kg Valve Bags Count</label>
                  <input
                    type="number"
                    value={bags25}
                    onChange={e => setBags25(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 font-mono">
                    = {((bags25 * 25) / 1000).toFixed(2)} Tonnes
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">50 kg Heavy Bags Count</label>
                  <input
                    type="number"
                    value={bags50}
                    onChange={e => setBags50(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 font-mono">
                    = {((bags50 * 50) / 1000).toFixed(2)} Tonnes
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">1,250 kg Jumbo Bags Count</label>
                  <input
                    type="number"
                    value={jumbos1250}
                    onChange={e => setJumbos1250(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 font-mono">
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

      {/* Log Line Downtime Modal */}
      {showDowntimeModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSaveDowntime} className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'ar' ? 'توثيق توقف خط الإنتاج (Downtime Record)' : 'Log Production Line Downtime (REQ-SHF-008)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDowntimeModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Production Line</label>
                <select
                  value={dtLineId}
                  onChange={e => setDtLineId(e.target.value as ProductionLineId)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  {productionLines.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Downtime Code</label>
                  <select
                    value={dtCode}
                    onChange={e => {
                      const code = e.target.value;
                      setDtCode(code);
                      if (code === 'A001') { setDtCategory('Planned'); setDtDesc('Planned Shutdown - Maintenance'); }
                      if (code === 'A002') { setDtCategory('Planned'); setDtDesc('Planned Shutdown - Changeover'); }
                      if (code === 'B001') { setDtCategory('Breakdown'); setDtDesc('Breakdown - Mechanical'); }
                      if (code === 'B002') { setDtCategory('Breakdown'); setDtDesc('Breakdown - Electrical'); }
                      if (code === 'B003') { setDtCategory('Breakdown'); setDtDesc('Breakdown - Pneumatic/Hydraulic'); }
                      if (code === 'C001') { setDtCategory('Process'); setDtDesc('Process - Upstream Feed'); }
                      if (code === 'C002') { setDtCategory('Process'); setDtDesc('Process - Downstream Packing'); }
                      if (code === 'E001') { setDtCategory('Quality'); setDtDesc('Quality - Off-Spec Stop'); }
                      if (code === 'F001') { setDtCategory('External'); setDtDesc('External - Power Outage'); }
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  >
                    <option value="A001">A001 - Planned Maintenance</option>
                    <option value="A002">A002 - Planned Changeover</option>
                    <option value="B001">B001 - Mechanical Breakdown</option>
                    <option value="B002">B002 - Electrical Breakdown</option>
                    <option value="B003">B003 - Pneumatic / Hydraulic</option>
                    <option value="C001">C001 - Process Upstream</option>
                    <option value="C002">C002 - Process Downstream</option>
                    <option value="E001">E001 - Quality Off-Spec</option>
                    <option value="F001">F001 - External Power Outage</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={dtDuration}
                    onChange={e => setDtDuration(parseInt(e.target.value, 10) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Description & Root Cause</label>
                <input
                  type="text"
                  value={dtDesc}
                  onChange={e => setDtDesc(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Corrective Action Taken</label>
                <textarea
                  value={dtNotes}
                  onChange={e => setDtNotes(e.target.value)}
                  rows={2}
                  placeholder="Technician details, parts replaced, restart checks..."
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDowntimeModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-amber-950/40"
              >
                {language === 'ar' ? 'حفظ توقف الخط' : 'Record Downtime'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
