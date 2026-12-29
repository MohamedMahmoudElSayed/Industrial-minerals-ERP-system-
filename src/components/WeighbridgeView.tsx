/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * WEIGHBRIDGE & RAW MATERIAL RECEIVING MANAGEMENT
 * Certified Gross-Tare-Net verification, duplicate detection, CSV ingestion,
 * and mineral stockpile reconciliation.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { MineralFamily } from '../types/erp';
import {
  Scale,
  Plus,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  HelpCircle,
  Truck,
  ArrowRightLeft
} from 'lucide-react';

export const WeighbridgeView: React.FC = () => {
  const {
    language,
    weighbridgeTickets,
    stockpiles,
    addWeighbridgeTicket,
    importWeighbridgeCsv
  } = useERP();

  const t = translations[language];

  // Form State
  const [showForm, setShowForm] = useState<boolean>(false);
  const [showCsvModal, setShowCsvModal] = useState<boolean>(false);
  const [csvText, setCsvText] = useState<string>('');
  const [csvResults, setCsvResults] = useState<{ imported: number; duplicates: number; errors: string[] } | null>(null);

  const [ticketNumber, setTicketNumber] = useState<string>('WB-2026-' + Math.floor(10500 + Math.random() * 900));
  const [vehicleReg, setVehicleReg] = useState<string>('OM-5521-X');
  const [driverName, setDriverName] = useState<string>('Salim Al-Bahrani');
  const [supplierName, setSupplierName] = useState<string>('Al-Hajar White Mining Co.');
  const [poRef, setPoRef] = useState<string>('PO-2026-085');
  const [delNote, setDelNote] = useState<string>('DN-88124');
  const [materialType, setMaterialType] = useState<MineralFamily>('Ground Calcium Carbonate (GCC)');
  const [targetStockpileId, setTargetStockpileId] = useState<string>(stockpiles[0]?.id || '');
  const [supplierWeight, setSupplierWeight] = useState<number>(50.0);
  const [grossWeight, setGrossWeight] = useState<number>(64.5);
  const [tareWeight, setTareWeight] = useState<number>(14.2);

  const calculatedNet = parseFloat((grossWeight - tareWeight).toFixed(2));
  const discrepancy = parseFloat((calculatedNet - supplierWeight).toFixed(2));

  const handleRegisterTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (grossWeight <= tareWeight) {
      alert('Validation Error: Gross weight must be strictly greater than Tare weight.');
      return;
    }

    const res = addWeighbridgeTicket({
      ticketNumber,
      timestamp: new Date().toISOString(),
      vehicleRegistration: vehicleReg,
      driverName,
      supplierId: 'SUP_LOCAL',
      supplierName,
      materialType,
      poReference: poRef,
      supplierDeliveryNote: delNote,
      supplierWeightTonnes: supplierWeight,
      grossWeightTonnes: grossWeight,
      tareWeightTonnes: tareWeight,
      targetStockpileId: targetStockpileId || stockpiles[0].id,
      operatorId: 'CURRENT_OPERATOR',
      reconciliationNotes: `Net weight verified at ${calculatedNet} t. Discrepancy ${discrepancy} t against supplier delivery note.`
    });

    if (res.success) {
      setShowForm(false);
      // Reset ticket number for next
      setTicketNumber('WB-2026-' + Math.floor(10500 + Math.random() * 900));
    }
  };

  const handleLoadSampleCsv = () => {
    // Demo CSV with 1 valid ticket and 1 intentional duplicate of WB-2026-10491 to test duplicate prevention!
    const sample = `Ticket,Vehicle,Supplier,Material,Gross,Tare,SupplierWeight
WB-2026-10491,OM-9021-AA,Al-Hajar White Mining Co.,Ground Calcium Carbonate (GCC),62.40,14.10,48.50
WB-2026-10801,OM-7782-BC,Oman Gypsum Resources LLC,Gypsum,65.10,14.50,50.60
WB-2026-10802,OM-3319-DA,Sohar Calcite Mining Co.,Ground Calcium Carbonate (GCC),63.80,14.20,49.50`;
    setCsvText(sample);
  };

  const handleProcessCsv = () => {
    const res = importWeighbridgeCsv(csvText);
    setCsvResults({
      imported: res.importedCount,
      duplicates: res.duplicateCount,
      errors: res.errors
    });
  };

  const totalReceivedTonnes = weighbridgeTickets.reduce((acc, t) => acc + t.netWeightTonnes, 0);

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.weighbridgeTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.weighbridgeDesc}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCsvModal(true)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>{t.importCsv}</span>
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm shadow-amber-950/40"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>{language === 'ar' ? 'تسجيل تذكرة وزن جديدة' : 'Record Weighbridge Ticket'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'إجمالي الوزن الصافي المستلم' : 'Total Net Received'}</span>
            <Scale className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">
            {totalReceivedTonnes.toFixed(2)} <span className="text-xs text-slate-400 font-normal">t</span>
          </div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>{weighbridgeTickets.length} {language === 'ar' ? 'تذكرة موثقة' : 'certified tickets'}</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'بانتظار فحص المختبر' : 'Awaiting Incoming QC'}</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 mt-2 font-mono">
            {weighbridgeTickets.filter(t => t.status === 'PENDING_QC').length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'لا يتم الإفراج إلا بعد نتيجة المختبر' : 'Requires QC sign-off before release'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'أكوام المواد الخام النشطة' : 'Active Stockpiles'}</span>
            <Layers className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-2 font-mono">
            {stockpiles.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'كالسيت • جبس • تالك' : 'Calcite • Gypsum • Talc'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'تذاكر تحت الحجز (QC Hold)' : 'Tickets on QC Hold'}</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400 mt-2 font-mono">
            {weighbridgeTickets.filter(t => t.status === 'QC_HOLD').length}
          </div>
          <div className="text-[11px] text-rose-400/80 mt-1">
            {language === 'ar' ? 'فروقات وزن أو رطوبة زائدة' : 'Weight or moisture discrepancies'}
          </div>
        </div>
      </div>

      {/* Stockpile Capacity Summary (REQ-RM-009 & REQ-RM-010) */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              {language === 'ar' ? 'أرصدة الأكوام المعتمدة والتسوية الميدانية' : 'Raw Stockpile Inventory & Survey Reconciliation'}
            </h3>
          </div>
          <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
            Rule REQ-RM-010 Enforced
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stockpiles.map(stk => (
            <div key={stk.id} className="bg-slate-950 border border-slate-800/80 p-3.5 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-white">{stk.name}</span>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded">
                  {stk.code}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="text-xs text-slate-400">
                  {language === 'ar' ? 'وزن الميزان المعتمد:' : 'Certified Weighbridge Tonnes:'}
                </span>
                <span className="text-sm font-bold text-white font-mono">
                  {stk.currentWeighbridgeTonnes.toLocaleString()} t
                </span>
              </div>
              <div className="flex justify-between items-baseline text-xs text-slate-400 border-t border-slate-800/60 pt-1.5">
                <span>{language === 'ar' ? 'عدد غرافات الشول (Loader):' : 'Loader Bucket Count:'}</span>
                <span className="font-mono text-slate-300">{stk.loaderBucketCount} buckets</span>
              </div>
              <div className="flex justify-between items-baseline text-[11px] text-slate-500">
                <span>{language === 'ar' ? 'التحويل التقديري (2.4 t/bucket):' : 'Estimated Bucket Tonnes:'}</span>
                <span className="font-mono text-slate-400">{stk.estimatedBucketTonnes.toLocaleString()} t</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Weighbridge Entry Form Drawer */}
      {showForm && (
        <form onSubmit={handleRegisterTicket} className="bg-slate-900 border border-amber-500/40 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <Truck className="w-4 h-4" />
              <span>{language === 'ar' ? 'تسجيل تذكرة وزن شاحنة واردة' : 'Incoming Raw Material Weighbridge Certificate'}</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              ✕ {t.cancel}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Ticket Number (Unique ID)</label>
              <input
                type="text"
                value={ticketNumber}
                onChange={e => setTicketNumber(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Truck Registration Plate</label>
              <input
                type="text"
                value={vehicleReg}
                onChange={e => setVehicleReg(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Driver Name</label>
              <input
                type="text"
                value={driverName}
                onChange={e => setDriverName(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Supplier Name</label>
              <input
                type="text"
                value={supplierName}
                onChange={e => setSupplierName(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">PO Reference</label>
              <input
                type="text"
                value={poRef}
                onChange={e => setPoRef(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Supplier Delivery Note</label>
              <input
                type="text"
                value={delNote}
                onChange={e => setDelNote(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Mineral Material Type</label>
              <select
                value={materialType}
                onChange={e => setMaterialType(e.target.value as MineralFamily)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
              >
                <option value="Ground Calcium Carbonate (GCC)">Ground Calcium Carbonate (GCC)</option>
                <option value="Gypsum">Gypsum</option>
                <option value="Talc">Talc</option>
                <option value="Silica sand">Silica sand</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Target Mineral Stockpile</label>
              <select
                value={targetStockpileId}
                onChange={e => setTargetStockpileId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
              >
                {stockpiles.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Weights Section */}
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Supplier Weight (Tonnes)</label>
              <input
                type="number"
                step="0.01"
                value={supplierWeight}
                onChange={e => setSupplierWeight(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Weighbridge Gross Weight (t)</label>
              <input
                type="number"
                step="0.01"
                value={grossWeight}
                onChange={e => setGrossWeight(parseFloat(e.target.value) || 0)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Weighbridge Tare Weight (t)</label>
              <input
                type="number"
                step="0.01"
                value={tareWeight}
                onChange={e => setTareWeight(parseFloat(e.target.value) || 0)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
              />
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded border border-slate-700 flex flex-col justify-center">
              <span className="text-[11px] text-slate-400">Computed Net Weight:</span>
              <span className="text-base font-bold font-mono text-amber-400">
                {calculatedNet.toFixed(2)} Tonnes
              </span>
              <span className={`text-[10px] font-mono ${Math.abs(discrepancy) > 0.5 ? 'text-rose-400' : 'text-emerald-400'}`}>
                Discrepancy: {discrepancy >= 0 ? `+${discrepancy}` : discrepancy} t
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-amber-950/40"
            >
              {language === 'ar' ? 'حفظ وتوليد عينة المختبر' : 'Certify Weight & Generate QC Sample'}
            </button>
          </div>
        </form>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'ar' ? 'استيراد دفعات تذاكر الميزان من CSV' : 'Weighbridge CSV Bulk Importer (INT-01 / Rule INT-BR-02)'}
                </h3>
              </div>
              <button
                onClick={() => { setShowCsvModal(false); setCsvResults(null); }}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Paste or inspect weighbridge export data. The system automatically enforces duplicate ticket rejection (INT-BR-02).
            </p>

            <div className="flex justify-between items-center">
              <span className="text-[11px] text-slate-400">Format: Ticket,Vehicle,Supplier,Material,Gross,Tare,SupplierWeight</span>
              <button
                type="button"
                onClick={handleLoadSampleCsv}
                className="text-xs text-amber-400 hover:underline cursor-pointer"
              >
                Load Sample (Includes 1 Existing Duplicate)
              </button>
            </div>

            <textarea
              value={csvText}
              onChange={e => setCsvText(e.target.value)}
              rows={6}
              placeholder="Paste CSV text here..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-mono"
            />

            {csvResults && (
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                <div className="text-emerald-400 font-semibold">
                  ✓ Successfully Imported: {csvResults.imported} ticket(s)
                </div>
                {csvResults.duplicates > 0 && (
                  <div className="text-amber-400 font-semibold">
                    ⚠ Duplicate Tickets Blocked: {csvResults.duplicates} (Rule INT-BR-02 passed)
                  </div>
                )}
                {csvResults.errors.length > 0 && (
                  <div className="text-rose-400 font-semibold">
                    ✕ Format Errors: {csvResults.errors.join('; ')}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => { setShowCsvModal(false); setCsvResults(null); }}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.close}
              </button>
              <button
                onClick={handleProcessCsv}
                disabled={!csvText.trim()}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {language === 'ar' ? 'معالجة وتدقيق الملف' : 'Process & Audit CSV'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Weighbridge Tickets Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              {language === 'ar' ? 'سجل تذاكر الميزان والمطابقة المستندية' : 'Certified Weighbridge Tickets Ledger'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {weighbridgeTickets.length} {language === 'ar' ? 'تذكرة' : 'records'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Ticket / Date</th>
                <th className="py-3 px-4">Truck / Driver</th>
                <th className="py-3 px-4">Supplier / PO</th>
                <th className="py-3 px-4">Material</th>
                <th className="py-3 px-4 font-mono text-right">Gross (t)</th>
                <th className="py-3 px-4 font-mono text-right">Tare (t)</th>
                <th className="py-3 px-4 font-mono text-right">Net (t)</th>
                <th className="py-3 px-4 font-mono text-right">Discrepancy</th>
                <th className="py-3 px-4 text-center">QC Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {weighbridgeTickets.map(tk => {
                const isDiscrepant = Math.abs(tk.weightDiscrepancyTonnes) > 0.5;
                return (
                  <tr key={tk.id} className="hover:bg-slate-800/50 transition">
                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-white">{tk.ticketNumber}</div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(tk.timestamp).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-medium">{tk.vehicleRegistration}</div>
                      <div className="text-[11px] text-slate-400">{tk.driverName}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200">{tk.supplierName}</div>
                      <div className="text-[10px] font-mono text-slate-500">{tk.poReference} • {tk.supplierDeliveryNote}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                        {tk.materialType}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-400">
                      {tk.grossWeightTonnes.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-400">
                      {tk.tareWeightTonnes.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold text-white">
                      {tk.netWeightTonnes.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${isDiscrepant ? 'bg-rose-950/80 text-rose-300 font-bold' : 'text-slate-400'}`}>
                        {tk.weightDiscrepancyTonnes >= 0 ? `+${tk.weightDiscrepancyTonnes.toFixed(2)}` : tk.weightDiscrepancyTonnes.toFixed(2)} t
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide ${
                        tk.status === 'ACCEPTED'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/40'
                          : tk.status === 'PENDING_QC'
                          ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-600/40'
                          : tk.status === 'QC_HOLD'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-600/40'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-600/40'
                      }`}>
                        {tk.status}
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
  );
};
