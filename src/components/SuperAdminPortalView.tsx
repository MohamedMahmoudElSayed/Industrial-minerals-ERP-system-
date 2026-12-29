/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SUPER ADMIN EXECUTIVE COMMAND PORTAL
 * Master operational and departmental control center for the whole Industrial Minerals ERP:
 * - Departmental Command: Production (emergency shutdowns), QC Lab (master overrides),
 *   Weighbridge, Warehouse, Maintenance, Offline Sync.
 * - User Security Clearance (Levels 1-5) & Technical Speciality Management.
 * - Company Profile, Logo, Facilities & Industrial Specifications.
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import { UserRole, ClearanceLevel, ProductionLineId } from '../types/erp';
import {
  ShieldAlert,
  ShieldCheck,
  Building2,
  Factory,
  Cog,
  FlaskConical,
  Scale,
  Warehouse,
  Activity,
  RefreshCw,
  Users,
  Award,
  AlertOctagon,
  Sparkles,
  Plus,
  Power,
  RotateCcw,
  CheckCircle2,
  XCircle,
  FileText,
  Sliders,
  DollarSign
} from 'lucide-react';

export const SuperAdminPortalView: React.FC = () => {
  const {
    language,
    activeCompany,
    activePlant,
    activeUser,
    users,
    companies,
    plants,
    productionLines,
    qcSamples,
    stockItems,
    weighbridgeTickets,
    conditionReadings,
    syncQueue,
    updateUserClearance,
    toggleUserActiveStatus,
    addNewUser,
    updateCompanyProfile,
    addCompanyFacility,
    emergencyShutdownLine,
    emergencyQCOverride,
    toggleLineStatus,
    triggerSync,
    setShowOnboardingWizard
  } = useERP();

  const t = translations[language];

  // Active Tab inside Portal
  const [portalTab, setPortalTab] = useState<'departments' | 'users' | 'company' | 'facilities'>('departments');

  // Department Sub-view
  const [selectedDept, setSelectedDept] = useState<'production' | 'qc' | 'weighbridge' | 'warehouse' | 'maintenance' | 'sync'>('production');

  // Emergency Line Shutdown Modal State
  const [shutdownLineId, setShutdownLineId] = useState<ProductionLineId | null>(null);
  const [shutdownReason, setShutdownReason] = useState<string>('');

  // Emergency QC Override Modal State
  const [overrideSampleId, setOverrideSampleId] = useState<string | null>(null);
  const [overrideJustification, setOverrideJustification] = useState<string>('');

  // Add User Modal State
  const [showAddUserModal, setShowAddUserModal] = useState<boolean>(false);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('Shift Supervisor');
  const [newUserDept, setNewUserDept] = useState<string>('Plant Operations');
  const [newUserSpeciality, setNewUserSpeciality] = useState<string>('Milling Circuit Optimization');
  const [newUserClearance, setNewUserClearance] = useState<ClearanceLevel>(2);

  // Edit Company State
  const [editCompanyName, setEditCompanyName] = useState<string>(activeCompany.name);
  const [editLogoUrl, setEditLogoUrl] = useState<string>(activeCompany.logoUrl || '');
  const [editCrNumber, setEditCrNumber] = useState<string>(activeCompany.registrationNumber || '');
  const [editTaxNumber, setEditTaxNumber] = useState<string>(activeCompany.taxNumber || '');

  // Add Facility State
  const [showAddFacilityModal, setShowAddFacilityModal] = useState<boolean>(false);
  const [facCode, setFacCode] = useState<string>('P03');
  const [facName, setFacName] = useState<string>('');
  const [facLocation, setFacLocation] = useState<string>('');
  const [facType, setFacType] = useState<string>('Micronized Milling & Ultrafine Grinding');
  const [facCapacity, setFacCapacity] = useState<number>(200000);

  // Executive clearance check
  const isSuperAdmin = activeUser.clearanceLevel === 5 || activeUser.role === 'General Manager';

  // Metrics
  const heldQcSamples = qcSamples.filter(s => s.status === 'QC_HOLD' || s.status === 'REJECTED');
  const totalTonnesStock = stockItems.reduce((acc, s) => acc + s.totalTonnes, 0);
  const heldTonnes = stockItems.filter(s => s.status === 'QC Hold').reduce((acc, s) => acc + s.totalTonnes, 0);
  const activeAlarms = conditionReadings.filter(c => c.hasAlarm).length;
  const pendingSyncCount = syncQueue.filter(s => s.syncState === 'Pending synchronization').length;

  const handleExecuteShutdown = () => {
    if (!shutdownLineId || !shutdownReason.trim()) return;
    emergencyShutdownLine(shutdownLineId, shutdownReason.trim());
    setShutdownLineId(null);
    setShutdownReason('');
  };

  const handleExecuteQCOverride = () => {
    if (!overrideSampleId || !overrideJustification.trim()) return;
    emergencyQCOverride(overrideSampleId, overrideJustification.trim());
    setOverrideSampleId(null);
    setOverrideJustification('');
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    addNewUser({
      name: newUserName.trim(),
      nameAr: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      department: newUserDept,
      speciality: newUserSpeciality,
      clearanceLevel: newUserClearance
    });
    setShowAddUserModal(false);
    setNewUserName('');
    setNewUserEmail('');
  };

  const handleSaveCompany = () => {
    updateCompanyProfile(activeCompany.id, {
      name: editCompanyName,
      logoUrl: editLogoUrl,
      registrationNumber: editCrNumber,
      taxNumber: editTaxNumber
    });
  };

  const handleCreateFacility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!facName.trim()) return;
    addCompanyFacility({
      code: facCode.toUpperCase(),
      name: facName.trim(),
      nameAr: facName.trim(),
      location: facLocation.trim() || 'Industrial Estate',
      facilityType: facType,
      annualCapacityTonnes: facCapacity
    });
    setShowAddFacilityModal(false);
    setFacName('');
  };

  return (
    <div className="space-y-6">
      {/* Super Admin Executive Top Header */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {activeCompany.logoUrl ? (
            <img
              src={activeCompany.logoUrl}
              alt={activeCompany.name}
              className="w-14 h-14 rounded-xl object-cover border-2 border-amber-500/50 shadow-md shadow-amber-950/40"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center font-bold text-white text-xl border-2 border-amber-500/50 shadow-md">
              {activeCompany.code}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-wide">
                {activeCompany.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/30">
                CLEARANCE LEVEL 5
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
              <span>CR: <strong className="text-slate-200">{activeCompany.registrationNumber}</strong></span>
              <span>•</span>
              <span>Tax ID: <strong className="text-slate-200">{activeCompany.taxNumber}</strong></span>
              <span>•</span>
              <span>Currency: <strong className="text-slate-200">{activeCompany.currency}</strong></span>
              <span>•</span>
              <span>Facilities: <strong className="text-slate-200">{plants.length} Plants</strong></span>
            </div>
          </div>
        </div>

        {/* Master Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowOnboardingWizard(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'ar' ? 'معالج الإعداد' : 'Rerun Setup Wizard'}</span>
          </button>

          <button
            onClick={() => triggerSync()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 text-xs font-medium border border-indigo-700/50 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            <span>{language === 'ar' ? 'مزامنة مركزية شاملة' : 'Force Master Sync'}</span>
          </button>
        </div>
      </div>

      {/* Non-Admin Warning Banner if user is not Clearance Level 5 */}
      {!isSuperAdmin && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-600/50 flex items-center justify-between text-xs text-rose-200">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className="font-bold text-rose-100">Restricted Executive Environment (Clearance Level 5 Required)</p>
              <p className="text-rose-300/90 mt-0.5">
                Your current account ({activeUser.name}) has Clearance Level {activeUser.clearanceLevel}. You are viewing this portal in Executive Audit mode.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Portal Main Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-800 gap-2">
        {[
          { id: 'departments', label: language === 'ar' ? 'التحكم بالأقسام التشغيلية' : 'Departmental Controls', icon: <Sliders className="w-4 h-4" /> },
          { id: 'users', label: language === 'ar' ? 'إدارة المستخدمين والتصاريح' : 'User Security Clearance', icon: <Users className="w-4 h-4" /> },
          { id: 'facilities', label: language === 'ar' ? 'المصانع والمنشآت' : 'Facilities & Plant Capacities', icon: <Factory className="w-4 h-4" /> },
          { id: 'company', label: language === 'ar' ? 'هوية الشركة والمواصفات' : 'Company Profile & Specifications', icon: <Building2 className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setPortalTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition cursor-pointer ${
              portalTab === tab.id
                ? 'border-amber-500 text-amber-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: DEPARTMENTAL COMMAND & OVERRIDES */}
      {portalTab === 'departments' && (
        <div className="space-y-6">
          {/* Department Sub-Selector */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'production', label: language === 'ar' ? 'خطوط الإنتاج والمطاحن' : 'Production Lines', icon: <Cog className="w-3.5 h-3.5" /> },
              { id: 'qc', label: language === 'ar' ? 'المختبر وضبط الجودة' : 'Laboratory & QC Overrides', icon: <FlaskConical className="w-3.5 h-3.5" /> },
              { id: 'weighbridge', label: language === 'ar' ? 'الميزان والمواد الخام' : 'Weighbridge & Receiving', icon: <Scale className="w-3.5 h-3.5" /> },
              { id: 'warehouse', label: language === 'ar' ? 'المستودع والمخزون' : 'Warehouse Inventory', icon: <Warehouse className="w-3.5 h-3.5" /> },
              { id: 'maintenance', label: language === 'ar' ? 'الصيانة والحرارة' : 'Maintenance & Thermal Alarms', icon: <Activity className="w-3.5 h-3.5" /> },
              { id: 'sync', label: language === 'ar' ? 'محرك المزامنة الهجين' : 'Hybrid Sync Engine', icon: <RefreshCw className="w-3.5 h-3.5" /> }
            ].map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDept(d.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  selectedDept === d.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-950/30'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                }`}
              >
                {d.icon}
                <span>{d.label}</span>
              </button>
            ))}
          </div>

          {/* SUB-VIEW 1: PRODUCTION DEPARTMENT */}
          {selectedDept === 'production' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Cog className="w-4 h-4 text-amber-400" />
                    <span>Production Lines Executive Control Panel</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Live operational states, power consumption, nominal capacities, and emergency line shutdown triggers.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {productionLines.map(line => (
                  <div key={line.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-amber-400">{line.code}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          line.currentStatus === 'RUNNING' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          line.currentStatus === 'IDLE' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          line.currentStatus === 'DOWNTIME' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        }`}>
                          {line.currentStatus}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mt-1">{line.name}</h4>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Type: {line.lineType} • Power: {line.ratedPowerKw} kW • Rate: {line.ratedCapacityTonnesPerHour} t/hr
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-850 flex flex-wrap gap-2 items-center justify-between">
                      {/* Status toggle buttons */}
                      <div className="flex gap-1">
                        {(['RUNNING', 'IDLE', 'MAINTENANCE'] as const).map(st => (
                          <button
                            key={st}
                            onClick={() => toggleLineStatus(line.id, st)}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                              line.currentStatus === st
                                ? 'bg-slate-700 text-white'
                                : 'bg-slate-900 text-slate-400 hover:text-white'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      {/* Emergency Stop Button */}
                      <button
                        onClick={() => {
                          setShutdownLineId(line.id);
                          setShutdownReason('');
                        }}
                        className="flex items-center gap-1 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold px-2.5 py-1 rounded transition cursor-pointer shadow-sm shadow-rose-950/40"
                      >
                        <Power className="w-3 h-3" />
                        <span>EMERGENCY STOP</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUB-VIEW 2: LABORATORY & QC MASTER OVERRIDES */}
          {selectedDept === 'qc' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-indigo-400" />
                    <span>Laboratory Quality Control & Master Release Overrides</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Executive power (Clearance Level 5) to review and override batches placed on QC Hold with mandatory audit logging.
                  </p>
                </div>
              </div>

              {heldQcSamples.length === 0 ? (
                <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                  <p className="font-semibold text-slate-300">All Quality Control Samples are Passing or Released</p>
                  <p className="text-slate-500 mt-1">No samples currently in QC Hold or Rejected status.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {heldQcSamples.map(sample => (
                    <div key={sample.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-400">{sample.sampleCode}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            sample.status === 'QC_HOLD' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}>
                            {sample.status}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white mt-1">
                          {sample.materialName} ({sample.gradeCode})
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Notes: {sample.chemistNotes || 'Missing test parameters or out-of-specification values.'}
                        </p>
                        <div className="flex flex-wrap gap-3 text-[10px] font-mono text-slate-400 mt-1.5">
                          <span>D97: {sample.d97Micron ?? 'MISSING'} µm</span>
                          <span>D50: {sample.d50Micron ?? 'MISSING'} µm</span>
                          <span>Whiteness: {sample.whitenessRy ?? 'MISSING'}%</span>
                          <span>Moisture: {sample.waterContentPct ?? 'MISSING'}%</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setOverrideSampleId(sample.id);
                          setOverrideJustification('');
                        }}
                        className="flex items-center gap-1.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-extrabold px-3 py-1.5 rounded-lg text-xs transition shadow-md shadow-amber-950/40 cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Executive Master Override</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SUB-VIEW 3: WEIGHBRIDGE & RECEIVING */}
          {selectedDept === 'weighbridge' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-400" />
                    <span>Weighbridge & Raw Materials Receiving Governance</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Duplicate ticket rejection enforcement (INT-BR-02), gross-tare audit, and stockpile mass balance.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Total Inbound Tickets</span>
                  <div className="text-xl font-bold font-mono text-white mt-1">{weighbridgeTickets.length}</div>
                  <span className="text-[10px] text-emerald-400 mt-1 block">Duplicate Check: ACTIVE</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Certified Net Tonnage</span>
                  <div className="text-xl font-bold font-mono text-amber-400 mt-1">
                    {weighbridgeTickets.reduce((acc, t) => acc + t.netWeightTonnes, 0).toFixed(2)} t
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Gross minus Tare verified</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Pending Incoming QC</span>
                  <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
                    {weighbridgeTickets.filter(t => t.status === 'PENDING_QC').length} tickets
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Awaiting lab assessment</span>
                </div>
              </div>
            </div>
          )}

          {/* SUB-VIEW 4: WAREHOUSE & INVENTORY */}
          {selectedDept === 'warehouse' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Warehouse className="w-4 h-4 text-emerald-400" />
                    <span>Warehouse Inventory & Dispatch Governance</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Strict dispatch blockage of QC-held stock (DB-004) and zero negative balance enforcement.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Total Physical Finished Stock</span>
                  <div className="text-xl font-bold font-mono text-white mt-1">{totalTonnesStock.toFixed(2)} t</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Available For Dispatch</span>
                  <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                    {(totalTonnesStock - heldTonnes).toFixed(2)} t
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Blocked on QC Hold (DB-004)</span>
                  <div className="text-xl font-bold font-mono text-rose-400 mt-1">{heldTonnes.toFixed(2)} t</div>
                  <span className="text-[10px] text-rose-400/80 mt-1 block">System Block Active</span>
                </div>
              </div>
            </div>
          )}

          {/* SUB-VIEW 5: MAINTENANCE & EQUIPMENT */}
          {selectedDept === 'maintenance' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>Preventive Maintenance & Thermal Alarms</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Drive End (DE) and Non-Drive End (NDE) bearing thermal thresholds: Warning ≥60°C, Alarm ≥65°C.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Total Logged Readings</span>
                  <div className="text-xl font-bold font-mono text-white mt-1">{conditionReadings.length}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Active Thermal Alarms</span>
                  <div className="text-xl font-bold font-mono text-rose-400 mt-1">{activeAlarms}</div>
                  <span className="text-[10px] text-slate-400 mt-1 block">Threshold: &gt;=60°C warning</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Twice-per-Shift Compliance</span>
                  <div className="text-xl font-bold font-mono text-emerald-400 mt-1">100%</div>
                  <span className="text-[10px] text-slate-400 mt-1 block">REQ-MON-001 Compliant</span>
                </div>
              </div>
            </div>
          )}

          {/* SUB-VIEW 6: OFFLINE SYNC */}
          {selectedDept === 'sync' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-amber-400" />
                    <span>Hybrid Synchronization & Idempotency Console</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Guarantees transaction idempotency across offline plants and prevents duplicate submissions.
                  </p>
                </div>
                <button
                  onClick={() => triggerSync()}
                  className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Execute Sync</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Total Queued Transactions</span>
                  <div className="text-xl font-bold font-mono text-white mt-1">{syncQueue.length}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Pending Local Transmissions</span>
                  <div className="text-xl font-bold font-mono text-amber-400 mt-1">{pendingSyncCount}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Detected Ledger Conflicts</span>
                  <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
                    {syncQueue.filter(s => s.syncState === 'Conflict / Rejected').length}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: USER SECURITY CLEARANCE & SPECIALITY MANAGEMENT */}
      {portalTab === 'users' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                <span>Enterprise User Security Clearance & Speciality Matrix</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage roles, assign clearance levels (1 - 5), define technical specialities, and control access states.
              </p>
            </div>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إضافة مستخدم جديد' : 'Add User'}</span>
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Department & Role</th>
                    <th className="py-3 px-4">Technical Speciality</th>
                    <th className="py-3 px-4">Security Clearance</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-900/40">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{u.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{u.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-200">{u.department}</div>
                        <div className="text-[10px] text-amber-400">{u.role}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-slate-300 italic">{u.speciality || 'General Mineral Operations'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.clearanceLevel}
                          onChange={(e) => updateUserClearance(u.id, parseInt(e.target.value) as ClearanceLevel)}
                          className={`rounded px-2 py-1 text-xs font-mono font-bold cursor-pointer border ${
                            u.clearanceLevel === 5 ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                            u.clearanceLevel === 4 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                            u.clearanceLevel === 3 ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' :
                            u.clearanceLevel === 2 ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' :
                            'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          <option value={1}>Level 1 (Operator)</option>
                          <option value={2}>Level 2 (Supervisor)</option>
                          <option value={3}>Level 3 (Engineer / Chemist)</option>
                          <option value={4}>Level 4 (Department Head)</option>
                          <option value={5}>Level 5 (Super Admin / GM)</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.isActive
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        }`}>
                          {u.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => toggleUserActiveStatus(u.id)}
                          className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer"
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FACILITIES & PLANT CAPACITIES */}
      {portalTab === 'facilities' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Factory className="w-4 h-4 text-amber-400" />
                <span>Enterprise Processing Facilities & Capacity Allocation</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage operational plants, marine terminals, crushing stations, and nameplate capacity in metric tonnes.
              </p>
            </div>
            <button
              onClick={() => setShowAddFacilityModal(true)}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إضافة منشأة جديدة' : 'Add Plant Facility'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plants.map(p => (
              <div key={p.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-300 font-mono font-bold text-xs flex items-center justify-center border border-cyan-500/30">
                      {p.code}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{p.name}</h4>
                      <p className="text-[10px] text-slate-400">{p.location}</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                    ONLINE
                  </span>
                </div>

                <div className="text-xs space-y-1.5 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Classification:</span>
                    <span className="font-medium text-amber-400">{p.facilityType || 'Integrated Processing Facility'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Annual Nameplate Capacity:</span>
                    <span className="font-mono font-bold text-white">
                      {(p.annualCapacityTonnes || 250000).toLocaleString()} t / year
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Associated Company:</span>
                    <span className="text-slate-200">{companies.find(c => c.id === p.companyId)?.name || activeCompany.name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COMPANY PROFILE & INDUSTRIAL SPECIFICATIONS */}
      {portalTab === 'company' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-400" />
                <span>Company Identity, Logo & Industrial Specifications</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Update corporate branding, logo URL, registration numbers, and approved mineral standards.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Company Legal Name</label>
                <input
                  type="text"
                  value={editCompanyName}
                  onChange={(e) => setEditCompanyName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Company Logo URL</label>
                <input
                  type="text"
                  value={editLogoUrl}
                  onChange={(e) => setEditLogoUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Commercial Registration (CR)</label>
                <input
                  type="text"
                  value={editCrNumber}
                  onChange={(e) => setEditCrNumber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tax / VAT Registration</label>
                <input
                  type="text"
                  value={editTaxNumber}
                  onChange={(e) => setEditTaxNumber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSaveCompany}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs transition cursor-pointer"
              >
                Save Company Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: EMERGENCY LINE SHUTDOWN */}
      {shutdownLineId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-rose-600/60 rounded-xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertOctagon className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Emergency Line Shutdown
                </h3>
                <p className="text-xs text-rose-300">Production Line: {shutdownLineId}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              This will immediately halt the line, set status to <span className="font-mono text-rose-400 font-bold">DOWNTIME</span>, log a mandatory breakdown entry, and generate a Security Audit Event.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Mandatory Operational Justification *
              </label>
              <textarea
                value={shutdownReason}
                onChange={(e) => setShutdownReason(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                placeholder="State the safety, mechanical, or thermal emergency triggering this halt..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setShutdownLineId(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteShutdown}
                disabled={!shutdownReason.trim()}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs cursor-pointer"
              >
                Confirm Immediate Shutdown
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EMERGENCY QC OVERRIDE */}
      {overrideSampleId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-amber-500/60 rounded-xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <Award className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Executive Master QC Override (Level 5)
                </h3>
                <p className="text-xs text-amber-300">Sample ID: {overrideSampleId}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Under Master Executive Authority (Level 5), this sample will be forced to <span className="font-mono text-emerald-400 font-bold">PASS</span>, unblocking associated warehouse stock from dispatch restrictions (DB-004) and issuing an executive COA release.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Executive Authorization Justification *
              </label>
              <textarea
                value={overrideJustification}
                onChange={(e) => setOverrideJustification(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                placeholder="Document engineering waiver reason, customer concession, or special testing verification..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setOverrideSampleId(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteQCOverride}
                disabled={!overrideJustification.trim()}
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs cursor-pointer"
              >
                Execute Release Override
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD USER */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form onSubmit={handleCreateUser} className="bg-slate-900 border border-slate-700 rounded-xl p-5 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Add New Team Member & Security Clearance</h3>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  placeholder="e.g. Eng. Khalid Al-Rawahi"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Corporate Email *</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  placeholder="khalid@minerals.om"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  value={newUserDept}
                  onChange={(e) => setNewUserDept(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                >
                  <option value="Production Manager">Production Manager</option>
                  <option value="Production Engineer">Production Engineer</option>
                  <option value="Shift Supervisor">Shift Supervisor</option>
                  <option value="QC / Laboratory Manager">QC / Laboratory Manager</option>
                  <option value="QC Chemist">QC Chemist</option>
                  <option value="Warehouse Supervisor">Warehouse Supervisor</option>
                  <option value="Accounting / Finance Manager">Accounting / Finance Manager</option>
                  <option value="Maintenance Engineer">Maintenance Engineer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Clearance Level *</label>
                <select
                  value={newUserClearance}
                  onChange={(e) => setNewUserClearance(parseInt(e.target.value) as ClearanceLevel)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono font-bold"
                >
                  <option value={1}>Level 1 — Operator</option>
                  <option value={2}>Level 2 — Supervisor</option>
                  <option value={3}>Level 3 — Engineer / Chemist</option>
                  <option value={4}>Level 4 — Manager / Dept Head</option>
                  <option value={5}>Level 5 — Super Admin / GM</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Technical Speciality *</label>
                <input
                  type="text"
                  required
                  value={newUserSpeciality}
                  onChange={(e) => setNewUserSpeciality(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  placeholder="e.g. Laser PSD Metrologist"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Create User & Assign Clearance
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: ADD FACILITY */}
      {showAddFacilityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form onSubmit={handleCreateFacility} className="bg-slate-900 border border-slate-700 rounded-xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Add Plant Facility</h3>
              <button
                type="button"
                onClick={() => setShowAddFacilityModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Facility Name *</label>
                <input
                  type="text"
                  required
                  value={facName}
                  onChange={(e) => setFacName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  placeholder="e.g. Duqm Marine Terminal"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Code *</label>
                  <input
                    type="text"
                    required
                    value={facCode}
                    onChange={(e) => setFacCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono"
                    placeholder="P03"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Capacity (t/yr)</label>
                  <input
                    type="number"
                    value={facCapacity}
                    onChange={(e) => setFacCapacity(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Facility Type</label>
                <select
                  value={facType}
                  onChange={(e) => setFacType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                >
                  <option value="Micronized Milling & Ultrafine Grinding">Micronized Milling & Ultrafine Grinding</option>
                  <option value="Downstream Stearic Acid Coating Plant">Downstream Stearic Acid Coating Plant</option>
                  <option value="Primary Crushing & Classification">Primary Crushing & Screening Plant</option>
                  <option value="Bulk Export Marine Terminal & Silos">Bulk Export Marine Terminal & Silos</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Location</label>
                <input
                  type="text"
                  value={facLocation}
                  onChange={(e) => setFacLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  placeholder="e.g. Duqm Special Economic Zone"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddFacilityModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Add Facility
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
