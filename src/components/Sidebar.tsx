/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENTERPRISE NAVIGATION SIDEBAR FOR INDUSTRIAL MINERALS ERP
 */

import React from 'react';
import { useERP } from '../context/ERPContext';
import { translations } from '../data/translations';
import {
  LayoutDashboard,
  Scale,
  Cog,
  Activity,
  FlaskConical,
  Warehouse,
  RefreshCw,
  ShieldCheck,
  FileText,
  DatabaseBackup,
  Layers,
  FileCheck2
} from 'lucide-react';

export type NavTabId =
  | 'overview'
  | 'superadmin'
  | 'protocols'
  | 'weighbridge'
  | 'production'
  | 'monitoring'
  | 'qc'
  | 'warehouse'
  | 'sync'
  | 'security'
  | 'audit'
  | 'backup';

interface SidebarProps {
  activeTab: NavTabId;
  setActiveTab: (tab: NavTabId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { language, syncQueue, qcSamples, conditionReadings, activeUser } = useERP();
  const t = translations[language];

  // Badges
  const pendingSync = syncQueue.filter(q => q.syncState === 'Pending synchronization').length;
  const pendingQc = qcSamples.filter(q => q.status === 'PENDING').length;
  const alarms = conditionReadings.filter(c => c.hasAlarm).length;

  const navItems: { id: NavTabId; label: string; icon: React.ReactNode; badge?: string | number; badgeColor?: string }[] = [
    {
      id: 'overview',
      label: t.navOverview,
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />
    },
    {
      id: 'superadmin',
      label: t.navSuperAdmin || 'Super Admin Command Portal',
      icon: <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />,
      badge: `L${activeUser.clearanceLevel}`,
      badgeColor: activeUser.clearanceLevel === 5 ? 'bg-amber-600' : 'bg-slate-700'
    },
    {
      id: 'protocols',
      label: t.navProtocols || 'Engineering & Audit Protocols',
      icon: <FileCheck2 className="w-4 h-4 shrink-0 text-amber-400" />,
      badge: '100%',
      badgeColor: 'bg-emerald-600'
    },
    {
      id: 'weighbridge',
      label: t.navWeighbridge,
      icon: <Scale className="w-4 h-4 shrink-0" />
    },
    {
      id: 'production',
      label: t.navProduction,
      icon: <Cog className="w-4 h-4 shrink-0" />
    },
    {
      id: 'monitoring',
      label: t.navMonitoring,
      icon: <Activity className="w-4 h-4 shrink-0" />,
      badge: alarms > 0 ? alarms : undefined,
      badgeColor: 'bg-amber-500'
    },
    {
      id: 'qc',
      label: t.navLaboratory,
      icon: <FlaskConical className="w-4 h-4 shrink-0" />,
      badge: pendingQc > 0 ? pendingQc : undefined,
      badgeColor: 'bg-indigo-500'
    },
    {
      id: 'warehouse',
      label: t.navWarehouse,
      icon: <Warehouse className="w-4 h-4 shrink-0" />
    },
    {
      id: 'sync',
      label: t.navSyncEngine,
      icon: <RefreshCw className="w-4 h-4 shrink-0" />,
      badge: pendingSync > 0 ? pendingSync : undefined,
      badgeColor: 'bg-amber-500'
    },
    {
      id: 'security',
      label: t.navSecurity,
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />
    },
    {
      id: 'audit',
      label: t.navAuditTrail,
      icon: <FileText className="w-4 h-4 shrink-0" />
    },
    {
      id: 'backup',
      label: t.navBackupRecovery,
      icon: <DatabaseBackup className="w-4 h-4 shrink-0" />
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 shrink-0 min-h-[calc(100vh-56px)] p-3 flex flex-col justify-between">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-slate-500" />
          <span>{language === 'ar' ? 'الوحدات التشغيلية' : 'OPERATIONAL MODULES'}</span>
        </div>

        {navItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                isActive
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm shadow-amber-900/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span className={isActive ? 'text-slate-950' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full text-white ${item.badgeColor || 'bg-slate-700'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Info Box */}
      <div className="mt-6 p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
        <div className="font-semibold text-slate-300 mb-1 flex items-center justify-between">
          <span>{language === 'ar' ? 'معايير الحوكمة' : 'Governance Level'}</span>
          <span className="text-[10px] text-emerald-400 font-mono">ISO / GMP</span>
        </div>
        <p className="leading-tight text-[10px]">
          {language === 'ar'
            ? 'سجل غير قابل للتعديل • منع الصرف المعلق • حظر الأرصدة السالبة'
            : 'Immutable ledger • QC Hold dispatch blocking • Zero-negative inventory.'}
        </p>
      </div>
    </aside>
  );
};
