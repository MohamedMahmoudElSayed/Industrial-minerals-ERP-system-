/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * EQUIPMENT CONDITION MONITORING (TWICE-PER-SHIFT RECORDING)
 * Drive-End (DE) & Non-Drive End (NDE) Bearing Temperatures, Motor Current (A), Voltage (V)
 * Automated Warning (60°C) and Alarm (65°C) threshold triggers.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { ProductionLineId, ShiftId } from '../types/erp';
import {
  Activity,
  Plus,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Thermometer,
  Zap,
  Gauge
} from 'lucide-react';

export const EquipmentMonitoringView: React.FC = () => {
  const {
    language,
    productionLines,
    conditionReadings,
    activeUser,
    recordConditionReading
  } = useERP();

  const t = translations[language];

  const [showLogModal, setShowLogModal] = useState<boolean>(false);
  const [selectedLineId, setSelectedLineId] = useState<ProductionLineId>('LINE_VERTICAL');
  const [selectedShift, setSelectedShift] = useState<ShiftId>('S1');
  const [deBearingTemp, setDeBearingTemp] = useState<number>(58.5);
  const [ndeBearingTemp, setNdeBearingTemp] = useState<number>(54.0);
  const [motorCurrent, setMotorCurrent] = useState<number>(145.0);
  const [voltage, setVoltage] = useState<number>(415.0);
  const [notes, setNotes] = useState<string>('');

  const maxTemp = Math.max(deBearingTemp, ndeBearingTemp);
  const willAlarm = maxTemp >= 65.0;
  const willWarn = maxTemp >= 60.0 && !willAlarm;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    recordConditionReading({
      lineId: selectedLineId,
      shiftId: selectedShift,
      driveEndBearingTempC: deBearingTemp,
      nonDriveEndBearingTempC: ndeBearingTemp,
      motorCurrentAmperes: motorCurrent,
      voltageVolts: voltage,
      notes
    });
    setShowLogModal(false);
  };

  const activeAlarms = conditionReadings.filter(c => c.hasAlarm);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-white">{t.monitoringTitle}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.monitoringDesc}</p>
        </div>

        <button
          onClick={() => setShowLogModal(true)}
          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow-sm shadow-amber-950/40"
        >
          <Plus className="w-4 h-4 text-slate-950" />
          <span>{language === 'ar' ? 'تسجيل فحص حرارة وكهرباء' : 'Record Shift Condition Log'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'حد التحذير لدرجة الحرارة' : 'Warning Threshold'}</span>
            <Thermometer className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-2 font-mono">
            60.0 <span className="text-xs text-slate-400 font-normal">°C</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'إخطار فريق الصيانة الميكانيكية' : 'Alerts mechanical maintenance crew'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'حد الإنذار الحرج (Shutdown Alarm)' : 'Critical Alarm Threshold'}</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400 mt-2 font-mono">
            65.0 <span className="text-xs text-slate-400 font-normal">°C</span>
          </div>
          <div className="text-[11px] text-rose-400/80 mt-1">
            {language === 'ar' ? 'إيقاف فوري للخط لمنع تلف الكراسي' : 'Immediate shutdown to protect mill bearings'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{language === 'ar' ? 'تنبيهات نشطة مسجلة' : 'Active Condition Alarms'}</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-white mt-2 font-mono">
            {activeAlarms.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'ar' ? 'فحوصات تجاوزت 60°م' : 'Readings meeting or exceeding 60°C'}
          </div>
        </div>
      </div>

      {/* Real-time Line Condition Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {productionLines.filter(l => l.lineType !== 'Crushing').map(line => {
          const latestReading = conditionReadings.find(c => c.lineId === line.id);
          const hasAlarm = latestReading?.hasAlarm;
          return (
            <div key={line.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate">{line.name}</span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                  hasAlarm
                    ? 'bg-rose-950 text-rose-300 border border-rose-600/40'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                }`}>
                  {hasAlarm ? 'ALARM / WARN' : 'NORMAL'}
                </span>
              </div>

              {latestReading ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-300 bg-slate-950 p-2 rounded">
                    <span className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                      <span>Drive End (DE):</span>
                    </span>
                    <span className={`font-mono font-bold ${
                      latestReading.driveEndBearingTempC >= 65 ? 'text-rose-400' :
                      latestReading.driveEndBearingTempC >= 60 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {latestReading.driveEndBearingTempC.toFixed(1)} °C
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-300 bg-slate-950 p-2 rounded">
                    <span className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                      <span>Non-Drive End (NDE):</span>
                    </span>
                    <span className={`font-mono font-bold ${
                      latestReading.nonDriveEndBearingTempC >= 65 ? 'text-rose-400' :
                      latestReading.nonDriveEndBearingTempC >= 60 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {latestReading.nonDriveEndBearingTempC.toFixed(1)} °C
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="bg-slate-950 p-1.5 rounded text-center">
                      <span className="text-slate-500 block text-[10px]">Motor Current</span>
                      <span className="font-mono font-bold text-slate-200">{latestReading.motorCurrentAmperes.toFixed(1)} A</span>
                    </div>
                    <div className="bg-slate-950 p-1.5 rounded text-center">
                      <span className="text-slate-500 block text-[10px]">Voltage</span>
                      <span className="font-mono font-bold text-slate-200">{latestReading.voltageVolts.toFixed(0)} V</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 text-right">
                    Logged: {new Date(latestReading.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 italic py-4 text-center">
                  No readings logged for current shift
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Historical Condition Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">
              {language === 'ar' ? 'سجل قراءات الحالة والمراقبة الفنية' : 'Condition Readings Audit Log (REQ-MON-001)'}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {conditionReadings.length} {language === 'ar' ? 'قراءة' : 'records'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Line & Equipment</th>
                <th className="py-3 px-4">Timestamp & Shift</th>
                <th className="py-3 px-4 font-mono text-right">DE Temp (°C)</th>
                <th className="py-3 px-4 font-mono text-right">NDE Temp (°C)</th>
                <th className="py-3 px-4 font-mono text-right">Current (A)</th>
                <th className="py-3 px-4 font-mono text-right">Voltage (V)</th>
                <th className="py-3 px-4">Notes & Observations</th>
                <th className="py-3 px-4 text-center">Alert State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {conditionReadings.map(c => {
                const line = productionLines.find(l => l.id === c.lineId);
                return (
                  <tr key={c.id} className="hover:bg-slate-800/50 transition">
                    <td className="py-3 px-4 font-medium text-white">
                      {line?.name || c.lineId}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-slate-300">{new Date(c.timestamp).toLocaleString()}</div>
                      <div className="text-[10px] text-amber-400">Shift {c.shiftId}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold text-slate-200">
                      {c.driveEndBearingTempC.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-bold text-slate-200">
                      {c.nonDriveEndBearingTempC.toFixed(1)}
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-300">
                      {c.motorCurrentAmperes.toFixed(1)} A
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-slate-300">
                      {c.voltageVolts.toFixed(0)} V
                    </td>
                    <td className="py-3 px-4 text-[11px] text-slate-400">
                      {c.notes || '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide ${
                        c.hasAlarm
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-600/40'
                          : 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/40'
                      }`}>
                        {c.hasAlarm ? 'ALARM / WARN' : 'OK'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shift Condition Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  {language === 'ar' ? 'تسجيل فحص حالة المعدات والحرارة' : 'Log Equipment Bearing & Electrical Status (REQ-MON-002)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Equipment / Line</label>
                <select
                  value={selectedLineId}
                  onChange={e => setSelectedLineId(e.target.value as ProductionLineId)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                >
                  {productionLines.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.code})</option>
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Drive End (DE) Bearing Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={deBearingTemp}
                    onChange={e => setDeBearingTemp(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Non-Drive End (NDE) Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={ndeBearingTemp}
                    onChange={e => setNdeBearingTemp(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono font-bold"
                  />
                </div>
              </div>

              {/* Dynamic Warning/Alarm Preview */}
              {(willAlarm || willWarn) && (
                <div className={`p-2.5 rounded border text-xs flex items-center gap-2 ${
                  willAlarm ? 'bg-rose-950/80 border-rose-600 text-rose-300 font-bold' : 'bg-amber-950/80 border-amber-600 text-amber-300 font-semibold'
                }`}>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {willAlarm
                      ? 'CRITICAL ALARM: Bearing temperature exceeds 65.0°C limit! System will broadcast emergency alert.'
                      : 'WARNING: Bearing temperature exceeds 60.0°C warning limit.'}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Motor Current (Amperes)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={motorCurrent}
                    onChange={e => setMotorCurrent(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Electrical Voltage (Volts)</label>
                  <input
                    type="number"
                    step="1"
                    value={voltage}
                    onChange={e => setVoltage(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Operator Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Vibration, abnormal noise, cooling water check..."
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-amber-950/40"
              >
                {language === 'ar' ? 'حفظ فحص الحالة' : 'Save Condition Reading'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
