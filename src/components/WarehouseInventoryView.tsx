/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * WAREHOUSE & MOVEMENT-BASED INVENTORY GOVERNANCE
 * Multi-dimensional inventory (Company/Plant/Warehouse/Area/Grade/Batch/Status),
 * negative stock prevention, and enforced QC Hold dispatch blockage.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { StockItem, MovementType, InventoryStatus } from '../types/erp';
import {
  Warehouse,
  Plus,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Send,
  Boxes,
  ArrowRightLeft,
  XCircle,
  Truck
} from 'lucide-react';

export const WarehouseInventoryView: React.FC = () => {
  const {
    language,
    stockItems,
    attemptWarehouseDispatch,
    recordStockMovement
  } = useERP();

  const t = translations[language];

  // Dispatch Simulator State
  const [showDispatchModal, setShowDispatchModal] = useState<boolean>(false);
  const [showMovementModal, setShowMovementModal] = useState<boolean>(false);
  const [selectedStockId, setSelectedStockId] = useState<string>(stockItems[0]?.id || '');
  const [dispatchTonnes, setDispatchTonnes] = useState<number>(5.0);
  const [customerOrderRef, setCustomerOrderRef] = useState<string>('SO-2026-OM-910');

  // Manual Movement Form State
  const [movType, setMovType] = useState<MovementType>('Warehouse relocation');
  const [sourceLoc, setSourceLoc] = useState<string>('BAY-A1');
  const [destLoc, setDestLoc] = useState<string>('BAY-B2');
  const [movUnits, setMovUnits] = useState<number>(50);
  const [movTonnes, setMovTonnes] = useState<number>(1.25);
  const [movReason, setMovReason] = useState<string>('Relocation to packaging bay');

  const selectedStock = stockItems.find(s => s.id === selectedStockId);

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStock) return;

    attemptWarehouseDispatch(selectedStock.id, dispatchTonnes, customerOrderRef);
    setShowDispatchModal(false);
  };

  const handleMovementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStock) return;

    recordStockMovement({
      movementType: movType,
      sourceLocation: sourceLoc,
      destinationLocation: destLoc,
      productGradeId: selectedStock.productGradeId,
      productGradeName: selectedStock.productGradeName,
      batchNumber: selectedStock.batchNumber,
      quantityUnits: movUnits,
      tonnes: movTonnes,
      previousStatus: selectedStock.status,
      newStatus: selectedStock.status,
      reason: movReason
    });

    setShowMovementModal(false);
  };

  const totalAvailableTonnes = stockItems
    .filter(s => s.status === 'Available')
    .reduce((acc, s) => acc + s.totalTonnes, 0);

  const totalHeldTonnes = stockItems
    .filter(s => s.status === 'QC Hold')
    .reduce((acc, s) => acc + s.totalTonnes, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.warehouseTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.warehouseDesc}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMovementModal(true)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
            <span>{language === 'ar' ? 'تسجيل حركة مستودعية' : 'Log Stock Movement'}</span>
          </button>

          <button
            onClick={() => setShowDispatchModal(true)}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm shadow-amber-950/40"
          >
            <Truck className="w-4 h-4 text-slate-950" />
            <span>{language === 'ar' ? 'صرف شحنة للعميل (اختبار الحظر)' : 'Dispatch Customer Order'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'المخزون المتاح للشحن الفوري' : 'Available Stock For Dispatch'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-2 font-mono">
            {totalAvailableTonnes.toFixed(2)} <span className="text-xs text-slate-400 font-normal">t</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'معتمد بشهادة تحليل COA' : 'Authorized with signed COA'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'المخزون المحجوز (QC Hold)' : 'Stock on Mandatory QC Hold'}</span>
            <ShieldAlert className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-2 font-mono">
            {totalHeldTonnes.toFixed(2)} <span className="text-xs text-slate-400 font-normal">t</span>
          </div>
          <div className="text-[11px] text-rose-400 mt-1 font-semibold">
            {language === 'ar' ? 'محظور قطعياً من الصرف الميداني' : 'System strictly blocks dispatch (DB-004)'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'إجمالي الدفعات بالمستودع' : 'Total Tracked Batches'}</span>
            <Boxes className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">
            {stockItems.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'تتبع كامل بالباركود وموقع الرف' : 'Multi-dimensional location tracking'}
          </div>
        </div>
      </div>

      {/* Stock Items Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Boxes className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              {language === 'ar' ? 'أرصدة المستودع متعددة الأبعاد وحالة الإفراج' : 'Multi-Dimensional Stock Inventory (REQ-WHS-005)'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Rules DB-004 & POC-WH-01 Enforced
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Batch Number</th>
                <th className="py-3 px-4">Warehouse & Bay Location</th>
                <th className="py-3 px-4">Product & Grade</th>
                <th className="py-3 px-4">Packaging Format</th>
                <th className="py-3 px-4 font-mono text-right">Bags / Units</th>
                <th className="py-3 px-4 font-mono text-right">Total Tonnes</th>
                <th className="py-3 px-4 text-center">Stock Status</th>
                <th className="py-3 px-4 text-center">Dispatch Authorization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {stockItems.map(item => {
                const isHeld = item.isBlockedFromDispatch || item.status === 'QC Hold';
                return (
                  <tr key={item.id} className="hover:bg-slate-800/50 transition">
                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-white">{item.batchNumber}</div>
                      <div className="text-[10px] text-slate-500">Updated: {new Date(item.lastUpdated).toLocaleTimeString()}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-medium">{item.warehouseId}</div>
                      <div className="text-[10px] font-mono text-cyan-400">{item.areaCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200">{item.productGradeName}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {item.packagingType}
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-300">
                      {item.quantityUnits}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold text-white">
                      {item.totalTonnes.toFixed(2)} t
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide ${
                        item.status === 'Available'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/40'
                          : item.status === 'QC Hold'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-600/40'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-600/40'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isHeld ? (
                        <span className="flex items-center justify-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800/50">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>BLOCKED (DB-004)</span>
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>RELEASED</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Dispatch / Shipment Simulator Modal */}
      {showDispatchModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleDispatchSubmit} className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'ar' ? 'صرف وتسليم شحنة للعميل (فحص الحظر الإجباري)' : 'Dispatch Customer Shipment (Enforces Rule DB-004)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDispatchModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Select Batch From Warehouse</label>
                <select
                  value={selectedStockId}
                  onChange={e => setSelectedStockId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  {stockItems.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.batchNumber} — {item.productGradeName} ({item.totalTonnes} t) [{item.status}]
                    </option>
                  ))}
                </select>
              </div>

              {selectedStock && selectedStock.status === 'QC Hold' && (
                <div className="p-3 rounded bg-rose-950/80 border border-rose-600 text-rose-300 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span>SYSTEM LOCK: This batch is currently on QC Hold!</span>
                  </div>
                  <p className="text-[11px]">
                    Attempting to dispatch this batch will trigger Rule DB-004 enforcement and generate a security audit violation.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Customer Sales Order #</label>
                  <input
                    type="text"
                    value={customerOrderRef}
                    onChange={e => setCustomerOrderRef(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Dispatch Quantity (Tonnes)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={dispatchTonnes}
                    onChange={e => setDispatchTonnes(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDispatchModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-amber-950/40"
              >
                {language === 'ar' ? 'محاولة الصرف وتدقيق الصلاحية' : 'Execute Dispatch & Validate Controls'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manual Movement Modal */}
      {showMovementModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleMovementSubmit} className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'ar' ? 'تسجيل حركة مستودعية موثقة' : 'Documented Warehouse Movement (DB-005)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMovementModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Target Stock Item</label>
                <select
                  value={selectedStockId}
                  onChange={e => setSelectedStockId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  {stockItems.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.batchNumber} — {item.productGradeName} ({item.areaCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Movement Type</label>
                <select
                  value={movType}
                  onChange={e => setMovType(e.target.value as MovementType)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  <option value="Warehouse relocation">Warehouse relocation</option>
                  <option value="Stockpile transfer">Stockpile transfer</option>
                  <option value="Production consumption">Production consumption</option>
                  <option value="Reservation">Reservation</option>
                  <option value="Adjustment">Adjustment</option>
                  <option value="Rejection and disposal">Rejection and disposal</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Source Bay</label>
                  <input
                    type="text"
                    value={sourceLoc}
                    onChange={e => setSourceLoc(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Destination Bay</label>
                  <input
                    type="text"
                    value={destLoc}
                    onChange={e => setDestLoc(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Units (Bags)</label>
                  <input
                    type="number"
                    value={movUnits}
                    onChange={e => setMovUnits(parseInt(e.target.value, 10) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Tonnes</label>
                  <input
                    type="number"
                    step="0.01"
                    value={movTonnes}
                    onChange={e => setMovTonnes(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Justification Reason</label>
                <input
                  type="text"
                  value={movReason}
                  onChange={e => setMovReason(e.target.value)}
                  required
                  placeholder="Reason for stock movement..."
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowMovementModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {language === 'ar' ? 'حفظ الحركة' : 'Commit Movement'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
