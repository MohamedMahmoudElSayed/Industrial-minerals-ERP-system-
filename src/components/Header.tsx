/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENTERPRISE HEADER WITH MULTI-COMPANY & MULTI-PLANT CONTEXT SWITCHER,
 * OFFLINE NETWORK EMULATOR, ROLE-BASED ACCESS SWITCHER, AND BILINGUAL TOGGLE.
 */

import React from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import {
  Building2,
  Factory,
  UserCheck,
  Wifi,
  WifiOff,
  Globe,
  Bell,
  RotateCw,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  X
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    language,
    setLanguage,
    isOffline,
    setIsOffline,
    activeCompanyId,
    setActiveCompanyId,
    activePlantId,
    setActivePlantId,
    activeUserId,
    setActiveUserId,
    companies,
    plants,
    users,
    activeCompany,
    activePlant,
    activeUser,
    syncQueue,
    alerts,
    dismissAlert,
    resetToSyntheticBaseline,
    setShowOnboardingWizard
  } = useERP();

  const t = translations[language];
  const pendingSyncCount = syncQueue.filter(q => q.syncState === 'Pending synchronization').length;
  const conflictCount = syncQueue.filter(q => q.syncState === 'Conflict / Rejected').length;

  // Filter plants by current company
  const availablePlants = plants.filter(p => p.companyId === activeCompanyId);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40">
      {/* Top Banner for Alerts */}
      {alerts.length > 0 && (
        <div className="bg-slate-950 border-b border-slate-800 px-4 py-1.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
            {alerts[0].type === 'error' && <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
            {alerts[0].type === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
            {alerts[0].type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
            {alerts[0].type === 'info' && <Bell className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
            <span className={
              alerts[0].type === 'error' ? 'text-rose-300 font-medium' :
              alerts[0].type === 'warning' ? 'text-amber-300 font-medium' :
              alerts[0].type === 'success' ? 'text-emerald-300 font-medium' : 'text-slate-300'
            }>
              [{alerts[0].timestamp}] {alerts[0].message}
            </span>
          </div>
          <button
            onClick={() => dismissAlert(alerts[0].id)}
            className="text-slate-400 hover:text-white ml-2 p-0.5 rounded cursor-pointer"
            title={t.close}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main App Bar */}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand & Company Logo */}
        <div className="flex items-center gap-3">
          {activeCompany.logoUrl ? (
            <img
              src={activeCompany.logoUrl}
              alt={activeCompany.name}
              className="w-9 h-9 rounded-lg object-cover border border-amber-500/40 shadow-md shadow-amber-950/40"
            />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center font-bold text-white shadow-md shadow-amber-950/40">
              <Factory className="w-5 h-5 text-white" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-wide text-white">
                {language === 'ar' ? t.appTitle : 'INDUSTRIAL MINERALS ERP'}
              </h1>
              <span className="px-1.5 py-0.5 text-[9px] font-mono tracking-wider font-bold rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                L5 GOVERNANCE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-xs sm:max-w-md">
              {language === 'ar' ? activeCompany.nameAr : activeCompany.name} • {activePlant.name}
            </p>
          </div>
        </div>

        {/* Center: Company, Plant & User Role Context Selectors */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Company Selector */}
          <div className="flex items-center bg-slate-800/80 border border-slate-700 rounded-md px-2.5 py-1 text-slate-300">
            <Building2 className="w-3.5 h-3.5 text-amber-400 mr-1.5 ml-1.5" />
            <select
              value={activeCompanyId}
              onChange={(e) => {
                const newCompId = e.target.value;
                setActiveCompanyId(newCompId);
                const firstPlant = plants.find(p => p.companyId === newCompId);
                if (firstPlant) setActivePlantId(firstPlant.id);
              }}
              className="bg-transparent text-slate-200 outline-none text-xs cursor-pointer font-medium"
            >
              {companies.map(c => (
                <option key={c.id} value={c.id} className="bg-slate-800 text-white">
                  {language === 'ar' ? c.nameAr : c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          {/* Plant Selector */}
          <div className="flex items-center bg-slate-800/80 border border-slate-700 rounded-md px-2.5 py-1 text-slate-300">
            <Factory className="w-3.5 h-3.5 text-cyan-400 mr-1.5 ml-1.5" />
            <select
              value={activePlantId}
              onChange={(e) => setActivePlantId(e.target.value)}
              className="bg-transparent text-slate-200 outline-none text-xs cursor-pointer font-medium"
            >
              {availablePlants.map(p => (
                <option key={p.id} value={p.id} className="bg-slate-800 text-white">
                  {language === 'ar' ? p.nameAr : p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Active User & Clearance Switcher */}
          <div className="flex items-center bg-slate-800/80 border border-slate-700 rounded-md px-2.5 py-1 text-slate-300">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400 mr-1.5 ml-1.5" />
            <select
              value={activeUserId}
              onChange={(e) => setActiveUserId(e.target.value)}
              className="bg-transparent text-slate-200 outline-none text-xs cursor-pointer font-medium"
            >
              {users.map(u => (
                <option key={u.id} value={u.id} className="bg-slate-800 text-white">
                  {language === 'ar' ? u.nameAr : u.name} — [L{u.clearanceLevel} {u.role}]
                </option>
              ))}
            </select>
          </div>

          {/* Onboarding Wizard Launcher Button */}
          <button
            onClick={() => setShowOnboardingWizard(true)}
            className="flex items-center gap-1 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 px-2 py-1 rounded text-xs transition cursor-pointer"
            title="Open Super Admin & Enterprise Setup Wizard"
          >
            <RotateCw className="w-3 h-3 text-amber-400" />
            <span className="hidden sm:inline font-semibold">{language === 'ar' ? 'معالج الإعداد' : 'Setup Wizard'}</span>
          </button>
        </div>

        {/* Right Controls: Offline Toggle, Sync Indicator, Language Switcher */}
        <div className="flex items-center gap-2">
          {/* Offline/Online Network Switcher */}
          <button
            onClick={() => setIsOffline(!isOffline)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
              isOffline
                ? 'bg-rose-950/80 text-rose-300 border border-rose-600/50 hover:bg-rose-900'
                : 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/50 hover:bg-emerald-900'
            }`}
            title={isOffline ? t.simulateOnline : t.simulateOffline}
          >
            {isOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                <span>{language === 'ar' ? 'وضع عدم الاتصال' : 'Plant Offline'}</span>
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language === 'ar' ? 'متصل بالمركزي' : 'Central Online'}</span>
              </>
            )}
          </button>

          {/* Sync Queue Count Badge */}
          {(pendingSyncCount > 0 || conflictCount > 0) && (
            <div className="flex items-center gap-1.5 bg-amber-950/80 border border-amber-600/50 text-amber-300 text-xs px-2.5 py-1 rounded-md">
              <RotateCw className="w-3 h-3 animate-spin text-amber-400" />
              <span>{pendingSyncCount} {language === 'ar' ? 'معلق' : 'pending'}</span>
              {conflictCount > 0 && (
                <span className="bg-rose-500 text-white font-bold px-1 rounded text-[10px]">
                  {conflictCount} !
                </span>
              )}
            </div>
          )}

          {/* Language Toggle (EN / AR) */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-md text-xs font-semibold text-slate-200 transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>{language === 'en' ? 'العربية' : 'English'}</span>
          </button>

          {/* Reset Baseline Data */}
          <button
            onClick={resetToSyntheticBaseline}
            className="text-[11px] text-slate-400 hover:text-slate-200 underline px-1 py-1 cursor-pointer"
            title={t.resetDefaultData}
          >
            {language === 'ar' ? 'إعادة ضبط' : 'Reset Data'}
          </button>
        </div>
      </div>
    </header>
  );
};
