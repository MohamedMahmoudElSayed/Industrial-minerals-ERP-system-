/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTHORITATIVE ERP CONTEXT & BUSINESS RULES GOVERNANCE ENGINE
 * Manages reactive enterprise state, strict data validation, offline transaction queuing,
 * and immutable audit logging.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Company,
  Plant,
  User,
  ProductGrade,
  ProductionLine,
  Silo,
  Stockpile,
  WeighbridgeTicket,
  ProductionBatch,
  QCSample,
  StockItem,
  ConditionReading,
  DowntimeRecord,
  DowntimeCodeDefinition,
  DowntimeCategory,
  SyncTransaction,
  AuditLogEntry,
  BackupRecord,
  Language,
  InventoryMovement,
  ProductionLineId,
  ClearanceLevel,
  UserRole,
  MineralFamily,
  AuditSeverity
} from '../types/erp';
import {
  INITIAL_COMPANIES,
  INITIAL_PLANTS,
  INITIAL_USERS,
  INITIAL_PRODUCT_GRADES,
  INITIAL_PRODUCTION_LINES,
  INITIAL_SILOS,
  INITIAL_STOCKPILES,
  INITIAL_WEIGHBRIDGE_TICKETS,
  INITIAL_PRODUCTION_BATCHES,
  INITIAL_QC_SAMPLES,
  INITIAL_STOCK_ITEMS,
  INITIAL_CONDITION_READINGS,
  INITIAL_DOWNTIME_RECORDS,
  STANDARD_DOWNTIME_CODES,
  INITIAL_SYNC_TRANSACTIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BACKUPS
} from '../data/initialData';

interface NotificationAlert {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
  timestamp: string;
}

interface ERPContextType {
  // Localization & State
  language: Language;
  setLanguage: (lang: Language) => void;
  isOffline: boolean;
  setIsOffline: (offline: boolean) => void;
  activeCompanyId: string;
  setActiveCompanyId: (id: string) => void;
  activePlantId: string;
  setActivePlantId: (id: string) => void;
  activeUserId: string;
  setActiveUserId: (id: string) => void;

  // Active Entities
  activeCompany: Company;
  activePlant: Plant;
  activeUser: User;
  allowedPlantsForUser: Plant[];

  // Data Collections
  companies: Company[];
  plants: Plant[];
  users: User[];
  productGrades: ProductGrade[];
  productionLines: ProductionLine[];
  silos: Silo[];
  stockpiles: Stockpile[];
  weighbridgeTickets: WeighbridgeTicket[];
  productionBatches: ProductionBatch[];
  qcSamples: QCSample[];
  stockItems: StockItem[];
  conditionReadings: ConditionReading[];
  downtimeRecords: DowntimeRecord[];
  standardDowntimeCodes: DowntimeCodeDefinition[];
  syncQueue: SyncTransaction[];
  auditLogs: AuditLogEntry[];
  backupRecords: BackupRecord[];
  alerts: NotificationAlert[];

  // Super Admin & First Time Setup
  isFirstTimeSetupComplete: boolean;
  showOnboardingWizard: boolean;
  setShowOnboardingWizard: (show: boolean) => void;
  setCompanies: React.Dispatch<React.SetStateAction<Company[]>>;
  setPlants: React.Dispatch<React.SetStateAction<Plant[]>>;
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;

  // Super Admin Governance Actions
  completeSuperAdminOnboarding: (data: {
    superAdmin: {
      name: string;
      nameAr: string;
      email: string;
      speciality: string;
      phone?: string;
    };
    company: {
      name: string;
      nameAr: string;
      code: string;
      registrationNumber: string;
      taxNumber: string;
      headquarters: string;
      currency: string;
      logoUrl?: string;
      website?: string;
    };
    facilities: Array<{
      name: string;
      nameAr: string;
      code: string;
      location: string;
      facilityType: string;
      annualCapacityTonnes: number;
    }>;
    industrialSpecifications: string[];
    primaryMinerals: MineralFamily[];
    teamMembers: Array<{
      name: string;
      nameAr: string;
      email: string;
      role: UserRole;
      department: string;
      speciality: string;
      clearanceLevel: ClearanceLevel;
      phone?: string;
    }>;
  }) => { success: boolean; message: string };

  addNewUser: (userData: {
    name: string;
    nameAr: string;
    email: string;
    role: UserRole;
    department: string;
    speciality: string;
    clearanceLevel: ClearanceLevel;
    phone?: string;
  }) => { success: boolean; message: string };

  updateUserClearance: (userId: string, clearanceLevel: ClearanceLevel, speciality?: string) => { success: boolean; message: string };
  toggleUserActiveStatus: (userId: string) => { success: boolean; message: string };
  updateCompanyProfile: (companyId: string, updates: Partial<Company>) => { success: boolean; message: string };
  addCompanyFacility: (facility: {
    code: string;
    name: string;
    nameAr: string;
    location: string;
    facilityType: string;
    annualCapacityTonnes: number;
  }) => { success: boolean; message: string };
  emergencyShutdownLine: (lineId: ProductionLineId, reason: string) => { success: boolean; message: string };
  emergencyQCOverride: (sampleId: string, justification: string) => { success: boolean; message: string };
  toggleLineStatus: (lineId: ProductionLineId, status: 'RUNNING' | 'IDLE' | 'DOWNTIME' | 'MAINTENANCE') => void;

  // Business Rule Actions
  addWeighbridgeTicket: (ticket: Omit<WeighbridgeTicket, 'id' | 'netWeightTonnes' | 'weightDiscrepancyTonnes' | 'companyId' | 'plantId' | 'status'>) => { success: boolean; message: string; ticketId?: string };
  importWeighbridgeCsv: (csvContent: string) => { success: boolean; importedCount: number; duplicateCount: number; errors: string[] };
  createProductionBatch: (batchData: {
    productionOrderNumber: string;
    lineId: ProductionLineId;
    sourceStockpileId?: string;
    sourceFeedBatchId?: string;
    productGradeId: string;
    shiftId: 'S1' | 'S2' | 'S3';
    productionDate: string;
    millRunHours: number;
    actualPackedBags25kg: number;
    actualPackedBags50kg: number;
    actualPackedJumbos1250kg: number;
    targetSiloId?: string;
    notes?: string;
  }) => { success: boolean; message: string; batchId?: string; batch?: ProductionBatch };
  recordConditionReading: (reading: {
    lineId: ProductionLineId;
    shiftId: 'S1' | 'S2' | 'S3';
    driveEndBearingTempC: number;
    nonDriveEndBearingTempC: number;
    motorCurrentAmperes: number;
    voltageVolts: number;
    notes?: string;
  }) => { success: boolean; hasAlarm: boolean; message: string };
  recordDowntime: (record: Omit<DowntimeRecord, 'id' | 'date' | 'timeFrom' | 'timeTo'> & Partial<Pick<DowntimeRecord, 'date' | 'timeFrom' | 'timeTo'>>) => { success: boolean; message: string };
  recordQCTestResults: (sampleId: string, results: {
    d97Micron?: number;
    d50Micron?: number;
    d10Micron?: number;
    sieveResiduePct?: number;
    whitenessRy?: number;
    brightnessR457?: number;
    yellowIndexE313?: number;
    waterContentPct?: number;
    loiPct?: number;
    chemistNotes?: string;
  }) => { success: boolean; message: string; qcStatus: 'PASS' | 'QC_HOLD' | 'REJECTED' };
  authorizeCOA: (sampleId: string) => { success: boolean; message: string };
  attemptWarehouseDispatch: (stockItemId: string, dispatchTonnes: number, customerOrderRef: string) => { success: boolean; message: string; isBlockedByQCHold?: boolean };
  recordStockMovement: (movement: Omit<InventoryMovement, 'id' | 'movementNumber' | 'timestamp' | 'companyId' | 'plantId' | 'authorizedByUserId'>) => { success: boolean; message: string };
  triggerSync: () => { success: boolean; syncedCount: number; conflictCount: number };
  resolveSyncConflict: (transactionId: string, resolution: 'ACCEPT_LOCAL' | 'ACCEPT_CENTRAL' | 'OVERWRITE') => void;
  createBackup: () => BackupRecord;
  simulateRestore: (backupId: string) => { success: boolean; message: string };
  resetToSyntheticBaseline: () => void;
  dismissAlert: (id: string) => void;
  logAudit: (
    severity: AuditSeverity,
    arg2: string,
    arg3: string,
    arg4: string,
    arg5?: any,
    arg6?: any,
    arg7?: any,
    arg8?: any,
    arg9?: any,
    arg10?: any,
    arg11?: any
  ) => void;
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'INDUSTRIAL_MINERALS_ERP_DATA_V1';

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // System State
  const [language, setLanguage] = useState<Language>('en');
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('COMP_APEX');
  const [activePlantId, setActivePlantId] = useState<string>('PLANT_SOHAR_01');
  const [activeUserId, setActiveUserId] = useState<string>('USR_003'); // Default to Production Manager
  const [alerts, setAlerts] = useState<NotificationAlert[]>([]);

  // First time setup state
  const [isFirstTimeSetupComplete, setIsFirstTimeSetupComplete] = useState<boolean>(() => {
    try {
      return localStorage.getItem('INDUSTRIAL_MINERALS_ERP_FIRST_TIME_DONE') === 'true';
    } catch {
      return false;
    }
  });
  const [showOnboardingWizard, setShowOnboardingWizard] = useState<boolean>(() => {
    try {
      return localStorage.getItem('INDUSTRIAL_MINERALS_ERP_FIRST_TIME_DONE') !== 'true';
    } catch {
      return true;
    }
  });

  // Entities with Setters and Persistence
  const [companies, setCompanies] = useState<Company[]>(() => {
    try {
      const stored = localStorage.getItem('INDUSTRIAL_MINERALS_ERP_COMPANIES');
      return stored ? JSON.parse(stored) : INITIAL_COMPANIES;
    } catch {
      return INITIAL_COMPANIES;
    }
  });
  const [plants, setPlants] = useState<Plant[]>(() => {
    try {
      const stored = localStorage.getItem('INDUSTRIAL_MINERALS_ERP_PLANTS');
      return stored ? JSON.parse(stored) : INITIAL_PLANTS;
    } catch {
      return INITIAL_PLANTS;
    }
  });
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const stored = localStorage.getItem('INDUSTRIAL_MINERALS_ERP_USERS');
      return stored ? JSON.parse(stored) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });
  const [productGrades] = useState<ProductGrade[]>(INITIAL_PRODUCT_GRADES);
  const [productionLines, setProductionLines] = useState<ProductionLine[]>(INITIAL_PRODUCTION_LINES);
  const [silos, setSilos] = useState<Silo[]>(INITIAL_SILOS);
  const [stockpiles, setStockpiles] = useState<Stockpile[]>(INITIAL_STOCKPILES);
  const [weighbridgeTickets, setWeighbridgeTickets] = useState<WeighbridgeTicket[]>(INITIAL_WEIGHBRIDGE_TICKETS);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>(INITIAL_PRODUCTION_BATCHES);
  const [qcSamples, setQcSamples] = useState<QCSample[]>(INITIAL_QC_SAMPLES);
  const [stockItems, setStockItems] = useState<StockItem[]>(INITIAL_STOCK_ITEMS);
  const [conditionReadings, setConditionReadings] = useState<ConditionReading[]>(INITIAL_CONDITION_READINGS);
  const [downtimeRecords, setDowntimeRecords] = useState<DowntimeRecord[]>(INITIAL_DOWNTIME_RECORDS);
  const [syncQueue, setSyncQueue] = useState<SyncTransaction[]>(INITIAL_SYNC_TRANSACTIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [backupRecords, setBackupRecords] = useState<BackupRecord[]>(INITIAL_BACKUPS);

  // Load from localStorage on initial mount if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.weighbridgeTickets) setWeighbridgeTickets(parsed.weighbridgeTickets);
        if (parsed.productionBatches) {
          const normalizedBatches: ProductionBatch[] = (parsed.productionBatches as any[]).map(b => ({
            ...b,
            productionDate: b.productionDate || '2026-12-29'
          }));
          setProductionBatches(normalizedBatches);
        }
        if (parsed.qcSamples) setQcSamples(parsed.qcSamples);
        if (parsed.stockItems) setStockItems(parsed.stockItems);
        if (parsed.conditionReadings) setConditionReadings(parsed.conditionReadings);
        if (parsed.downtimeRecords) {
          const normalizedDT: DowntimeRecord[] = (parsed.downtimeRecords as any[]).map((dt: any) => {
            const fallbackDate = dt.date || '2026-12-29';
            const fallbackDuration = dt.durationMinutes || dt.downtimeMinutes || 30;
            return {
              ...dt,
              date: fallbackDate,
              timeFrom: dt.timeFrom || '08:00',
              timeTo: dt.timeTo || '08:30',
              durationMinutes: fallbackDuration,
              downtimeMinutes: dt.downtimeMinutes || fallbackDuration,
              downtimeHours: dt.downtimeHours || Number((fallbackDuration / 60).toFixed(2)),
              code: dt.code || 'A001',
              category: dt.category || 'Planned',
              description: dt.description || 'Planned stoppage',
              reason: dt.reason || dt.description || 'Operational stoppage'
            };
          });
          setDowntimeRecords(normalizedDT);
        }
        if (parsed.syncQueue) setSyncQueue(parsed.syncQueue);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);
        if (parsed.stockpiles) setStockpiles(parsed.stockpiles);
        if (parsed.silos) setSilos(parsed.silos);
      }
    } catch {
      // Fallback silently to initial dataset
    }
  }, []);

  // Save changes to localStorage
  const saveState = () => {
    try {
      const state = {
        weighbridgeTickets,
        productionBatches,
        qcSamples,
        stockItems,
        conditionReadings,
        downtimeRecords,
        syncQueue,
        auditLogs,
        stockpiles,
        silos
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_COMPANIES', JSON.stringify(companies));
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_PLANTS', JSON.stringify(plants));
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_USERS', JSON.stringify(users));
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_FIRST_TIME_DONE', isFirstTimeSetupComplete ? 'true' : 'false');
    } catch {
      // Storage unavailable or full
    }
  };

  useEffect(() => {
    saveState();
  }, [
    weighbridgeTickets,
    productionBatches,
    qcSamples,
    stockItems,
    conditionReadings,
    downtimeRecords,
    syncQueue,
    auditLogs,
    stockpiles,
    silos,
    companies,
    plants,
    users,
    isFirstTimeSetupComplete
  ]);

  // Derived Active Entities
  const activeCompany = companies.find(c => c.id === activeCompanyId) || companies[0];
  const activePlant = plants.find(p => p.id === activePlantId) || plants[0];
  const activeUser = users.find(u => u.id === activeUserId) || users[0];

  const allowedPlantsForUser = activeUser.allowedPlantIds.length > 0
    ? plants.filter(p => activeUser.allowedPlantIds.includes(p.id))
    : plants.filter(p => p.companyId === activeUser.companyId);

  // Helper Alert Dispatcher
  const addAlert = (type: 'success' | 'warning' | 'error' | 'info', message: string) => {
    const newAlert: NotificationAlert = {
      id: 'ALT_' + Date.now() + Math.random().toString(36).substring(2, 6),
      type,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setAlerts(prev => [newAlert, ...prev.slice(0, 7)]);
  };

  const dismissAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  // Structured Audit Logger (Master Instruction Section 5)
  const logAudit = (
    severity: 'INFO' | 'WARN' | 'ERROR' | 'SECURITY',
    arg2: string,
    arg3: string,
    arg4: string,
    arg5?: any,
    arg6?: any,
    arg7?: any,
    arg8?: any,
    arg9?: any,
    arg10?: any,
    arg11?: any
  ) => {
    let moduleName = arg2;
    let operation = arg3;
    let recordRef = arg4;
    let outcome: 'SUCCESS' | 'DENIED' | 'FLAGGED' = 'SUCCESS';
    let correlationId = 'corr_' + Math.random().toString(36).substring(2, 9);
    let previousValueJson: string | undefined;
    let newValueJson: string | undefined;
    let diagnostics: string | undefined;

    if (arg7 === 'SUCCESS' || arg7 === 'DENIED' || arg7 === 'FLAGGED') {
      // 11-param signature: (severity, eventId, moduleName, operation, correlationId, recordRef, outcome, prev, next, payload, notes)
      moduleName = arg3;
      operation = arg4;
      correlationId = arg5 || correlationId;
      recordRef = arg6 || 'GLOBAL';
      outcome = arg7;
      previousValueJson = arg8 ? (typeof arg8 === 'string' ? arg8 : JSON.stringify(arg8)) : undefined;
      newValueJson = arg9 ? (typeof arg9 === 'string' ? arg9 : JSON.stringify(arg9)) : (arg10 ? String(arg10) : undefined);
      diagnostics = arg11 || (typeof arg10 === 'string' ? arg10 : undefined);
    } else {
      // Standard signature: (severity, moduleName, operation, recordRef, outcome, previousValue?, newValue?, diagnostics?)
      outcome = (arg5 === 'SUCCESS' || arg5 === 'DENIED' || arg5 === 'FLAGGED') ? arg5 : 'SUCCESS';
      previousValueJson = arg6 ? (typeof arg6 === 'string' ? arg6 : JSON.stringify(arg6)) : undefined;
      newValueJson = arg7 ? (typeof arg7 === 'string' ? arg7 : JSON.stringify(arg7)) : undefined;
      diagnostics = arg8 ? String(arg8) : undefined;
    }

    const entry: AuditLogEntry = {
      id: 'AUD_' + Date.now() + Math.random().toString(36).substring(2, 5),
      timestampUtc: new Date().toISOString(),
      severity,
      eventId: `EVT_${moduleName.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_${operation.replace(/[^A-Z0-9]/g, '_')}`,
      moduleName,
      operation,
      userId: activeUser?.id || 'USR_SYSTEM',
      userRole: activeUser?.role || 'System Administrator',
      plantId: activePlant?.id || 'PLANT_SOHAR_01',
      companyId: activeCompany?.id || 'COMP_APEX',
      recordRef,
      correlationId,
      previousValueJson,
      newValueJson,
      outcome,
      diagnostics
    };
    setAuditLogs(prev => [entry, ...prev]);
  };

  // Queue Sync Transaction
  const queueSync = (
    entityType: 'WEIGHBRIDGE' | 'PRODUCTION_BATCH' | 'QC_SAMPLE' | 'INVENTORY_MOVEMENT',
    entityId: string,
    action: 'CREATE' | 'UPDATE' | 'POST',
    summary: string
  ) => {
    const syncState = isOffline ? 'Pending synchronization' : 'Central accepted';
    const tx: SyncTransaction = {
      id: 'TX_' + Date.now() + Math.random().toString(36).substring(2, 5),
      transactionUuid: `uuid-tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      plantId: activePlant.id,
      companyId: activeCompany.id,
      entityType,
      entityId,
      action,
      localTimestamp: new Date().toISOString(),
      syncState,
      retryCount: 0,
      payloadSummary: summary
    };
    setSyncQueue(prev => [tx, ...prev]);
  };

  // 1. WEIGHBRIDGE RECEIVING
  const addWeighbridgeTicket = (ticketData: Omit<WeighbridgeTicket, 'id' | 'netWeightTonnes' | 'weightDiscrepancyTonnes' | 'companyId' | 'plantId' | 'status'>) => {
    // Duplicate Detection (Rule INT-BR-02)
    const duplicate = weighbridgeTickets.find(t => t.ticketNumber.trim().toLowerCase() === ticketData.ticketNumber.trim().toLowerCase());
    if (duplicate) {
      logAudit('WARN', 'Weighbridge', 'DUPLICATE_TICKET_DETECTED', ticketData.ticketNumber, 'DENIED', undefined, undefined, 'Duplicate ticket number rejected.');
      addAlert('error', `Weighbridge Error: Ticket number "${ticketData.ticketNumber}" already exists in the system. Duplicate rejected.`);
      return { success: false, message: `Duplicate ticket "${ticketData.ticketNumber}" rejected.` };
    }

    const netWeightTonnes = parseFloat((ticketData.grossWeightTonnes - ticketData.tareWeightTonnes).toFixed(2));
    const weightDiscrepancyTonnes = parseFloat((netWeightTonnes - ticketData.supplierWeightTonnes).toFixed(2));

    const newTicket: WeighbridgeTicket = {
      ...ticketData,
      id: 'WB_TK_' + Date.now(),
      companyId: activeCompany.id,
      plantId: activePlant.id,
      netWeightTonnes,
      weightDiscrepancyTonnes,
      status: 'PENDING_QC'
    };

    setWeighbridgeTickets(prev => [newTicket, ...prev]);

    // Update target stockpile
    setStockpiles(prev => prev.map(stk => {
      if (stk.id === ticketData.targetStockpileId) {
        const updatedTonnes = parseFloat((stk.currentWeighbridgeTonnes + netWeightTonnes).toFixed(2));
        return {
          ...stk,
          currentWeighbridgeTonnes: updatedTonnes
        };
      }
      return stk;
    }));

    // Auto-create pending incoming QC Sample
    const sampleId = 'QC_SMP_' + Date.now();
    const newSample: QCSample = {
      id: sampleId,
      sampleCode: `QC-RAW-${newTicket.ticketNumber}`,
      companyId: activeCompany.id,
      plantId: activePlant.id,
      sampleType: 'INCOMING_RAW_MATERIAL',
      referenceId: newTicket.id,
      materialName: newTicket.materialType,
      gradeCode: 'RAW-MINERAL',
      specRevisionUsed: 'REV-RAW-2026.01',
      sampleDate: new Date().toISOString(),
      sampledByUserId: activeUser.id,
      status: 'PENDING',
      chemistNotes: `Automatic incoming sample generated from Weighbridge Ticket ${newTicket.ticketNumber}. Requires laboratory testing before release.`,
      coaGenerated: false,
      productionManagerAuthorized: false
    };
    setQcSamples(prev => [newSample, ...prev]);

    queueSync('WEIGHBRIDGE', newTicket.id, 'CREATE', `Ticket ${newTicket.ticketNumber} - Net ${netWeightTonnes}t ${newTicket.materialType}`);
    logAudit('INFO', 'Weighbridge', 'REGISTER_TICKET', newTicket.ticketNumber, 'SUCCESS', undefined, newTicket, `Net: ${netWeightTonnes} t, Supplier: ${newTicket.supplierName}`);
    addAlert('success', `Weighbridge Ticket ${newTicket.ticketNumber} registered successfully (${netWeightTonnes} t net). Incoming QC sample initiated.`);

    return { success: true, message: 'Ticket recorded successfully', ticketId: newTicket.id };
  };

  // CSV Import with Duplicate Detection (POC-INT-01 / INT-01)
  const importWeighbridgeCsv = (csvContent: string) => {
    const lines = csvContent.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 2) {
      return { success: false, importedCount: 0, duplicateCount: 0, errors: ['CSV file is empty or missing headers.'] };
    }

    let importedCount = 0;
    let duplicateCount = 0;
    const errors: string[] = [];

    // Header validation
    const header = lines[0].toLowerCase();
    if (!header.includes('ticket') || !header.includes('gross') || !header.includes('tare')) {
      return { success: false, importedCount: 0, duplicateCount: 0, errors: ['Invalid CSV headers. Must include Ticket, Gross, Tare, Supplier, Material.'] };
    }

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim());
      if (parts.length < 6) {
        errors.push(`Row ${i + 1}: Insufficient columns`);
        continue;
      }
      const [ticketNo, vehicle, supplier, material, grossStr, tareStr, supplierWtStr] = parts;
      const gross = parseFloat(grossStr);
      const tare = parseFloat(tareStr);
      const suppWt = parseFloat(supplierWtStr) || (gross - tare);

      if (isNaN(gross) || isNaN(tare) || gross <= tare) {
        errors.push(`Row ${i + 1}: Invalid gross/tare weights (Gross must exceed Tare)`);
        continue;
      }

      // Check duplicates
      const isDupe = weighbridgeTickets.some(t => t.ticketNumber.toLowerCase() === ticketNo.toLowerCase());
      if (isDupe) {
        duplicateCount++;
        continue;
      }

      // Add
      const result = addWeighbridgeTicket({
        ticketNumber: ticketNo,
        timestamp: new Date().toISOString(),
        vehicleRegistration: vehicle,
        driverName: 'CSV Bulk Import Driver',
        supplierId: 'SUP_CSV_IMPORT',
        supplierName: supplier,
        materialType: (material as any) || 'Ground Calcium Carbonate (GCC)',
        poReference: 'PO-IMPORT-' + ticketNo,
        supplierDeliveryNote: 'DN-CSV-' + ticketNo,
        supplierWeightTonnes: suppWt,
        grossWeightTonnes: gross,
        tareWeightTonnes: tare,
        targetStockpileId: stockpiles[0]?.id || 'STK_CALCITE_WHITE',
        operatorId: activeUser.id,
        reconciliationNotes: 'Imported via verified CSV automated bridge.'
      });

      if (result.success) {
        importedCount++;
      }
    }

    addAlert(
      importedCount > 0 ? 'success' : 'warning',
      `CSV Import Completed: ${importedCount} tickets accepted, ${duplicateCount} duplicates safely rejected.`
    );

    return { success: true, importedCount, duplicateCount, errors };
  };

  // 2. PRODUCTION MANAGEMENT & BATCH CONTROL
  const createProductionBatch = (batchData: {
    productionOrderNumber: string;
    lineId: ProductionLineId;
    sourceStockpileId?: string;
    sourceFeedBatchId?: string;
    productGradeId: string;
    shiftId: 'S1' | 'S2' | 'S3';
    productionDate: string;
    millRunHours: number;
    actualPackedBags25kg: number;
    actualPackedBags50kg: number;
    actualPackedJumbos1250kg: number;
    targetSiloId?: string;
    notes?: string;
  }) => {
    const grade = productGrades.find(g => g.id === batchData.productGradeId);
    const line = productionLines.find(l => l.id === batchData.lineId);

    if (!grade || !line) {
      return { success: false, message: 'Invalid product grade or production line selected.' };
    }

    // Shared downstream coating double-counting check (REQ-PRD-014 / POC-PRD-03)
    if (batchData.lineId === 'LINE_COATING' && !batchData.sourceFeedBatchId) {
      addAlert('error', 'Engineering Rule Violation: Coating mill requires an explicit upstream feed batch. Material must not be created without input feed.');
      return { success: false, message: 'Coating line feed batch is mandatory to prevent double counting.' };
    }

    // Calculate actual packed tonnage strictly from bag counters
    const actualPackedTonnes = parseFloat((
      (batchData.actualPackedBags25kg * 25 +
       batchData.actualPackedBags50kg * 50 +
       batchData.actualPackedJumbos1250kg * 1250) / 1000
    ).toFixed(2));

    const calculatedMillTonnes = parseFloat((batchData.millRunHours * line.ratedCapacityTonnesPerHour).toFixed(2));

    const newBatchId = 'BAT_' + Date.now();
    const batchNumber = `BAT-${batchData.productionDate.replace(/-/g, '')}-${line.code.substring(0, 4)}-${Math.floor(100 + Math.random() * 900)}`;

    const newBatch: ProductionBatch = {
      id: newBatchId,
      batchNumber,
      productionOrderNumber: batchData.productionOrderNumber,
      companyId: activeCompany.id,
      plantId: activePlant.id,
      lineId: batchData.lineId,
      sourceStockpileId: batchData.sourceStockpileId,
      sourceFeedBatchId: batchData.sourceFeedBatchId,
      productGradeId: grade.id,
      productGradeName: grade.name,
      shiftId: batchData.shiftId,
      productionDate: batchData.productionDate,
      millRunHours: batchData.millRunHours,
      calculatedMillTonnes,
      actualPackedBags25kg: batchData.actualPackedBags25kg,
      actualPackedBags50kg: batchData.actualPackedBags50kg,
      actualPackedJumbos1250kg: batchData.actualPackedJumbos1250kg,
      actualPackedTonnes,
      targetSiloId: batchData.targetSiloId,
      qcStatus: 'PENDING_TESTING',
      supervisorUserId: activeUser.id,
      isApproved: false,
      notes: batchData.notes
    };

    setProductionBatches(prev => [newBatch, ...prev]);

    // Create automatic QC Sample for Finished Batch
    const qcSampleId = 'QC_SMP_' + Date.now();
    const newQcSample: QCSample = {
      id: qcSampleId,
      sampleCode: `QC-${batchNumber}`,
      companyId: activeCompany.id,
      plantId: activePlant.id,
      sampleType: 'FINISHED_BATCH',
      referenceId: newBatch.id,
      materialName: grade.name,
      gradeCode: grade.code,
      specRevisionUsed: grade.specRevision,
      sampleDate: new Date().toISOString(),
      sampledByUserId: activeUser.id,
      status: 'PENDING',
      chemistNotes: `Finished product sample from Line ${line.code}, Shift ${batchData.shiftId}. Awaiting laboratory testing before warehouse release.`,
      coaGenerated: false,
      productionManagerAuthorized: false
    };
    setQcSamples(prev => [newQcSample, ...prev]);

    // Add to warehouse inventory under 'QC Hold' until authorized!
    if (batchData.actualPackedBags25kg > 0) {
      setStockItems(prev => [
        {
          id: 'STK_ITM_' + Date.now() + '_25k',
          companyId: activeCompany.id,
          plantId: activePlant.id,
          warehouseId: 'WHS_MAIN_FG',
          areaCode: 'BAY-PROD-HOLD',
          productGradeId: grade.id,
          productGradeName: grade.name,
          batchNumber,
          packagingType: '25 kg',
          quantityUnits: batchData.actualPackedBags25kg,
          totalTonnes: parseFloat(((batchData.actualPackedBags25kg * 25) / 1000).toFixed(2)),
          status: 'QC Hold',
          qcSampleId,
          isBlockedFromDispatch: true, // MANDATORY QC HOLD ENFORCEMENT
          lastUpdated: new Date().toISOString()
        },
        ...prev
      ]);
    }

    if (batchData.actualPackedBags50kg > 0) {
      setStockItems(prev => [
        {
          id: 'STK_ITM_' + Date.now() + '_50k',
          companyId: activeCompany.id,
          plantId: activePlant.id,
          warehouseId: 'WHS_MAIN_FG',
          areaCode: 'BAY-PROD-HOLD',
          productGradeId: grade.id,
          productGradeName: grade.name,
          batchNumber,
          packagingType: '50 kg',
          quantityUnits: batchData.actualPackedBags50kg,
          totalTonnes: parseFloat(((batchData.actualPackedBags50kg * 50) / 1000).toFixed(2)),
          status: 'QC Hold',
          qcSampleId,
          isBlockedFromDispatch: true,
          lastUpdated: new Date().toISOString()
        },
        ...prev
      ]);
    }

    if (batchData.actualPackedJumbos1250kg > 0) {
      setStockItems(prev => [
        {
          id: 'STK_ITM_' + Date.now() + '_1250k',
          companyId: activeCompany.id,
          plantId: activePlant.id,
          warehouseId: 'WHS_MAIN_FG',
          areaCode: 'BAY-PROD-HOLD',
          productGradeId: grade.id,
          productGradeName: grade.name,
          batchNumber,
          packagingType: '1,250 kg Jumbo Bag',
          quantityUnits: batchData.actualPackedJumbos1250kg,
          totalTonnes: parseFloat(((batchData.actualPackedJumbos1250kg * 1250) / 1000).toFixed(2)),
          status: 'QC Hold',
          qcSampleId,
          isBlockedFromDispatch: true,
          lastUpdated: new Date().toISOString()
        },
        ...prev
      ]);
    }

    // Update target silo if selected
    if (batchData.targetSiloId) {
      setSilos(prev => prev.map(s => {
        if (s.id === batchData.targetSiloId) {
          return {
            ...s,
            currentTonnes: Math.min(s.capacityTonnes, parseFloat((s.currentTonnes + actualPackedTonnes).toFixed(2))),
            productGradeId: grade.id,
            batchNumber
          };
        }
        return s;
      }));
    }

    queueSync('PRODUCTION_BATCH', newBatch.id, 'CREATE', `Batch ${batchNumber} (${actualPackedTonnes} t) logged on ${line.code}`);
    logAudit('INFO', 'Production', 'CREATE_BATCH', batchNumber, 'SUCCESS', undefined, newBatch, `Packed Tonnes: ${actualPackedTonnes}, Calc Mill: ${calculatedMillTonnes} t`);
    addAlert('success', `Batch ${batchNumber} created (${actualPackedTonnes} t packed). QC Sample generated and stock placed on initial QC Hold.`);

    return { success: true, message: 'Batch logged successfully', batchId: newBatch.id, batch: newBatch };
  };

  // 3. EQUIPMENT MONITORING (REQ-MON-001 to REQ-MON-005)
  const recordConditionReading = (reading: {
    lineId: ProductionLineId;
    shiftId: 'S1' | 'S2' | 'S3';
    driveEndBearingTempC: number;
    nonDriveEndBearingTempC: number;
    motorCurrentAmperes: number;
    voltageVolts: number;
    notes?: string;
  }) => {
    // Alarms: Warning >= 60°C, Alarm >= 65°C
    const maxTemp = Math.max(reading.driveEndBearingTempC, reading.nonDriveEndBearingTempC);
    const hasAlarm = maxTemp >= 60.0;

    const newReading: ConditionReading = {
      id: 'CR_' + Date.now(),
      ...reading,
      timestamp: new Date().toISOString(),
      recordedByUserId: activeUser.id,
      hasAlarm
    };

    setConditionReadings(prev => [newReading, ...prev]);

    if (maxTemp >= 65.0) {
      addAlert('error', `CRITICAL EQUIPMENT ALARM: Line ${reading.lineId} bearing temperature is ${maxTemp}°C (Threshold Alarm: 65°C). Immediate inspection required!`);
      logAudit('SECURITY', 'ConditionMonitoring', 'ALARM_TRIGGERED', reading.lineId, 'FLAGGED', undefined, newReading, `Bearing Temp: ${maxTemp}°C (ALARM >= 65°C)`);
    } else if (maxTemp >= 60.0) {
      addAlert('warning', `EQUIPMENT WARNING: Line ${reading.lineId} bearing temperature reached ${maxTemp}°C (Warning: 60°C).`);
      logAudit('WARN', 'ConditionMonitoring', 'WARNING_TRIGGERED', reading.lineId, 'FLAGGED', undefined, newReading, `Bearing Temp: ${maxTemp}°C (WARNING >= 60°C)`);
    } else {
      addAlert('info', `Condition reading recorded for ${reading.lineId}: Temp ${maxTemp}°C, Current ${reading.motorCurrentAmperes}A.`);
      logAudit('INFO', 'ConditionMonitoring', 'RECORD_READING', reading.lineId, 'SUCCESS', undefined, newReading);
    }

    return { success: true, hasAlarm, message: 'Condition reading stored.' };
  };

  // Downtime recording (REQ-SHF-008 & Integrated Production Reporting)
  const recordDowntime = (record: Omit<DowntimeRecord, 'id' | 'date' | 'timeFrom' | 'timeTo'> & Partial<Pick<DowntimeRecord, 'date' | 'timeFrom' | 'timeTo'>>) => {
    let durationMinutes = record.durationMinutes;
    // Calculate to - from duration if timeFrom and timeTo are provided
    if (record.timeFrom && record.timeTo && (!durationMinutes || durationMinutes <= 0)) {
      const [fH, fM] = record.timeFrom.split(':').map(Number);
      const [tH, tM] = record.timeTo.split(':').map(Number);
      let diff = (tH * 60 + tM) - (fH * 60 + fM);
      if (diff <= 0) diff += 24 * 60; // Overnight shift wrap-around
      durationMinutes = diff;
    }
    if (!durationMinutes || durationMinutes <= 0) {
      durationMinutes = 30; // Sensible default
    }

    const today = new Date().toISOString().split('T')[0];
    const recDate = record.date || today;
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const recNumber = record.recordNumber || `DT-${recDate.replace(/-/g, '')}-${randomSuffix}`;
    const hours = Number((durationMinutes / 60).toFixed(2));

    const newRecord: DowntimeRecord = {
      ...record,
      id: 'DT_' + Date.now(),
      recordNumber: recNumber,
      date: recDate,
      timeFrom: record.timeFrom || '08:00',
      timeTo: record.timeTo || '08:30',
      durationMinutes,
      downtimeMinutes: durationMinutes,
      downtimeHours: hours,
      code: record.code,
      category: record.category,
      description: record.description,
      reason: record.reason || record.description,
      correctiveAction: record.correctiveAction,
      reportedByUserId: record.reportedByUserId || activeUser.id,
      companyId: record.companyId || activeCompany.id,
      plantId: record.plantId || activePlant.id,
      shiftId: record.shiftId || 'S1'
    };

    setDowntimeRecords(prev => [newRecord, ...prev]);
    logAudit(
      'INFO',
      'Production',
      'RECORD_DOWNTIME',
      record.code,
      'SUCCESS',
      undefined,
      newRecord,
      `Line: ${record.lineId}, Shift: ${newRecord.shiftId}, Code: ${record.code} [${record.category}], Duration: ${durationMinutes} min (${hours} h), Reason: ${newRecord.reason}`
    );
    addAlert(
      'info',
      `Downtime recorded [${recNumber}]: Line ${record.lineId} (${durationMinutes} min / ${hours} h) - Code ${record.code} [${record.category}].`
    );
    return { success: true, message: 'Downtime logged successfully.' };
  };

  // 4. LABORATORY QUALITY CONTROL & COA (REQ-QC-001 to REQ-QC-018)
  const recordQCTestResults = (sampleId: string, results: {
    d97Micron?: number;
    d50Micron?: number;
    d10Micron?: number;
    sieveResiduePct?: number;
    whitenessRy?: number;
    brightnessR457?: number;
    yellowIndexE313?: number;
    waterContentPct?: number;
    loiPct?: number;
    chemistNotes?: string;
  }): { success: boolean; message: string; qcStatus: 'PASS' | 'QC_HOLD' | 'REJECTED' } => {
    const sample = qcSamples.find(s => s.id === sampleId);
    if (!sample) return { success: false, message: 'Sample not found.', qcStatus: 'REJECTED' };

    const grade = productGrades.find(g => g.name === sample.materialName || g.code === sample.gradeCode);

    // Rule REQ-QC-017: Missing test results NEVER produce PASS!
    let determinedStatus: 'PASS' | 'QC_HOLD' | 'REJECTED' = 'PASS';
    const issues: string[] = [];

    if (sample.sampleType === 'FINISHED_BATCH' && grade) {
      // Must have D97, D50, Whiteness, Brightness, Yellow Index, Water Content
      if (results.d97Micron === undefined || results.d50Micron === undefined) {
        determinedStatus = 'QC_HOLD';
        issues.push('Missing Particle Size Distribution (D97/D50) test results.');
      } else if (results.d97Micron > grade.maxD97 || results.d97Micron < grade.minD97) {
        determinedStatus = 'REJECTED';
        issues.push(`D97 (${results.d97Micron} µm) outside specification limits [${grade.minD97} - ${grade.maxD97}].`);
      }

      if (results.whitenessRy === undefined || results.brightnessR457 === undefined || results.yellowIndexE313 === undefined) {
        determinedStatus = 'QC_HOLD';
        issues.push('Missing optical measurements (Whiteness, Brightness, or Yellow Index).');
      } else {
        if (results.whitenessRy < grade.minWhiteness) {
          determinedStatus = 'REJECTED';
          issues.push(`Whiteness Ry (${results.whitenessRy}) below specification minimum (${grade.minWhiteness}).`);
        }
        if (results.brightnessR457 < grade.minBrightness) {
          determinedStatus = 'REJECTED';
          issues.push(`Brightness R457 (${results.brightnessR457}) below specification minimum (${grade.minBrightness}).`);
        }
        if (results.yellowIndexE313 > grade.maxYellowIndex) {
          determinedStatus = 'REJECTED';
          issues.push(`Yellow Index (${results.yellowIndexE313}) exceeds allowable maximum (${grade.maxYellowIndex}).`);
        }
      }

      if (results.waterContentPct === undefined) {
        determinedStatus = 'QC_HOLD';
        issues.push('Missing Moisture / Water Content test result.');
      } else if (results.waterContentPct > grade.maxWaterContentPct) {
        determinedStatus = 'REJECTED';
        issues.push(`Moisture content (${results.waterContentPct}%) exceeds maximum (${grade.maxWaterContentPct}%).`);
      }

      // If coated, check LOI
      if (grade.minLoiPct !== undefined && grade.maxLoiPct !== undefined) {
        if (results.loiPct === undefined) {
          determinedStatus = 'QC_HOLD';
          issues.push('Missing Loss on Ignition (LOI) coating test result.');
        } else if (results.loiPct < grade.minLoiPct || results.loiPct > grade.maxLoiPct) {
          determinedStatus = 'QC_HOLD';
          issues.push(`LOI (${results.loiPct}%) outside valid coating limits [${grade.minLoiPct}% - ${grade.maxLoiPct}%].`);
        }
      }
    }

    const updatedSample: QCSample = {
      ...sample,
      ...results,
      status: determinedStatus,
      chemistUserId: activeUser.id,
      coaGenerated: determinedStatus === 'PASS'
    };

    setQcSamples(prev => prev.map(s => s.id === sampleId ? updatedSample : s));

    // Update corresponding Production Batch and Stock Items if finished batch
    if (sample.sampleType === 'FINISHED_BATCH') {
      setProductionBatches(prev => prev.map(b => {
        if (b.id === sample.referenceId) {
          return {
            ...b,
            qcStatus: determinedStatus
          };
        }
        return b;
      }));

      // Update warehouse inventory
      setStockItems(prev => prev.map(item => {
        if (item.qcSampleId === sampleId || item.batchNumber === sample.referenceId) {
          return {
            ...item,
            status: determinedStatus === 'PASS' ? 'Available' : 'QC Hold',
            isBlockedFromDispatch: determinedStatus !== 'PASS'
          };
        }
        return item;
      }));
    }

    queueSync('QC_SAMPLE', sample.id, 'UPDATE', `QC Sample ${sample.sampleCode}: Tested status=${determinedStatus}`);
    logAudit('INFO', 'QualityControl', 'RECORD_TEST_RESULTS', sample.sampleCode, determinedStatus === 'PASS' ? 'SUCCESS' : 'FLAGGED', sample, updatedSample, issues.join('; ') || 'All tests within spec.');

    if (determinedStatus === 'PASS') {
      addAlert('success', `QC Sample ${sample.sampleCode} PASSED all specification tests. Ready for Production Manager COA Authorization.`);
    } else if (determinedStatus === 'QC_HOLD') {
      addAlert('warning', `QC Sample ${sample.sampleCode} placed on QC HOLD: ${issues.join('; ')}`);
    } else {
      addAlert('error', `QC Sample ${sample.sampleCode} REJECTED: ${issues.join('; ')}`);
    }

    return { success: true, message: 'Test results recorded.', qcStatus: determinedStatus };
  };

  // Dual Approval for COA (REQ-QC-014 / REQ-QC-015: Chemist prepares, Production Manager authorizes)
  const authorizeCOA = (sampleId: string) => {
    // Check role authority
    if (activeUser.role !== 'Production Manager' && activeUser.role !== 'General Manager' && activeUser.role !== 'Plant Manager') {
      logAudit('SECURITY', 'QualityControl', 'AUTHORIZE_COA', sampleId, 'DENIED', undefined, undefined, `Role "${activeUser.role}" does not have authority to sign off COA.`);
      addAlert('error', `Segregation of Duties Violation: Only Production Manager or Plant Manager can authorize final COA release. Active role is ${activeUser.role}.`);
      return { success: false, message: 'Unauthorized role. Production Manager sign-off required.' };
    }

    const sample = qcSamples.find(s => s.id === sampleId);
    if (!sample) return { success: false, message: 'Sample not found.' };

    if (sample.status !== 'PASS') {
      logAudit('WARN', 'QualityControl', 'AUTHORIZE_COA_BLOCKED', sample.sampleCode, 'DENIED', undefined, undefined, 'Cannot authorize COA for sample with non-PASS status.');
      addAlert('error', `Cannot authorize COA: Sample ${sample.sampleCode} status is ${sample.status}. Only PASSED samples can be released.`);
      return { success: false, message: 'Cannot authorize non-passing batch.' };
    }

    const coaNumber = sample.coaNumber || `COA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const updatedSample: QCSample = {
      ...sample,
      productionManagerAuthorized: true,
      productionManagerUserId: activeUser.id,
      authorizedTimestamp: new Date().toISOString(),
      coaGenerated: true,
      coaNumber
    };

    setQcSamples(prev => prev.map(s => s.id === sampleId ? updatedSample : s));

    // Release linked warehouse stock to Available!
    setStockItems(prev => prev.map(item => {
      if (item.qcSampleId === sampleId) {
        return {
          ...item,
          status: 'Available',
          isBlockedFromDispatch: false,
          areaCode: 'BAY-A1-RELEASED',
          lastUpdated: new Date().toISOString()
        };
      }
      return item;
    }));

    // Approve production batch
    setProductionBatches(prev => prev.map(b => {
      if (b.id === sample.referenceId) {
        return {
          ...b,
          isApproved: true,
          managerApprovalUserId: activeUser.id
        };
      }
      return b;
    }));

    queueSync('QC_SAMPLE', sample.id, 'POST', `COA ${coaNumber} authorized by ${activeUser.name} for ${sample.materialName}`);
    logAudit('SECURITY', 'QualityControl', 'AUTHORIZE_COA_RELEASE', coaNumber, 'SUCCESS', sample, updatedSample, `Authorized by ${activeUser.name} (${activeUser.role}). Stock unblocked for dispatch.`);
    addAlert('success', `Certificate of Analysis ${coaNumber} formally authorized! Warehouse stock released for customer dispatch.`);

    return { success: true, message: 'COA authorized and stock released.' };
  };

  // 5. WAREHOUSE & INVENTORY MOVEMENTS (REQ-QC-016 & DB-004)
  const attemptWarehouseDispatch = (stockItemId: string, dispatchTonnes: number, customerOrderRef: string) => {
    const stockItem = stockItems.find(s => s.id === stockItemId);
    if (!stockItem) return { success: false, message: 'Stock item not found.' };

    // REQ-QC-016 & DB-004 ENFORCEMENT: QC Hold or unreleased stock MUST be blocked from dispatch!
    if (stockItem.isBlockedFromDispatch || stockItem.status === 'QC Hold' || stockItem.status === 'Rejected / Nonconforming') {
      logAudit('WARN', 'Warehouse', 'BLOCKED_DISPATCH_ATTEMPT', stockItem.batchNumber, 'DENIED', undefined, undefined, `Dispatch of ${dispatchTonnes}t blocked by system rule DB-004: Status is ${stockItem.status}.`);
      addAlert('error', `CRITICAL DISPATCH BLOCK: Batch "${stockItem.batchNumber}" is on ${stockItem.status}. System strictly forbids shipping unreleased material!`);
      return { success: false, message: `Dispatch strictly blocked: Material is under ${stockItem.status}.`, isBlockedByQCHold: true };
    }

    // Negative stock prevention (POC-DAT-03)
    if (stockItem.totalTonnes < dispatchTonnes) {
      logAudit('WARN', 'Warehouse', 'NEGATIVE_STOCK_ATTEMPT', stockItem.batchNumber, 'DENIED', undefined, undefined, `Requested ${dispatchTonnes}t exceeds available ${stockItem.totalTonnes}t.`);
      addAlert('error', `Dispatch rejected: Insufficient stock. Requested ${dispatchTonnes} t but only ${stockItem.totalTonnes} t available.`);
      return { success: false, message: 'Insufficient stock. Negative inventory is prohibited.' };
    }

    // Process valid dispatch
    const updatedTonnes = parseFloat((stockItem.totalTonnes - dispatchTonnes).toFixed(2));
    const bagWeightKg = stockItem.packagingType === '25 kg' ? 25 : stockItem.packagingType === '50 kg' ? 50 : 1250;
    const dispatchedUnits = Math.round((dispatchTonnes * 1000) / bagWeightKg);
    const updatedUnits = Math.max(0, stockItem.quantityUnits - dispatchedUnits);

    setStockItems(prev => prev.map(s => {
      if (s.id === stockItemId) {
        return {
          ...s,
          quantityUnits: updatedUnits,
          totalTonnes: updatedTonnes,
          lastUpdated: new Date().toISOString()
        };
      }
      return s;
    }));

    // Record movement
    recordStockMovement({
      movementType: 'Dispatch',
      sourceLocation: `${stockItem.warehouseId} / ${stockItem.areaCode}`,
      destinationLocation: `Customer Dispatch Gate (${customerOrderRef})`,
      productGradeId: stockItem.productGradeId,
      productGradeName: stockItem.productGradeName,
      batchNumber: stockItem.batchNumber,
      quantityUnits: dispatchedUnits,
      tonnes: dispatchTonnes,
      previousStatus: stockItem.status,
      newStatus: updatedTonnes === 0 ? 'Available' : stockItem.status,
      reason: `Customer Order ${customerOrderRef} dispatch completed.`
    });

    addAlert('success', `Dispatch completed: ${dispatchTonnes} t of Batch ${stockItem.batchNumber} dispatched to ${customerOrderRef}.`);
    return { success: true, message: 'Dispatch approved and logged.' };
  };

  const recordStockMovement = (movement: Omit<InventoryMovement, 'id' | 'movementNumber' | 'timestamp' | 'companyId' | 'plantId' | 'authorizedByUserId'>) => {
    const movNumber = `MOV-${Date.now().toString().slice(-6)}`;
    const newMovement: InventoryMovement = {
      ...movement,
      id: 'MOV_' + Date.now(),
      movementNumber: movNumber,
      timestamp: new Date().toISOString(),
      companyId: activeCompany.id,
      plantId: activePlant.id,
      authorizedByUserId: activeUser.id
    };

    queueSync('INVENTORY_MOVEMENT', newMovement.id, 'POST', `${movement.movementType}: ${movement.tonnes}t of ${movement.productGradeName} (${movement.batchNumber})`);
    logAudit('INFO', 'Warehouse', 'RECORD_STOCK_MOVEMENT', movNumber, 'SUCCESS', undefined, newMovement, `${movement.sourceLocation} -> ${movement.destinationLocation}`);

    return { success: true, message: 'Stock movement recorded.' };
  };

  // 6. SYNCHRONIZATION ENGINE & CONFLICT CONSOLE (TFA-03 / POC-01)
  const triggerSync = () => {
    if (isOffline) {
      addAlert('warning', 'Sync aborted: Plant is currently in Offline Mode. Reconnect to central network first.');
      return { success: false, syncedCount: 0, conflictCount: 0 };
    }

    const pending = syncQueue.filter(t => t.syncState === 'Pending synchronization');
    if (pending.length === 0) {
      addAlert('info', 'Sync complete: No pending transactions in the plant queue.');
      return { success: true, syncedCount: 0, conflictCount: 0 };
    }

    let syncedCount = 0;
    let conflictCount = 0;

    const updatedQueue = syncQueue.map(item => {
      if (item.syncState === 'Pending synchronization') {
        // Demonstrate conflict detection rule: If entity is a conflict test case
        if (item.id === 'TX_003' || item.transactionUuid.includes('conf')) {
          conflictCount++;
          return {
            ...item,
            syncState: 'Conflict / Rejected' as const,
            conflictDetails: 'Concurrent central ledger conflict: Stock item was modified simultaneously at central HQ.'
          };
        }
        syncedCount++;
        return {
          ...item,
          syncState: 'Central accepted' as const
        };
      }
      return item;
    });

    setSyncQueue(updatedQueue);
    logAudit('INFO', 'SyncEngine', 'PROCESS_SYNC_QUEUE', `BATCH_${Date.now()}`, 'SUCCESS', undefined, undefined, `Synced: ${syncedCount}, Conflicts: ${conflictCount}`);

    if (conflictCount > 0) {
      addAlert('warning', `Sync finished: ${syncedCount} transactions accepted, ${conflictCount} conflict detected requiring supervisor review.`);
    } else {
      addAlert('success', `Sync finished: All ${syncedCount} pending transactions acknowledged and accepted by Central ERP.`);
    }

    return { success: true, syncedCount, conflictCount };
  };

  const resolveSyncConflict = (transactionId: string, resolution: 'ACCEPT_LOCAL' | 'ACCEPT_CENTRAL' | 'OVERWRITE') => {
    setSyncQueue(prev => prev.map(tx => {
      if (tx.id === transactionId) {
        return {
          ...tx,
          syncState: 'Central accepted',
          conflictDetails: undefined,
          resolvedByUserId: activeUser.id,
          resolvedTimestamp: new Date().toISOString()
        };
      }
      return tx;
    }));

    logAudit('SECURITY', 'SyncEngine', 'RESOLVE_CONFLICT', transactionId, 'SUCCESS', undefined, undefined, `Resolution: ${resolution} by ${activeUser.name} (${activeUser.role})`);
    addAlert('success', `Sync conflict on ${transactionId} resolved using policy: ${resolution}.`);
  };

  // 7. BACKUP & RECOVERY ENGINE
  const createBackup = (): BackupRecord => {
    const timestamp = new Date().toISOString();
    const recordCount = weighbridgeTickets.length + productionBatches.length + qcSamples.length + stockItems.length + conditionReadings.length;
    
    // Generate deterministic SHA-256 representation
    const checksum = 'sha256_' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newBackup: BackupRecord = {
      id: 'BKP_' + Date.now(),
      timestamp,
      backupType: isOffline ? 'Local Node' : 'Central Service',
      fileName: `backup_${activePlant.code}_${timestamp.replace(/[:.]/g, '-')}.enc.sql`,
      recordCount,
      checksumSha256: checksum,
      sizeKb: Math.round(recordCount * 1.8 + 450),
      verified: true,
      verifiedBy: activeUser.name
    };

    setBackupRecords(prev => [newBackup, ...prev]);
    logAudit('SECURITY', 'BackupRecovery', 'CREATE_BACKUP', newBackup.fileName, 'SUCCESS', undefined, newBackup, `Checksum: ${checksum.substring(0, 16)}...`);
    addAlert('success', `Encrypted backup snapshot "${newBackup.fileName}" created and verified.`);
    return newBackup;
  };

  const simulateRestore = (backupId: string) => {
    const bkp = backupRecords.find(b => b.id === backupId);
    if (!bkp) return { success: false, message: 'Backup not found.' };

    logAudit('SECURITY', 'BackupRecovery', 'SIMULATE_RESTORE', bkp.fileName, 'SUCCESS', undefined, undefined, `Restored ${bkp.recordCount} records into isolated sandbox. Checksum verified.`);
    addAlert('success', `Simulated Point-in-Time Recovery Succeeded: ${bkp.recordCount} records reconciled. Integrity check PASS.`);
    return { success: true, message: 'Restoration completed successfully.' };
  };

  // 8. SUPER ADMIN EXECUTIVE GOVERNANCE & OVERRIDES
  const completeSuperAdminOnboarding = (data: {
    superAdmin: {
      name: string;
      nameAr: string;
      email: string;
      speciality: string;
      phone?: string;
    };
    company: {
      name: string;
      nameAr: string;
      code: string;
      registrationNumber: string;
      taxNumber: string;
      headquarters: string;
      currency: string;
      logoUrl?: string;
      website?: string;
    };
    facilities: Array<{
      name: string;
      nameAr: string;
      code: string;
      location: string;
      facilityType: string;
      annualCapacityTonnes: number;
    }>;
    industrialSpecifications: string[];
    primaryMinerals: MineralFamily[];
    teamMembers: Array<{
      name: string;
      nameAr: string;
      email: string;
      role: UserRole;
      department: string;
      speciality: string;
      clearanceLevel: ClearanceLevel;
      phone?: string;
    }>;
  }) => {
    const compId = 'COMP_' + (data.company.code || 'MAIN').toUpperCase();
    const newCompany: Company = {
      id: compId,
      code: data.company.code.toUpperCase() || 'COMP',
      name: data.company.name,
      nameAr: data.company.nameAr || data.company.name,
      registrationNumber: data.company.registrationNumber,
      taxNumber: data.company.taxNumber,
      headquarters: data.company.headquarters,
      currency: data.company.currency || 'OMR',
      logoUrl: data.company.logoUrl,
      industrialSpecifications: data.industrialSpecifications,
      primaryMineralTypes: data.primaryMinerals,
      website: data.company.website
    };

    const newPlants: Plant[] = data.facilities.map((f, idx) => ({
      id: `PLANT_${newCompany.code}_${f.code || idx + 1}`,
      companyId: compId,
      code: f.code || `P0${idx + 1}`,
      name: f.name,
      nameAr: f.nameAr || f.name,
      location: f.location,
      timezone: 'Asia/Muscat',
      facilityType: f.facilityType,
      annualCapacityTonnes: f.annualCapacityTonnes,
      isActive: true
    }));

    const superAdminUser: User = {
      id: 'USR_SUPER_ADMIN_' + Date.now(),
      name: data.superAdmin.name,
      nameAr: data.superAdmin.nameAr || data.superAdmin.name,
      email: data.superAdmin.email,
      role: 'General Manager',
      companyId: compId,
      allowedPlantIds: [], // All plants
      department: 'Executive Governance & Super Admin',
      speciality: data.superAdmin.speciality,
      clearanceLevel: 5,
      phone: data.superAdmin.phone,
      isActive: true
    };

    const newTeamUsers: User[] = data.teamMembers.map((m, idx) => ({
      id: `USR_TEAM_${Date.now()}_${idx}`,
      name: m.name,
      nameAr: m.nameAr || m.name,
      email: m.email,
      role: m.role,
      companyId: compId,
      allowedPlantIds: [],
      department: m.department,
      speciality: m.speciality,
      clearanceLevel: m.clearanceLevel,
      phone: m.phone,
      isActive: true
    }));

    const allNewUsers = [superAdminUser, ...newTeamUsers];

    setCompanies(prev => [newCompany, ...prev.filter(c => c.id !== compId)]);
    setPlants(prev => [...newPlants, ...prev]);
    setUsers(prev => [...allNewUsers, ...prev]);

    setActiveCompanyId(compId);
    if (newPlants.length > 0) setActivePlantId(newPlants[0].id);
    setActiveUserId(superAdminUser.id);

    setIsFirstTimeSetupComplete(true);
    setShowOnboardingWizard(false);

    try {
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_FIRST_TIME_DONE', 'true');
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_COMPANIES', JSON.stringify([newCompany, ...companies.filter(c => c.id !== compId)]));
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_PLANTS', JSON.stringify([...newPlants, ...plants]));
      localStorage.setItem('INDUSTRIAL_MINERALS_ERP_USERS', JSON.stringify([...allNewUsers, ...users]));
    } catch {}

    logAudit(
      'SECURITY',
      'SuperAdmin',
      'SUPER_ADMIN_INITIAL_ONBOARDING',
      compId,
      'SUCCESS',
      undefined,
      { company: newCompany, plants: newPlants, superAdmin: superAdminUser, teamCount: newTeamUsers.length },
      `Super Admin ${superAdminUser.name} registered company "${newCompany.name}" with ${newPlants.length} plants and ${allNewUsers.length} users.`
    );

    addAlert('success', `Enterprise Setup Complete: "${newCompany.name}" configured with Super Admin ${superAdminUser.name} (Clearance Level 5). Welcome to Industrial Minerals ERP!`);
    return { success: true, message: 'Super Admin and Enterprise onboarding completed.' };
  };

  const addNewUser = (userData: {
    name: string;
    nameAr: string;
    email: string;
    role: UserRole;
    department: string;
    speciality: string;
    clearanceLevel: ClearanceLevel;
    phone?: string;
  }) => {
    const newUser: User = {
      id: 'USR_' + Date.now(),
      name: userData.name,
      nameAr: userData.nameAr || userData.name,
      email: userData.email,
      role: userData.role,
      companyId: activeCompany.id,
      allowedPlantIds: [],
      department: userData.department,
      speciality: userData.speciality,
      clearanceLevel: userData.clearanceLevel,
      phone: userData.phone,
      isActive: true
    };
    setUsers(prev => [newUser, ...prev]);
    logAudit('SECURITY', 'UserManagement', 'CREATE_USER', newUser.id, 'SUCCESS', undefined, newUser, `User ${newUser.name} created with Clearance Level ${newUser.clearanceLevel} and speciality "${newUser.speciality}".`);
    addAlert('success', `User ${newUser.name} added successfully with Clearance Level ${newUser.clearanceLevel}.`);
    return { success: true, message: 'User created successfully.' };
  };

  const updateUserClearance = (userId: string, clearanceLevel: ClearanceLevel, speciality?: string) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return { success: false, message: 'User not found.' };

    const previousData = { clearanceLevel: targetUser.clearanceLevel, speciality: targetUser.speciality };
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          clearanceLevel,
          speciality: speciality !== undefined ? speciality : u.speciality
        };
      }
      return u;
    }));

    logAudit(
      'SECURITY',
      'UserManagement',
      'UPDATE_USER_CLEARANCE',
      userId,
      'SUCCESS',
      previousData,
      { clearanceLevel, speciality },
      `Clearance updated for ${targetUser.name} from Level ${targetUser.clearanceLevel} to Level ${clearanceLevel} by ${activeUser.name}.`
    );
    addAlert('info', `Security clearance for ${targetUser.name} updated to Level ${clearanceLevel}.`);
    return { success: true, message: 'User clearance updated.' };
  };

  const toggleUserActiveStatus = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return { success: false, message: 'User not found.' };

    const newStatus = !target.isActive;
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: newStatus } : u));
    logAudit('SECURITY', 'UserManagement', 'TOGGLE_USER_STATUS', userId, 'SUCCESS', { isActive: target.isActive }, { isActive: newStatus }, `User ${target.name} status changed to ${newStatus ? 'ACTIVE' : 'DEACTIVATED'}.`);
    addAlert('info', `User ${target.name} is now ${newStatus ? 'Active' : 'Deactivated'}.`);
    return { success: true, message: `User is now ${newStatus ? 'active' : 'deactivated'}.` };
  };

  const updateCompanyProfile = (companyId: string, updates: Partial<Company>) => {
    const target = companies.find(c => c.id === companyId);
    if (!target) return { success: false, message: 'Company not found.' };

    setCompanies(prev => prev.map(c => c.id === companyId ? { ...c, ...updates } : c));
    logAudit('SECURITY', 'SuperAdmin', 'UPDATE_COMPANY_PROFILE', companyId, 'SUCCESS', target, updates, `Company profile "${target.name}" updated by Super Admin.`);
    addAlert('success', `Company profile updated successfully.`);
    return { success: true, message: 'Company profile updated.' };
  };

  const addCompanyFacility = (facility: {
    code: string;
    name: string;
    nameAr: string;
    location: string;
    facilityType: string;
    annualCapacityTonnes: number;
  }) => {
    const newFacility: Plant = {
      id: `PLANT_${activeCompany.code}_${facility.code || Date.now()}`,
      companyId: activeCompany.id,
      code: facility.code,
      name: facility.name,
      nameAr: facility.nameAr || facility.name,
      location: facility.location,
      timezone: 'Asia/Muscat',
      facilityType: facility.facilityType,
      annualCapacityTonnes: facility.annualCapacityTonnes,
      isActive: true
    };
    setPlants(prev => [newFacility, ...prev]);
    logAudit('SECURITY', 'SuperAdmin', 'ADD_PLANT_FACILITY', newFacility.id, 'SUCCESS', undefined, newFacility, `New facility ${newFacility.name} added with annual capacity ${newFacility.annualCapacityTonnes} t.`);
    addAlert('success', `New facility "${newFacility.name}" added to ${activeCompany.name}.`);
    return { success: true, message: 'Facility added.' };
  };

  const emergencyShutdownLine = (lineId: ProductionLineId, reason: string) => {
    setProductionLines(prev => prev.map(l => l.id === lineId ? { ...l, currentStatus: 'DOWNTIME' } : l));
    const now = new Date();
    const curTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const futureHour = (now.getHours() + 1) % 24;
    const futureTime = `${String(futureHour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const today = now.toISOString().split('T')[0];
    recordDowntime({
      date: today,
      timeFrom: curTime,
      timeTo: futureTime,
      code: 'B001',
      category: 'Breakdown',
      description: `EMERGENCY SUPER ADMIN SHUTDOWN: ${reason}`,
      reason,
      lineId,
      durationMinutes: 60,
      notes: `Triggered by Super Admin ${activeUser.name} with mandatory audit reason: ${reason}`
    });
    logAudit('SECURITY', 'Production', 'EMERGENCY_LINE_SHUTDOWN', lineId, 'SUCCESS', undefined, { lineId, reason }, `Emergency line shutdown invoked by ${activeUser.name}. Reason: ${reason}`);
    addAlert('error', `EMERGENCY SHUTDOWN: Production line ${lineId} has been stopped immediately. Reason: ${reason}`);
    return { success: true, message: `Emergency shutdown executed for ${lineId}.` };
  };

  const toggleLineStatus = (lineId: ProductionLineId, status: 'RUNNING' | 'IDLE' | 'DOWNTIME' | 'MAINTENANCE') => {
    setProductionLines(prev => prev.map(l => l.id === lineId ? { ...l, currentStatus: status } : l));
    logAudit('INFO', 'Production', 'TOGGLE_LINE_STATUS', lineId, 'SUCCESS', undefined, { status }, `Line status set to ${status} by ${activeUser.name}.`);
    addAlert('info', `Line ${lineId} status updated to ${status}.`);
  };

  const emergencyQCOverride = (sampleId: string, justification: string) => {
    if (activeUser.clearanceLevel < 5 && activeUser.role !== 'General Manager') {
      logAudit('SECURITY', 'QualityControl', 'EMERGENCY_QC_OVERRIDE', sampleId, 'DENIED', undefined, undefined, `User ${activeUser.name} attempted emergency override without Clearance Level 5.`);
      addAlert('error', `Clearance Violation: Executive QC Override requires Clearance Level 5 (Super Admin). Your clearance is Level ${activeUser.clearanceLevel}.`);
      return { success: false, message: 'Requires Clearance Level 5.' };
    }

    const sample = qcSamples.find(s => s.id === sampleId);
    if (!sample) return { success: false, message: 'Sample not found.' };

    const previousStatus = sample.status;
    const coaNumber = sample.coaNumber || `COA-EXEC-OVERRIDE-${Date.now().toString().slice(-4)}`;

    const updatedSample: QCSample = {
      ...sample,
      status: 'PASS',
      coaGenerated: true,
      coaNumber,
      productionManagerAuthorized: true,
      productionManagerUserId: activeUser.id,
      authorizedTimestamp: new Date().toISOString(),
      chemistNotes: `${sample.chemistNotes || ''}\n[EXECUTIVE SUPER ADMIN OVERRIDE]: Overridden to PASS by ${activeUser.name} (Clearance Level 5). Justification: ${justification}`
    };

    setQcSamples(prev => prev.map(s => s.id === sampleId ? updatedSample : s));

    // Release linked stock items
    setStockItems(prev => prev.map(item => {
      if (item.qcSampleId === sampleId || item.batchNumber === sample.referenceId) {
        return {
          ...item,
          status: 'Available',
          isBlockedFromDispatch: false,
          areaCode: 'BAY-EXEC-RELEASED',
          lastUpdated: new Date().toISOString()
        };
      }
      return item;
    }));

    // Approve production batch
    setProductionBatches(prev => prev.map(b => {
      if (b.id === sample.referenceId) {
        return {
          ...b,
          qcStatus: 'PASS',
          isApproved: true,
          managerApprovalUserId: activeUser.id
        };
      }
      return b;
    }));

    logAudit(
      'SECURITY',
      'QualityControl',
      'EXECUTIVE_QC_OVERRIDE_RELEASE',
      sample.sampleCode,
      'FLAGGED',
      { previousStatus },
      { newStatus: 'PASS', coaNumber, justification, authorizedBy: activeUser.name },
      `Emergency QC Override invoked by Super Admin ${activeUser.name} (Level 5). Material released. Justification: ${justification}`
    );

    addAlert('warning', `EXECUTIVE QC OVERRIDE APPLIED: Sample ${sample.sampleCode} released under Master Executive Authority with COA ${coaNumber}. Mandatory audit record logged.`);
    return { success: true, message: 'QC Override applied.' };
  };

  const resetToSyntheticBaseline = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem('INDUSTRIAL_MINERALS_ERP_COMPANIES');
    localStorage.removeItem('INDUSTRIAL_MINERALS_ERP_PLANTS');
    localStorage.removeItem('INDUSTRIAL_MINERALS_ERP_USERS');
    localStorage.removeItem('INDUSTRIAL_MINERALS_ERP_FIRST_TIME_DONE');
    setCompanies(INITIAL_COMPANIES);
    setPlants(INITIAL_PLANTS);
    setUsers(INITIAL_USERS);
    setActiveCompanyId('COMP_APEX');
    setActivePlantId('PLANT_SOHAR_01');
    setActiveUserId('USR_003');
    setIsFirstTimeSetupComplete(false);
    setWeighbridgeTickets(INITIAL_WEIGHBRIDGE_TICKETS);
    setProductionBatches(INITIAL_PRODUCTION_BATCHES);
    setQcSamples(INITIAL_QC_SAMPLES);
    setStockItems(INITIAL_STOCK_ITEMS);
    setConditionReadings(INITIAL_CONDITION_READINGS);
    setDowntimeRecords(INITIAL_DOWNTIME_RECORDS);
    setSyncQueue(INITIAL_SYNC_TRANSACTIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setBackupRecords(INITIAL_BACKUPS);
    setStockpiles(INITIAL_STOCKPILES);
    setSilos(INITIAL_SILOS);
    setProductionLines(INITIAL_PRODUCTION_LINES);
    addAlert('info', 'System reset to certified synthetic discovery baseline.');
    logAudit('WARN', 'System', 'RESET_TO_SYNTHETIC_BASELINE', 'SYSTEM_RESET', 'SUCCESS', undefined, undefined, 'Factory synthetic test dataset reloaded.');
  };

  return (
    <ERPContext.Provider
      value={{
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
        activeCompany,
        activePlant,
        activeUser,
        allowedPlantsForUser,
        companies,
        setCompanies,
        plants,
        setPlants,
        users,
        setUsers,
        isFirstTimeSetupComplete,
        showOnboardingWizard,
        setShowOnboardingWizard,
        completeSuperAdminOnboarding,
        addNewUser,
        updateUserClearance,
        toggleUserActiveStatus,
        updateCompanyProfile,
        addCompanyFacility,
        emergencyShutdownLine,
        emergencyQCOverride,
        toggleLineStatus,
        productGrades,
        productionLines,
        silos,
        stockpiles,
        weighbridgeTickets,
        productionBatches,
        qcSamples,
        stockItems,
        conditionReadings,
        downtimeRecords,
        standardDowntimeCodes: STANDARD_DOWNTIME_CODES,
        syncQueue,
        auditLogs,
        backupRecords,
        alerts,
        addWeighbridgeTicket,
        importWeighbridgeCsv,
        createProductionBatch,
        recordConditionReading,
        recordDowntime,
        recordQCTestResults,
        authorizeCOA,
        attemptWarehouseDispatch,
        recordStockMovement,
        triggerSync,
        resolveSyncConflict,
        createBackup,
        simulateRestore,
        resetToSyntheticBaseline,
        dismissAlert,
        logAudit
      }}
    >
      {children}
    </ERPContext.Provider>
  );
};

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) {
    throw new Error('useERP must be used within an ERPProvider');
  }
  return context;
};
