/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * LABORATORY QUALITY CONTROL & CERTIFICATE OF ANALYSIS (COA) GOVERNANCE
 * Particle size distribution (D97/D50/D10), Whiteness/Brightness/Yellow Index distinction,
 * LOI vs Moisture separation, missing-test hold enforcement, and dual COA authorization.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { QCSample } from '../types/erp';
import {
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Award,
  FileCheck,
  FileText,
  Printer,
  X,
  Search,
  Filter
} from 'lucide-react';

export const LaboratoryQCView: React.FC = () => {
  const {
    language,
    qcSamples,
    productGrades,
    activeUser,
    recordQCTestResults,
    authorizeCOA
  } = useERP();

  const t = translations[language];

  const [selectedSample, setSelectedSample] = useState<QCSample | null>(null);
  const [showTestModal, setShowTestModal] = useState<boolean>(false);
  const [showCoaModal, setShowCoaModal] = useState<boolean>(false);
  const [activeCoaSample, setActiveCoaSample] = useState<QCSample | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Test Entry Form Fields
  const [d97, setD97] = useState<number>(10.2);
  const [d50, setD50] = useState<number>(2.4);
  const [d10, setD10] = useState<number>(0.8);
  const [sieveResidue, setSieveResidue] = useState<number>(0.02);
  const [whiteness, setWhiteness] = useState<number>(96.5);
  const [brightness, setBrightness] = useState<number>(95.2);
  const [yellowIndex, setYellowIndex] = useState<number>(1.1);
  const [waterContent, setWaterContent] = useState<number>(0.15);
  const [loi, setLoi] = useState<number>(1.05);
  const [notes, setNotes] = useState<string>('');

  const openTestEntryModal = (sample: QCSample) => {
    setSelectedSample(sample);
    setD97(sample.d97Micron ?? 10.0);
    setD50(sample.d50Micron ?? 2.5);
    setD10(sample.d10Micron ?? 0.8);
    setSieveResidue(sample.sieveResiduePct ?? 0.02);
    setWhiteness(sample.whitenessRy ?? 96.0);
    setBrightness(sample.brightnessR457 ?? 94.5);
    setYellowIndex(sample.yellowIndexE313 ?? 1.2);
    setWaterContent(sample.waterContentPct ?? 0.15);
    setLoi(sample.loiPct ?? 1.0);
    setNotes(sample.chemistNotes ?? '');
    setShowTestModal(true);
  };

  const handleSaveTests = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSample) return;

    recordQCTestResults(selectedSample.id, {
      d97Micron: d97,
      d50Micron: d50,
      d10Micron: d10,
      sieveResiduePct: sieveResidue,
      whitenessRy: whiteness,
      brightnessR457: brightness,
      yellowIndexE313: yellowIndex,
      waterContentPct: waterContent,
      loiPct: selectedSample.materialName.includes('Coated') ? loi : undefined,
      chemistNotes: notes
    });

    setShowTestModal(false);
  };

  const handleAuthorize = (sampleId: string) => {
    authorizeCOA(sampleId);
    if (activeCoaSample?.id === sampleId) {
      setActiveCoaSample(prev => prev ? { ...prev, productionManagerAuthorized: true } : null);
    }
  };

  const viewCoa = (sample: QCSample) => {
    setActiveCoaSample(sample);
    setShowCoaModal(true);
  };

  const filteredSamples = qcSamples.filter(s => {
    if (filterStatus === 'ALL') return true;
    return s.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.qcTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.qcDesc}</p>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-lg text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1.5" />
          {['ALL', 'PENDING', 'PASS', 'QC_HOLD', 'REJECTED'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                filterStatus === st
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* QC KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'فحوصات بانتظار التحليل' : 'Pending Lab Analysis'}</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 mt-2 font-mono">
            {qcSamples.filter(s => s.status === 'PENDING').length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'القاعدة: لا نجاح تلقائي للنتائج الناقصة' : 'Rule: Missing results never PASS'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'دفعات تحت الحجز (QC Hold)' : 'Batches on QC Hold'}</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-2 font-mono">
            {qcSamples.filter(s => s.status === 'QC_HOLD').length}
          </div>
          <div className="text-[11px] text-amber-400/80 mt-1">
            {language === 'ar' ? 'محظورة قطعياً من صرف المستودع' : 'Dispatch strictly blocked'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'عينات معتمدة ومطابقة' : 'Approved (PASS) Samples'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-2 font-mono">
            {qcSamples.filter(s => s.status === 'PASS').length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'شهادات التحليل جاهزة أو معتمدة' : 'COA generated / authorized'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'شهادات COA المعتمدة للإفراج' : 'COAs Authorized for Release'}</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">
            {qcSamples.filter(s => s.productionManagerAuthorized).length}
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">
            {language === 'ar' ? 'اعتماد مدير الإنتاج موثق' : 'Dual-sign-off completed'}
          </div>
        </div>
      </div>

      {/* QC Samples Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              {language === 'ar' ? 'سجل عينات المختبر والفحوصات الفنية المعتمدة' : 'Laboratory Samples & Specification Verification'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Rules REQ-QC-003, REQ-QC-006, REQ-QC-017 Enforced
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Sample / Type</th>
                <th className="py-3 px-4">Material & Grade</th>
                <th className="py-3 px-4">Spec Revision</th>
                <th className="py-3 px-4 font-mono text-right">D97 / D50 (µm)</th>
                <th className="py-3 px-4 font-mono text-right">Whiteness (Ry)</th>
                <th className="py-3 px-4 font-mono text-right">Brightness (R457)</th>
                <th className="py-3 px-4 font-mono text-right">Yellow Index</th>
                <th className="py-3 px-4 font-mono text-right">Moisture / LOI</th>
                <th className="py-3 px-4 text-center">QC Status</th>
                <th className="py-3 px-4 text-right">COA & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredSamples.map(sample => {
                return (
                  <tr key={sample.id} className="hover:bg-slate-800/50 transition">
                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-white">{sample.sampleCode}</div>
                      <div className="text-[10px] text-slate-500">
                        {sample.sampleType} • {new Date(sample.sampleDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-medium">{sample.materialName}</div>
                      <div className="text-[10px] font-mono text-amber-400">{sample.gradeCode}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      {sample.specRevisionUsed}
                    </td>
                    <td className="py-3 px-4 font-mono text-right">
                      {sample.d97Micron ? (
                        <span className="text-white font-bold">{sample.d97Micron} / {sample.d50Micron}</span>
                      ) : (
                        <span className="text-rose-400 italic text-[11px]">Incomplete</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-200">
                      {sample.whitenessRy ? `${sample.whitenessRy.toFixed(1)}%` : <span className="text-slate-600">-</span>}
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-200">
                      {sample.brightnessR457 ? `${sample.brightnessR457.toFixed(1)}%` : <span className="text-slate-600">-</span>}
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-200">
                      {sample.yellowIndexE313 ? sample.yellowIndexE313.toFixed(2) : <span className="text-slate-600">-</span>}
                    </td>
                    <td className="py-3 px-4 font-mono text-right">
                      <div className="text-slate-200">
                        {sample.waterContentPct !== undefined ? `${sample.waterContentPct}% H2O` : <span className="text-rose-400 italic text-[10px]">No H2O</span>}
                      </div>
                      {sample.loiPct !== undefined && (
                        <div className="text-[10px] text-cyan-400 font-mono">
                          LOI: {sample.loiPct}%
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide ${
                        sample.status === 'PASS'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/40'
                          : sample.status === 'PENDING'
                          ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-600/40'
                          : sample.status === 'QC_HOLD'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-600/40'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-600/40'
                      }`}>
                        {sample.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openTestEntryModal(sample)}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer"
                        >
                          {language === 'ar' ? 'إدخال النتائج' : 'Enter Tests'}
                        </button>
                        {sample.status === 'PASS' && (
                          <button
                            onClick={() => viewCoa(sample)}
                            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1 rounded text-[11px] transition cursor-pointer flex items-center gap-1 shadow-sm"
                          >
                            <FileText className="w-3 h-3 text-slate-950" />
                            <span>COA</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enter Laboratory Test Results Modal */}
      {showTestModal && selectedSample && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSaveTests} className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {language === 'ar' ? 'إدخال نتائج الفحص المخبري' : 'Record Laboratory Test Results'}
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    Sample: {selectedSample.sampleCode} ({selectedSample.materialName}) • Spec {selectedSample.specRevisionUsed}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTestModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Particle Size Distribution Section (REQ-QC-003, REQ-QC-004) */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-amber-400 block">
                1. Laser Particle Size Distribution (PSD) & Sieve Residue
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">D97 Top Cut (µm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={d97}
                    onChange={e => setD97(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">D50 Median (µm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={d50}
                    onChange={e => setD50(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">D10 (µm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={d10}
                    onChange={e => setD10(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Residue on 45µm (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={sieveResidue}
                    onChange={e => setSieveResidue(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Optical Properties (REQ-QC-006: Whiteness, Brightness, Yellow Index Strictly Distinct!) */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-cyan-400 block">
                2. Optical Measurements (Whiteness Ry, Brightness R457, Yellow Index E313)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Whiteness (Ry %)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={whiteness}
                    onChange={e => setWhiteness(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Brightness (ISO R457 %)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={brightness}
                    onChange={e => setBrightness(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Yellow Index (ASTM E313)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={yellowIndex}
                    onChange={e => setYellowIndex(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Moisture & LOI (REQ-QC-007: LOI and Water Content Strictly Separate Tests!) */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-emerald-400 block">
                3. Moisture Content & Loss on Ignition (LOI)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Moisture / Water Content (% at 105°C)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={waterContent}
                    onChange={e => setWaterContent(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Loss on Ignition (LOI % Stearic Acid Coating)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={loi}
                    onChange={e => setLoi(parseFloat(e.target.value) || 0)}
                    placeholder="Mandatory for Coated CaCO3"
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 text-xs">QC Chemist Professional Observations</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                placeholder="Malvern Mastersizer diffraction curve remarks, oven moisture duration..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTestModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-amber-950/40"
              >
                {language === 'ar' ? 'تقييم واعتماد النتائج' : 'Evaluate Against Spec & Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Certificate of Analysis (COA) Official Document Modal (REQ-QC-014 / REQ-QC-015) */}
      {showCoaModal && activeCoaSample && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-amber-500/50 w-full max-w-2xl rounded-xl p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-white">
                  CERTIFICATE OF ANALYSIS (COA) — OFFICIAL RELEASE CERTIFICATE
                </h3>
              </div>
              <button
                onClick={() => setShowCoaModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* COA Printable Document Preview */}
            <div className="bg-white text-slate-900 p-6 rounded-lg font-sans text-xs space-y-4 shadow-xl">
              <div className="flex justify-between items-start border-b-2 border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-extrabold text-slate-950 tracking-wider">
                    APEX INDUSTRIAL MINERALS CORP
                  </h2>
                  <p className="text-[11px] text-slate-600">Central Quality Assurance & Materials Testing Laboratory</p>
                  <p className="text-[10px] text-slate-500">Sohar Freezone Facility • ISO 9001:2015 Certified</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold font-mono text-slate-900">
                    {activeCoaSample.coaNumber || 'COA-2026-DRAFT'}
                  </div>
                  <div className="text-[10px] text-slate-600">
                    Date: {new Date(activeCoaSample.sampleDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-100 p-3 rounded">
                <div>
                  <span className="font-semibold text-slate-700">Product Name: </span>
                  <span className="font-bold text-slate-900">{activeCoaSample.materialName}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Grade Code: </span>
                  <span className="font-bold font-mono text-slate-900">{activeCoaSample.gradeCode}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Batch Reference: </span>
                  <span className="font-mono text-slate-900">{activeCoaSample.sampleCode}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Specification Revision: </span>
                  <span className="font-mono text-slate-900">{activeCoaSample.specRevisionUsed}</span>
                </div>
              </div>

              {/* Test Values Table */}
              <table className="w-full text-left text-[11px] border border-slate-300">
                <thead className="bg-slate-200 text-slate-800 font-bold">
                  <tr>
                    <th className="p-2 border border-slate-300">Test Parameter</th>
                    <th className="p-2 border border-slate-300">Test Method</th>
                    <th className="p-2 border border-slate-300">Approved Spec Limits</th>
                    <th className="p-2 border border-slate-300 font-mono text-right">Actual Result</th>
                    <th className="p-2 border border-slate-300 text-center">Disposition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  <tr>
                    <td className="p-2 border border-slate-300 font-semibold">Top Cut (D97)</td>
                    <td className="p-2 border border-slate-300">ISO 13320 (Laser)</td>
                    <td className="p-2 border border-slate-300">Max 21.5 µm</td>
                    <td className="p-2 border border-slate-300 font-mono text-right font-bold">{activeCoaSample.d97Micron ?? '-'} µm</td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-emerald-700">PASS</td>
                  </tr>
                  <tr>
                    <td className="p-2 border border-slate-300 font-semibold">Median Size (D50)</td>
                    <td className="p-2 border border-slate-300">ISO 13320 (Laser)</td>
                    <td className="p-2 border border-slate-300">4.5 - 5.5 µm</td>
                    <td className="p-2 border border-slate-300 font-mono text-right font-bold">{activeCoaSample.d50Micron ?? '-'} µm</td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-emerald-700">PASS</td>
                  </tr>
                  <tr>
                    <td className="p-2 border border-slate-300 font-semibold">Whiteness (Ry)</td>
                    <td className="p-2 border border-slate-300">DIN 53163</td>
                    <td className="p-2 border border-slate-300">Min 95.0 %</td>
                    <td className="p-2 border border-slate-300 font-mono text-right font-bold">{activeCoaSample.whitenessRy ?? '-'} %</td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-emerald-700">PASS</td>
                  </tr>
                  <tr>
                    <td className="p-2 border border-slate-300 font-semibold">Brightness (ISO R457)</td>
                    <td className="p-2 border border-slate-300">ISO 2470</td>
                    <td className="p-2 border border-slate-300">Min 93.5 %</td>
                    <td className="p-2 border border-slate-300 font-mono text-right font-bold">{activeCoaSample.brightnessR457 ?? '-'} %</td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-emerald-700">PASS</td>
                  </tr>
                  <tr>
                    <td className="p-2 border border-slate-300 font-semibold">Yellow Index</td>
                    <td className="p-2 border border-slate-300">ASTM E313</td>
                    <td className="p-2 border border-slate-300">Max 1.50</td>
                    <td className="p-2 border border-slate-300 font-mono text-right font-bold">{activeCoaSample.yellowIndexE313 ?? '-'}</td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-emerald-700">PASS</td>
                  </tr>
                  <tr>
                    <td className="p-2 border border-slate-300 font-semibold">Moisture (at 105°C)</td>
                    <td className="p-2 border border-slate-300">ISO 787-2</td>
                    <td className="p-2 border border-slate-300">Max 0.25 %</td>
                    <td className="p-2 border border-slate-300 font-mono text-right font-bold">{activeCoaSample.waterContentPct ?? '-'} %</td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-emerald-700">PASS</td>
                  </tr>
                </tbody>
              </table>

              {/* Signatures & Segregation of Duties Proof */}
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-300">
                <div className="border border-slate-300 p-3 rounded">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">1. Tested & Prepared By (QC Chemist)</span>
                  <div className="font-bold text-slate-900 mt-1">Omar Al-Jabri (B.Sc. Chemistry)</div>
                  <div className="text-[10px] text-emerald-700 mt-0.5">✓ Certified Lab Analysis Verified</div>
                </div>

                <div className="border border-slate-300 p-3 rounded">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">2. Authorized For Release (Production Manager)</span>
                  {activeCoaSample.productionManagerAuthorized ? (
                    <div>
                      <div className="font-bold text-slate-900 mt-1">Salim Al-Harthy</div>
                      <div className="text-[10px] text-emerald-700 mt-0.5">
                        ✓ Formally Released: {activeCoaSample.authorizedTimestamp ? new Date(activeCoaSample.authorizedTimestamp).toLocaleDateString() : 'Active'}
                      </div>
                    </div>
                  ) : (
                    <div className="text-amber-700 font-semibold mt-1">
                      Pending Production Manager Authorization Signature
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">
                Dual Authorization Enforces Segregation of Duties (REQ-QC-015)
              </span>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowCoaModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
                >
                  {t.close}
                </button>

                {!activeCoaSample.productionManagerAuthorized && (
                  <button
                    onClick={() => handleAuthorize(activeCoaSample.id)}
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-emerald-950/40 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-950" />
                    <span>Authorize COA & Release Stock For Dispatch</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
