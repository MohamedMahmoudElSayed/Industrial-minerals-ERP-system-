/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * INDUSTRIAL MINERALS MANUFACTURING ERP
 * Main Application Shell with RTL/LTR Bilingual Support and Module Routing.
 */

import React, { useState } from 'react';
import { ERPProvider, useERP } from './context/ERPContext';
import { Header } from './components/Header';
import { Sidebar, NavTabId } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { WeighbridgeView } from './components/WeighbridgeView';
import { ProductionView } from './components/ProductionView';
import { EquipmentMonitoringView } from './components/EquipmentMonitoringView';
import { LaboratoryQCView } from './components/LaboratoryQCView';
import { WarehouseInventoryView } from './components/WarehouseInventoryView';
import { SyncEngineView } from './components/SyncEngineView';
import { SecurityGovernanceView } from './components/SecurityGovernanceView';
import { AuditTrailView } from './components/AuditTrailView';
import { BackupRecoveryView } from './components/BackupRecoveryView';
import { SuperAdminPortalView } from './components/SuperAdminPortalView';
import { SuperAdminOnboardingWizard } from './components/SuperAdminOnboardingWizard';
import { ComplianceAuditProtocolView } from './components/ComplianceAuditProtocolView';

const MainLayout: React.FC = () => {
  const { language } = useERP();
  const [activeTab, setActiveTab] = useState<NavTabId>('overview');

  const isRtl = language === 'ar';

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans ${isRtl ? 'rtl' : 'ltr'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Super Admin Onboarding Modal (Auto-prompts on first time or upon user request) */}
      <SuperAdminOnboardingWizard />

      {/* Top Application Bar */}
      <Header />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Dynamic Content View Area */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-h-[calc(100vh-56px)] bg-slate-950">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'overview' && <DashboardView setActiveTab={setActiveTab} />}
            {activeTab === 'superadmin' && <SuperAdminPortalView />}
            {activeTab === 'protocols' && <ComplianceAuditProtocolView />}
            {activeTab === 'weighbridge' && <WeighbridgeView />}
            {activeTab === 'production' && <ProductionView />}
            {activeTab === 'monitoring' && <EquipmentMonitoringView />}
            {activeTab === 'qc' && <LaboratoryQCView />}
            {activeTab === 'warehouse' && <WarehouseInventoryView />}
            {activeTab === 'sync' && <SyncEngineView />}
            {activeTab === 'security' && <SecurityGovernanceView />}
            {activeTab === 'audit' && <AuditTrailView />}
            {activeTab === 'backup' && <BackupRecoveryView />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ERPProvider>
      <MainLayout />
    </ERPProvider>
  );
}
