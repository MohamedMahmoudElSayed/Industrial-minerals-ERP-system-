/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * INDUSTRIAL MINERALS MANUFACTURING ERP - TYPE DEFINITIONS
 * Authoritative schemas for multi-company, multi-plant operations,
 * traceability, laboratory quality control, inventory, and offline synchronization.
 */

export type Language = 'en' | 'ar';

export type UserRole =
  | 'General Manager'
  | 'Plant Manager'
  | 'Production Manager'
  | 'Production Engineer'
  | 'Shift Supervisor'
  | 'QC / Laboratory Manager'
  | 'QC Chemist'
  | 'Warehouse Supervisor'
  | 'Warehouse Staff'
  | 'Purchasing / Procurement'
  | 'Maintenance Supervisor'
  | 'Maintenance Engineer'
  | 'Maintenance Technician'
  | 'Accounting / Finance Manager'
  | 'HR / Administration Manager'
  | 'Sales Manager'
  | 'Logistics Personnel'
  | 'Security Personnel'
  | 'System Administrator';

export type ClearanceLevel = 1 | 2 | 3 | 4 | 5;

export interface User {
  id: string;
  name: string;
  nameAr: string;
  email: string;
  role: UserRole;
  companyId: string;
  allowedPlantIds: string[]; // empty means all plants in authorized company
  department: string;
  speciality?: string;
  clearanceLevel: ClearanceLevel;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
}

export interface Company {
  id: string;
  code: string;
  name: string;
  nameAr: string;
  registrationNumber: string;
  taxNumber: string;
  headquarters: string;
  currency: string;
  logoUrl?: string;
  industrialSpecifications?: string[];
  primaryMineralTypes?: MineralFamily[];
  website?: string;
}

export interface Plant {
  id: string;
  companyId: string;
  code: string;
  name: string;
  nameAr: string;
  location: string;
  timezone: string;
  facilityType?: string;
  annualCapacityTonnes?: number;
  isActive: boolean;
}

export type MineralFamily =
  | 'Ground Calcium Carbonate (GCC)'
  | 'Coated Calcium Carbonate'
  | 'Gypsum'
  | 'Talc'
  | 'Silica sand'
  | 'Other';

export interface ProductGrade {
  id: string;
  code: string;
  name: string;
  mineralFamily: MineralFamily;
  nominalSizeMicron: number; // e.g. 8, 10, 15, 20, 25, 45, 75, 100, 200, 300
  compatibleProductionLines: string[]; // line IDs
  specRevision: string;
  minD97: number;
  maxD97: number;
  minD50: number;
  maxD50: number;
  minWhiteness: number;
  minBrightness: number;
  maxYellowIndex: number;
  maxWaterContentPct: number;
  minLoiPct?: number;
  maxLoiPct?: number;
}

export type PackagingType = '25 kg' | '50 kg' | '1,250 kg Jumbo Bag' | 'Bulk Silo Truck';

export interface WeighbridgeTicket {
  id: string;
  ticketNumber: string;
  companyId: string;
  plantId: string;
  timestamp: string;
  vehicleRegistration: string;
  driverName: string;
  supplierId: string;
  supplierName: string;
  materialType: MineralFamily;
  poReference: string;
  supplierDeliveryNote: string;
  supplierWeightTonnes: number;
  grossWeightTonnes: number;
  tareWeightTonnes: number;
  netWeightTonnes: number; // computed: gross - tare
  weightDiscrepancyTonnes: number; // netWeight - supplierWeight
  targetStockpileId: string;
  operatorId: string;
  status: 'PENDING_QC' | 'ACCEPTED' | 'QC_HOLD' | 'REJECTED';
  reconciliationNotes?: string;
}

export interface Stockpile {
  id: string;
  companyId: string;
  plantId: string;
  code: string;
  name: string;
  mineralFamily: MineralFamily;
  currentWeighbridgeTonnes: number;
  loaderBucketCount: number;
  bucketToTonneFactor: number; // e.g. 2.4 tonnes per loader bucket
  estimatedBucketTonnes: number; // loaderBucketCount * bucketToTonneFactor
  lastSurveyDate: string;
}

export type ProductionLineId = 'LINE_CRUSHER' | 'LINE_RAYMOND' | 'LINE_VERTICAL' | 'LINE_BALL' | 'LINE_COATING';

export interface ProductionLine {
  id: ProductionLineId;
  code: string;
  name: string;
  nameAr: string;
  plantId: string;
  lineType: 'Crushing' | 'Milling' | 'Coating';
  ratedCapacityTonnesPerHour: number;
  ratedPowerKw: number;
  operatingRangeMicron: string;
  currentStatus: 'RUNNING' | 'IDLE' | 'DOWNTIME' | 'MAINTENANCE';
  activeBatchId?: string;
}

export interface Silo {
  id: string;
  code: string;
  name: string;
  plantId: string;
  siloType: 'Process' | 'Storage';
  associatedLineId?: ProductionLineId;
  capacityTonnes: number;
  currentTonnes: number;
  productGradeId?: string;
  batchNumber?: string;
}

export type ShiftId = 'S1' | 'S2' | 'S3';

export interface ShiftDefinition {
  id: ShiftId;
  name: string;
  nameAr: string;
  timeRange: string; // S1: 06:00-14:00, S2: 14:00-22:00, S3: 22:00-06:00 next day
  isOvernight: boolean;
}

export type DowntimeCategory = 'Planned' | 'Breakdown' | 'Process' | 'Labor' | 'Quality' | 'External';

export interface DowntimeCodeDefinition {
  code: string;
  category: DowntimeCategory;
  description: string;
  descriptionAr: string;
}

export interface DowntimeRecord {
  id: string;
  recordNumber?: string;
  companyId?: string;
  plantId?: string;
  lineId: ProductionLineId;
  shiftId?: ShiftId;
  date: string; // YYYY-MM-DD
  timeFrom: string; // HH:mm
  timeTo: string; // HH:mm
  durationMinutes: number; // to - from (in minutes)
  downtimeMinutes?: number; // to - from
  downtimeHours?: number; // durationMinutes / 60
  code: string; // e.g. A001, B001, C001, etc.
  category: DowntimeCategory;
  description: string;
  reason?: string;
  correctiveAction?: string;
  reportedByUserId?: string;
  notes?: string;
}

export interface ConditionReading {
  id: string;
  lineId: ProductionLineId;
  timestamp: string;
  shiftId: ShiftId;
  driveEndBearingTempC: number; // Alert: Warning >= 60, Alarm >= 65
  nonDriveEndBearingTempC: number;
  motorCurrentAmperes: number;
  voltageVolts: number;
  recordedByUserId: string;
  hasAlarm: boolean;
  notes?: string;
}

export interface ProductionBatch {
  id: string;
  batchNumber: string;
  productionOrderNumber: string;
  companyId: string;
  plantId: string;
  lineId: ProductionLineId;
  sourceStockpileId?: string;
  sourceFeedBatchId?: string; // used for shared coating to prevent double counting!
  productGradeId: string;
  productGradeName: string;
  shiftId: ShiftId;
  productionDate: string;
  millRunHours: number;
  calculatedMillTonnes: number; // millRunHours * rated capacity
  actualPackedBags25kg: number;
  actualPackedBags50kg: number;
  actualPackedJumbos1250kg: number;
  actualPackedTonnes: number; // exact sum: (bags25*25 + bags50*50 + bags1250*1250)/1000
  targetSiloId?: string;
  qcStatus: 'PENDING_TESTING' | 'PASS' | 'QC_HOLD' | 'REJECTED';
  supervisorUserId: string;
  engineerReviewUserId?: string;
  managerApprovalUserId?: string;
  isApproved: boolean;
  notes?: string;
}

export interface QCSample {
  id: string;
  sampleCode: string;
  companyId: string;
  plantId: string;
  sampleType: 'INCOMING_RAW_MATERIAL' | 'PROCESS_SAMPLE' | 'FINISHED_BATCH' | 'PRE_SHIPMENT';
  referenceId: string; // weighbridgeTicketId, productionBatchId, or shipmentId
  materialName: string;
  gradeCode: string;
  specRevisionUsed: string;
  sampleDate: string;
  sampledByUserId: string;
  status: 'PENDING' | 'TESTED' | 'PASS' | 'QC_HOLD' | 'REJECTED';
  d97Micron?: number;
  d50Micron?: number;
  d10Micron?: number;
  sieveResiduePct?: number; // e.g. % on 45 micron sieve
  sieveSizeMicron?: number;
  whitenessRy?: number; // strictly distinct from brightness!
  brightnessR457?: number;
  yellowIndexE313?: number;
  waterContentPct?: number; // strictly distinct from LOI!
  loiPct?: number; // Loss on Ignition
  chemistNotes?: string;
  chemistUserId?: string;
  coaGenerated: boolean;
  coaNumber?: string;
  productionManagerAuthorized: boolean;
  productionManagerUserId?: string;
  authorizedTimestamp?: string;
}

export type InventoryStatus =
  | 'Available'
  | 'Reserved'
  | 'QC Hold'
  | 'Rejected / Nonconforming'
  | 'Damaged'
  | 'WIP';

export interface StockItem {
  id: string;
  companyId: string;
  plantId: string;
  warehouseId: string;
  areaCode: string;
  productGradeId: string;
  productGradeName: string;
  batchNumber: string;
  packagingType: PackagingType;
  quantityUnits: number;
  totalTonnes: number;
  status: InventoryStatus;
  qcSampleId?: string;
  isBlockedFromDispatch: boolean;
  lastUpdated: string;
}

export type MovementType =
  | 'Purchase receipt'
  | 'Stockpile transfer'
  | 'Production consumption'
  | 'Production output'
  | 'Process transfer'
  | 'Warehouse receipt'
  | 'Warehouse relocation'
  | 'Reservation'
  | 'Dispatch'
  | 'Return'
  | 'Adjustment'
  | 'Rejection and disposal';

export interface InventoryMovement {
  id: string;
  movementNumber: string;
  timestamp: string;
  companyId: string;
  plantId: string;
  movementType: MovementType;
  sourceLocation: string;
  destinationLocation: string;
  productGradeId: string;
  productGradeName: string;
  batchNumber: string;
  quantityUnits: number;
  tonnes: number;
  previousStatus: InventoryStatus;
  newStatus: InventoryStatus;
  authorizedByUserId: string;
  reason: string;
}

export type SyncState =
  | 'Draft'
  | 'Locally validated'
  | 'Pending synchronization'
  | 'Synchronizing'
  | 'Central accepted'
  | 'Conflict / Rejected';

export interface SyncTransaction {
  id: string;
  transactionUuid: string;
  plantId: string;
  companyId: string;
  entityType: 'WEIGHBRIDGE' | 'PRODUCTION_BATCH' | 'QC_SAMPLE' | 'INVENTORY_MOVEMENT';
  entityId: string;
  action: 'CREATE' | 'UPDATE' | 'POST';
  localTimestamp: string;
  syncState: SyncState;
  retryCount: number;
  payloadSummary: string;
  conflictDetails?: string;
  resolvedByUserId?: string;
  resolvedTimestamp?: string;
}

export type AuditSeverity = 'INFO' | 'WARN' | 'ERROR' | 'SECURITY';

export interface AuditLogEntry {
  id: string;
  timestampUtc: string;
  severity: AuditSeverity;
  eventId: string;
  moduleName: string;
  operation: string;
  userId: string;
  userRole: UserRole;
  plantId: string;
  companyId: string;
  recordRef: string;
  correlationId: string;
  previousValueJson?: string;
  newValueJson?: string;
  outcome: 'SUCCESS' | 'DENIED' | 'FLAGGED';
  diagnostics?: string;
}

export interface BackupRecord {
  id: string;
  timestamp: string;
  backupType: 'Local Node' | 'Central Service' | 'Pre-Migration Snapshot';
  fileName: string;
  recordCount: number;
  checksumSha256: string;
  sizeKb: number;
  verified: boolean;
  verifiedBy: string;
}
