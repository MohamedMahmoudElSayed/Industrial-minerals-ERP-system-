/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SYNTHETIC BASELINE DATASET (POC-00 COMPLIANT)
 * Authoritative initial data representing multi-company industrial minerals operations.
 */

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
  SyncTransaction,
  AuditLogEntry,
  BackupRecord,
  DowntimeRecord
} from '../types/erp';

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'COMP_APEX',
    code: 'AIMC',
    name: 'Apex Industrial Minerals Corp',
    nameAr: 'شركة أبيكس للمعادن الصناعية',
    registrationNumber: 'CR-9048123-OM',
    taxNumber: 'OM-TAX-772190',
    headquarters: 'Sohar Freezone, Muscat, Oman',
    currency: 'OMR',
    logoUrl: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=120&q=80',
    industrialSpecifications: [
      'ISO 13320:2020 Laser Diffraction PSD Standard',
      'ASTM E313-20 Whiteness & Yellow Index Verification',
      'DIN 53163 Pigment Photometric Brightness (Ry)',
      'ISO 787-2 General Test Methods for Pigments (105°C Moisture)',
      'ASTM D280 Stearic Acid Active Coating Surface LOI (0.85% - 1.15%)'
    ],
    primaryMineralTypes: [
      'Ground Calcium Carbonate (GCC)',
      'Coated Calcium Carbonate',
      'Gypsum',
      'Talc',
      'Silica sand'
    ],
    website: 'https://apexminerals.com'
  },
  {
    id: 'COMP_GULF',
    code: 'GMPL',
    name: 'Gulf Mineral Processing Ltd',
    nameAr: 'شركة الخليج لمعالجة المعادن المحدودة',
    registrationNumber: 'CR-1049281-SA',
    taxNumber: 'SA-TAX-889123',
    headquarters: 'Royal Commission, Yanbu, KSA',
    currency: 'SAR',
    logoUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=120&q=80',
    industrialSpecifications: [
      'ISO 13320:2020 Laser Diffraction PSD Standard',
      'API Spec 13A Drilling Fluids Heavy Barite & Calcium Carbonate',
      'ASTM C110 Quicklime & Hydrated Lime Testing'
    ],
    primaryMineralTypes: [
      'Ground Calcium Carbonate (GCC)',
      'Talc',
      'Silica sand'
    ],
    website: 'https://gulfminerals.sa'
  }
];

export const INITIAL_PLANTS: Plant[] = [
  {
    id: 'PLANT_SOHAR_01',
    companyId: 'COMP_APEX',
    code: 'P01-SOHAR',
    name: 'Plant 01 - Sohar Mineral Complex',
    nameAr: 'المصنع 01 - مجمع صحار للمعادن',
    location: 'Sohar Industrial Estate, Phase 5',
    timezone: 'Asia/Muscat (UTC+4)',
    facilityType: 'Ultrafine Micronizing & Continuous Coating',
    annualCapacityTonnes: 120000,
    isActive: true
  },
  {
    id: 'PLANT_YANBU_02',
    companyId: 'COMP_GULF',
    code: 'P02-YANBU',
    name: 'Plant 02 - Yanbu Heavy Grinding Facility',
    nameAr: 'المصنع 02 - منشأة ينبع للطحن الثقيل',
    location: 'Yanbu Industrial City, Light Sector',
    timezone: 'Asia/Riyadh (UTC+3)',
    facilityType: 'Heavy Ball Milling & Classification',
    annualCapacityTonnes: 180000,
    isActive: true
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'USR_001',
    name: 'Tariq Al-Busaidi',
    nameAr: 'طارق البوسعيدي',
    email: 'tariq.gm@apexminerals.com',
    role: 'General Manager',
    companyId: 'COMP_APEX',
    allowedPlantIds: [], // All plants
    department: 'Executive Management',
    speciality: 'Industrial Minerals Strategy & Mining Governance',
    clearanceLevel: 5,
    phone: '+968 9123 4567',
    isActive: true
  },
  {
    id: 'USR_002',
    name: 'Eng. Khalid Al-Mamari',
    nameAr: 'م. خالد المعمري',
    email: 'khalid.plantmgr@apexminerals.com',
    role: 'Plant Manager',
    companyId: 'COMP_APEX',
    allowedPlantIds: ['PLANT_SOHAR_01'],
    department: 'Plant Operations',
    speciality: 'Crushing Circuits & Continuous Plant Operations',
    clearanceLevel: 4,
    phone: '+968 9234 5678',
    isActive: true
  },
  {
    id: 'USR_003',
    name: 'Salim Al-Harthy',
    nameAr: 'سالم الحارثي',
    email: 'salim.prodmgr@apexminerals.com',
    role: 'Production Manager',
    companyId: 'COMP_APEX',
    allowedPlantIds: ['PLANT_SOHAR_01'],
    department: 'Production',
    speciality: 'Raymond & Vertical Roller Mill Optimization',
    clearanceLevel: 4,
    phone: '+968 9345 6789',
    isActive: true
  },
  {
    id: 'USR_004',
    name: 'Ahmad Al-Farisi',
    nameAr: 'أحمد الفارسي',
    email: 'ahmad.prodeng@apexminerals.com',
    role: 'Production Engineer',
    companyId: 'COMP_APEX',
    allowedPlantIds: ['PLANT_SOHAR_01'],
    department: 'Production Engineering',
    speciality: 'Air Classifier RPM & Dynamic Particle Separation',
    clearanceLevel: 3,
    phone: '+968 9456 7890',
    isActive: true
  },
  {
    id: 'USR_005',
    name: 'Mazin Al-Hinai',
    nameAr: 'مازن الهنائي',
    email: 'mazin.shift@apexminerals.com',
    role: 'Shift Supervisor',
    companyId: 'COMP_APEX',
    allowedPlantIds: ['PLANT_SOHAR_01'],
    department: 'Plant Floor',
    speciality: 'Continuous Shift Execution & Bag Packing Line Balancing',
    clearanceLevel: 2,
    phone: '+968 9567 8901',
    isActive: true
  },
  {
    id: 'USR_006',
    name: 'Dr. Fatima Al-Balushi',
    nameAr: 'د. فاطمة البلوشية',
    email: 'fatima.qcmgr@apexminerals.com',
    role: 'QC / Laboratory Manager',
    companyId: 'COMP_APEX',
    allowedPlantIds: ['PLANT_SOHAR_01'],
    department: 'Quality Assurance & QC',
    speciality: 'Mineralogy, XRD/XRF & Laser Diffraction Metrology',
    clearanceLevel: 4,
    phone: '+968 9678 9012',
    isActive: true
  },
  {
    id: 'USR_007',
    name: 'Omar Al-Jabri',
    nameAr: 'عمر الجابري',
    email: 'omar.chemist@apexminerals.com',
    role: 'QC Chemist',
    companyId: 'COMP_APEX',
    allowedPlantIds: ['PLANT_SOHAR_01'],
    department: 'Laboratory',
    speciality: 'Malvern Mastersizer & Stearic Acid LOI Wet Chemistry',
    clearanceLevel: 3,
    phone: '+968 9789 0123',
    isActive: true
  },
  {
    id: 'USR_008',
    name: 'Hamza Al-Washahi',
    nameAr: 'حمزة الوشاحي',
    email: 'hamza.warehouse@apexminerals.com',
    role: 'Warehouse Supervisor',
    companyId: 'COMP_APEX',
    allowedPlantIds: ['PLANT_SOHAR_01'],
    department: 'Warehouse & Logistics',
    speciality: 'FIFO Pallet Management & Barcode Serialization',
    clearanceLevel: 2,
    phone: '+968 9890 1234',
    isActive: true
  },
  {
    id: 'USR_009',
    name: 'Nasser Al-Subhi',
    nameAr: 'ناصر الصبحي',
    email: 'nasser.finance@apexminerals.com',
    role: 'Accounting / Finance Manager',
    companyId: 'COMP_APEX',
    allowedPlantIds: [],
    department: 'Finance & Accounting',
    speciality: 'Mineral Extraction Costing & Multi-Ledger Reconciliation',
    clearanceLevel: 4,
    phone: '+968 9901 2345',
    isActive: true
  },
  {
    id: 'USR_010',
    name: 'Fahad Al-Zahrani',
    nameAr: 'فهد الزهراني',
    email: 'fahad.plantmgr@gulfminerals.sa',
    role: 'Plant Manager',
    companyId: 'COMP_GULF',
    allowedPlantIds: ['PLANT_YANBU_02'],
    department: 'Plant Operations',
    speciality: 'Ball Mill Closed-Circuit Grinding Systems',
    clearanceLevel: 4,
    phone: '+966 50 123 4567',
    isActive: true
  },
  {
    id: 'USR_ADMIN',
    name: 'System Admin (Super Governance)',
    nameAr: 'المدير العام للنظام (الحوكمة الفائقة)',
    email: 'sysadmin@apexminerals.com',
    role: 'System Administrator',
    companyId: 'COMP_APEX',
    allowedPlantIds: [],
    department: 'Executive Governance & Technology',
    speciality: 'Enterprise Architecture, RBAC & Offline Synchronizer',
    clearanceLevel: 5,
    phone: '+968 9000 0001',
    isActive: true
  }
];

export const INITIAL_PRODUCT_GRADES: ProductGrade[] = [
  {
    id: 'GRD_GCC_10',
    code: 'GCC-10U',
    name: 'Ground Calcium Carbonate 10 Micron',
    mineralFamily: 'Ground Calcium Carbonate (GCC)',
    nominalSizeMicron: 10,
    compatibleProductionLines: ['LINE_VERTICAL', 'LINE_BALL'],
    specRevision: 'REV-2026.04',
    minD97: 9.2,
    maxD97: 10.8,
    minD50: 2.1,
    maxD50: 2.6,
    minWhiteness: 96.5,
    minBrightness: 95.0,
    maxYellowIndex: 1.2,
    maxWaterContentPct: 0.20
  },
  {
    id: 'GRD_GCC_20',
    code: 'GCC-20U',
    name: 'Ground Calcium Carbonate 20 Micron',
    mineralFamily: 'Ground Calcium Carbonate (GCC)',
    nominalSizeMicron: 20,
    compatibleProductionLines: ['LINE_RAYMOND', 'LINE_VERTICAL', 'LINE_BALL'],
    specRevision: 'REV-2026.02',
    minD97: 18.5,
    maxD97: 21.5,
    minD50: 4.5,
    maxD50: 5.5,
    minWhiteness: 95.0,
    minBrightness: 93.5,
    maxYellowIndex: 1.5,
    maxWaterContentPct: 0.25
  },
  {
    id: 'GRD_COATED_15',
    code: 'COAT-15U',
    name: 'Stearic Acid Coated CaCO3 15 Micron',
    mineralFamily: 'Coated Calcium Carbonate',
    nominalSizeMicron: 15,
    compatibleProductionLines: ['LINE_COATING'],
    specRevision: 'REV-2026.03',
    minD97: 14.0,
    maxD97: 16.0,
    minD50: 3.2,
    maxD50: 4.0,
    minWhiteness: 96.0,
    minBrightness: 94.5,
    maxYellowIndex: 1.3,
    maxWaterContentPct: 0.15,
    minLoiPct: 0.85,
    maxLoiPct: 1.15
  },
  {
    id: 'GRD_GYPSUM_45',
    code: 'GYP-45U',
    name: 'Industrial Gypsum Powder 45 Micron',
    mineralFamily: 'Gypsum',
    nominalSizeMicron: 45,
    compatibleProductionLines: ['LINE_RAYMOND'],
    specRevision: 'REV-2026.01',
    minD97: 42.0,
    maxD97: 48.0,
    minD50: 12.0,
    maxD50: 16.0,
    minWhiteness: 91.0,
    minBrightness: 89.0,
    maxYellowIndex: 2.5,
    maxWaterContentPct: 0.50
  },
  {
    id: 'GRD_TALC_12',
    code: 'TALC-12U',
    name: 'Micronized Talc Powder 12 Micron',
    mineralFamily: 'Talc',
    nominalSizeMicron: 12,
    compatibleProductionLines: ['LINE_VERTICAL', 'LINE_BALL'],
    specRevision: 'REV-2026.01',
    minD97: 11.0,
    maxD97: 13.0,
    minD50: 2.8,
    maxD50: 3.6,
    minWhiteness: 94.0,
    minBrightness: 92.0,
    maxYellowIndex: 1.8,
    maxWaterContentPct: 0.30
  },
  {
    id: 'GRD_SILICA_150',
    code: 'SIL-150U',
    name: 'Refractory Silica Sand 150 Micron',
    mineralFamily: 'Silica sand',
    nominalSizeMicron: 150,
    compatibleProductionLines: ['LINE_RAYMOND'],
    specRevision: 'REV-2026.01',
    minD97: 140.0,
    maxD97: 165.0,
    minD50: 75.0,
    maxD50: 95.0,
    minWhiteness: 88.0,
    minBrightness: 86.0,
    maxYellowIndex: 3.0,
    maxWaterContentPct: 0.10
  }
];

export const INITIAL_PRODUCTION_LINES: ProductionLine[] = [
  {
    id: 'LINE_CRUSHER',
    code: 'CRUSH-01',
    name: 'Primary & Secondary Crusher (Jaw + Hammer in Series)',
    nameAr: 'الكسارة الأولية والثانوية (فكية + مطرقية بالتوالي)',
    plantId: 'PLANT_SOHAR_01',
    lineType: 'Crushing',
    ratedCapacityTonnesPerHour: 15.0,
    ratedPowerKw: 160.0,
    operatingRangeMicron: '0 - 10,000 µm (Aggregate to Grinding Feed)',
    currentStatus: 'RUNNING'
  },
  {
    id: 'LINE_RAYMOND',
    code: 'MILL-RAY-01',
    name: 'Raymond Mill 3-Roll Line',
    nameAr: 'خط مطحنة ريموند 3 درافيل',
    plantId: 'PLANT_SOHAR_01',
    lineType: 'Milling',
    ratedCapacityTonnesPerHour: 5.0,
    ratedPowerKw: 120.0,
    operatingRangeMicron: '45 - 300 µm',
    currentStatus: 'RUNNING',
    activeBatchId: 'BAT-2026-0891'
  },
  {
    id: 'LINE_VERTICAL',
    code: 'MILL-VERT-02',
    name: 'Vertical Roller Mill 32-Roll Ultrafine Line',
    nameAr: 'خط المطحنة الرأسية 32 درفيل للمساحيق فائقة النعومة',
    plantId: 'PLANT_SOHAR_01',
    lineType: 'Milling',
    ratedCapacityTonnesPerHour: 5.0,
    ratedPowerKw: 200.0,
    operatingRangeMicron: '8 - 45 µm',
    currentStatus: 'RUNNING',
    activeBatchId: 'BAT-2026-0892'
  },
  {
    id: 'LINE_BALL',
    code: 'MILL-BALL-03',
    name: 'Continuous Ball Mill & Classifier Line',
    nameAr: 'خط المطحنة الكروية المستمرة مع المصنف الهوائي',
    plantId: 'PLANT_SOHAR_01',
    lineType: 'Milling',
    ratedCapacityTonnesPerHour: 5.0,
    ratedPowerKw: 450.0,
    operatingRangeMicron: '5 - 45 µm',
    currentStatus: 'IDLE'
  },
  {
    id: 'LINE_COATING',
    code: 'COAT-MILL-04',
    name: 'Shared Downstream Continuous Coating Mill Line',
    nameAr: 'خط مطحنة التغطية المستمرة المشتركة (المعالجة بحمض الستياريك)',
    plantId: 'PLANT_SOHAR_01',
    lineType: 'Coating',
    ratedCapacityTonnesPerHour: 5.0,
    ratedPowerKw: 100.0,
    operatingRangeMicron: '8 - 45 µm',
    currentStatus: 'RUNNING',
    activeBatchId: 'BAT-2026-0893'
  }
];

export const INITIAL_SILOS: Silo[] = [
  // Process silos
  { id: 'SILO_CRUSH_01', code: 'PS-CRUSH-01', name: 'Crusher Discharge Surge Silo', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_CRUSHER', capacityTonnes: 80, currentTonnes: 62 },
  { id: 'SILO_RAY_01', code: 'PS-RAY-01', name: 'Raymond Feed Buffer Silo A', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_RAYMOND', capacityTonnes: 60, currentTonnes: 45 },
  { id: 'SILO_RAY_02', code: 'PS-RAY-02', name: 'Raymond Feed Buffer Silo B', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_RAYMOND', capacityTonnes: 60, currentTonnes: 38 },
  { id: 'SILO_VERT_01', code: 'PS-VERT-01', name: 'Vertical Mill Feed Silo A', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_VERTICAL', capacityTonnes: 75, currentTonnes: 54 },
  { id: 'SILO_VERT_02', code: 'PS-VERT-02', name: 'Vertical Mill Feed Silo B', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_VERTICAL', capacityTonnes: 75, currentTonnes: 48 },
  { id: 'SILO_BALL_01', code: 'PS-BALL-01', name: 'Ball Mill Feed Silo 1', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_BALL', capacityTonnes: 100, currentTonnes: 82 },
  { id: 'SILO_BALL_02', code: 'PS-BALL-02', name: 'Ball Mill Feed Silo 2', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_BALL', capacityTonnes: 100, currentTonnes: 70 },
  { id: 'SILO_COAT_01', code: 'PS-COAT-01', name: 'Coating Line Feed Buffer Silo', plantId: 'PLANT_SOHAR_01', siloType: 'Process', associatedLineId: 'LINE_COATING', capacityTonnes: 50, currentTonnes: 32 },
  
  // 8 Storage Silos (nominally 50 tonnes each per SRS)
  { id: 'SILO_STOR_01', code: 'SS-01', name: 'Storage Silo #1 (GCC 10U Bulk)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 44.5, productGradeId: 'GRD_GCC_10' },
  { id: 'SILO_STOR_02', code: 'SS-02', name: 'Storage Silo #2 (GCC 10U Bulk)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 38.0, productGradeId: 'GRD_GCC_10' },
  { id: 'SILO_STOR_03', code: 'SS-03', name: 'Storage Silo #3 (GCC 20U Bulk)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 49.0, productGradeId: 'GRD_GCC_20' },
  { id: 'SILO_STOR_04', code: 'SS-04', name: 'Storage Silo #4 (GCC 20U Bulk)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 12.5, productGradeId: 'GRD_GCC_20' },
  { id: 'SILO_STOR_05', code: 'SS-05', name: 'Storage Silo #5 (Coated 15U Bulk)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 41.2, productGradeId: 'GRD_COATED_15' },
  { id: 'SILO_STOR_06', code: 'SS-06', name: 'Storage Silo #6 (Gypsum 45U Bulk)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 46.8, productGradeId: 'GRD_GYPSUM_45' },
  { id: 'SILO_STOR_07', code: 'SS-07', name: 'Storage Silo #7 (Talc 12U Bulk)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 28.4, productGradeId: 'GRD_TALC_12' },
  { id: 'SILO_STOR_08', code: 'SS-08', name: 'Storage Silo #8 (Unallocated / Empty)', plantId: 'PLANT_SOHAR_01', siloType: 'Storage', capacityTonnes: 50, currentTonnes: 0.0 }
];

export const INITIAL_STOCKPILES: Stockpile[] = [
  {
    id: 'STK_CALCITE_WHITE',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    code: 'SP-CAL-W01',
    name: 'High-Purity White Calcite Ore Stockpile',
    mineralFamily: 'Ground Calcium Carbonate (GCC)',
    currentWeighbridgeTonnes: 1420.5,
    loaderBucketCount: 590,
    bucketToTonneFactor: 2.4,
    estimatedBucketTonnes: 1416.0,
    lastSurveyDate: '2026-12-28'
  },
  {
    id: 'STK_GYPSUM_RAW',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    code: 'SP-GYP-R01',
    name: 'Raw Gypsum Lumps Stockpile',
    mineralFamily: 'Gypsum',
    currentWeighbridgeTonnes: 850.0,
    loaderBucketCount: 385,
    bucketToTonneFactor: 2.2,
    estimatedBucketTonnes: 847.0,
    lastSurveyDate: '2026-12-27'
  },
  {
    id: 'STK_TALC_ORE',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    code: 'SP-TALC-01',
    name: 'Raw Talc Mineral Rock Stockpile',
    mineralFamily: 'Talc',
    currentWeighbridgeTonnes: 420.0,
    loaderBucketCount: 190,
    bucketToTonneFactor: 2.2,
    estimatedBucketTonnes: 418.0,
    lastSurveyDate: '2026-12-25'
  }
];

export const INITIAL_WEIGHBRIDGE_TICKETS: WeighbridgeTicket[] = [
  {
    id: 'WB_TK_001',
    ticketNumber: 'WB-2026-10491',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    timestamp: '2026-12-29T06:45:00Z',
    vehicleRegistration: 'OM-9021-AA',
    driverName: 'Rashid Al-Kindi',
    supplierId: 'SUP_OMAN_QUARRY',
    supplierName: 'Al-Hajar White Mining Co.',
    materialType: 'Ground Calcium Carbonate (GCC)',
    poReference: 'PO-2026-081',
    supplierDeliveryNote: 'DN-99410',
    supplierWeightTonnes: 48.50,
    grossWeightTonnes: 62.40,
    tareWeightTonnes: 14.10,
    netWeightTonnes: 48.30,
    weightDiscrepancyTonnes: -0.20,
    targetStockpileId: 'STK_CALCITE_WHITE',
    operatorId: 'USR_005',
    status: 'ACCEPTED',
    reconciliationNotes: 'Weight variation within approved ±0.5% tolerance. Incoming QC Pass.'
  },
  {
    id: 'WB_TK_002',
    ticketNumber: 'WB-2026-10492',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    timestamp: '2026-12-29T08:15:00Z',
    vehicleRegistration: 'OM-4412-BB',
    driverName: 'Said Al-Fazari',
    supplierId: 'SUP_OMAN_QUARRY',
    supplierName: 'Al-Hajar White Mining Co.',
    materialType: 'Ground Calcium Carbonate (GCC)',
    poReference: 'PO-2026-081',
    supplierDeliveryNote: 'DN-99411',
    supplierWeightTonnes: 52.00,
    grossWeightTonnes: 66.80,
    tareWeightTonnes: 14.70,
    netWeightTonnes: 52.10,
    weightDiscrepancyTonnes: 0.10,
    targetStockpileId: 'STK_CALCITE_WHITE',
    operatorId: 'USR_005',
    status: 'PENDING_QC',
    reconciliationNotes: 'Awaiting lab moisture and whiteness test results.'
  },
  {
    id: 'WB_TK_003',
    ticketNumber: 'WB-2026-10493',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    timestamp: '2026-12-28T16:30:00Z',
    vehicleRegistration: 'OM-1189-CC',
    driverName: 'Mubarak Al-Amri',
    supplierId: 'SUP_GYPSUM_CORP',
    supplierName: 'Oman Gypsum Resources LLC',
    materialType: 'Gypsum',
    poReference: 'PO-2026-079',
    supplierDeliveryNote: 'DN-30122',
    supplierWeightTonnes: 55.00,
    grossWeightTonnes: 68.20,
    tareWeightTonnes: 15.00,
    netWeightTonnes: 53.20,
    weightDiscrepancyTonnes: -1.80,
    targetStockpileId: 'STK_GYPSUM_RAW',
    operatorId: 'USR_005',
    status: 'QC_HOLD',
    reconciliationNotes: 'High moisture (3.4%) detected by laboratory. Discrepancy logged for supplier credit.'
  }
];

export const INITIAL_PRODUCTION_BATCHES: ProductionBatch[] = [
  {
    id: 'BAT_001',
    batchNumber: 'BAT-2026-0891',
    productionOrderNumber: 'PO-PRD-2026-301',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    lineId: 'LINE_RAYMOND',
    sourceStockpileId: 'STK_CALCITE_WHITE',
    productGradeId: 'GRD_GCC_20',
    productGradeName: 'Ground Calcium Carbonate 20 Micron',
    shiftId: 'S1',
    productionDate: '2026-12-29',
    millRunHours: 7.2,
    calculatedMillTonnes: 36.0,
    actualPackedBags25kg: 400,
    actualPackedBags50kg: 300,
    actualPackedJumbos1250kg: 8,
    actualPackedTonnes: 35.0, // (400*25 + 300*50 + 8*1250)/1000 = 10 + 15 + 10 = 35.0 tonnes
    targetSiloId: 'SILO_STOR_03',
    qcStatus: 'PASS',
    supervisorUserId: 'USR_005',
    engineerReviewUserId: 'USR_004',
    managerApprovalUserId: 'USR_003',
    isApproved: true,
    notes: 'Smooth operation on 3-roll system. Bag counters fully reconciled.'
  },
  {
    id: 'BAT_002',
    batchNumber: 'BAT-2026-0892',
    productionOrderNumber: 'PO-PRD-2026-302',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    lineId: 'LINE_VERTICAL',
    sourceStockpileId: 'STK_CALCITE_WHITE',
    productGradeId: 'GRD_GCC_10',
    productGradeName: 'Ground Calcium Carbonate 10 Micron',
    shiftId: 'S1',
    productionDate: '2026-12-29',
    millRunHours: 6.5,
    calculatedMillTonnes: 32.5,
    actualPackedBags25kg: 800,
    actualPackedBags50kg: 200,
    actualPackedJumbos1250kg: 0,
    actualPackedTonnes: 30.0, // (800*25 + 200*50)/1000 = 30.0 tonnes
    targetSiloId: 'SILO_STOR_01',
    qcStatus: 'PENDING_TESTING',
    supervisorUserId: 'USR_005',
    engineerReviewUserId: 'USR_004',
    isApproved: false,
    notes: 'Fine classifier adjusted to maintain D97 under 10.5 µm. Lab test pending.'
  },
  {
    id: 'BAT_003',
    batchNumber: 'BAT-2026-0893',
    productionOrderNumber: 'PO-PRD-2026-303',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    lineId: 'LINE_COATING',
    sourceFeedBatchId: 'BAT_001', // Fed from finished Raymond/Vertical line batch - NO DOUBLE COUNTING!
    productGradeId: 'GRD_COATED_15',
    productGradeName: 'Stearic Acid Coated CaCO3 15 Micron',
    shiftId: 'S1',
    productionDate: '2026-12-29',
    millRunHours: 4.0,
    calculatedMillTonnes: 20.0,
    actualPackedBags25kg: 800,
    actualPackedBags50kg: 0,
    actualPackedJumbos1250kg: 0,
    actualPackedTonnes: 20.0,
    targetSiloId: 'SILO_STOR_05',
    qcStatus: 'QC_HOLD',
    supervisorUserId: 'USR_005',
    isApproved: false,
    notes: 'Downstream coating processing: Stearic acid dosing 1.05%. Awaiting LOI and hydrophobicity water test.'
  }
];

export const INITIAL_QC_SAMPLES: QCSample[] = [
  {
    id: 'QC_SMP_001',
    sampleCode: 'QC-2026-SOH-091',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    sampleType: 'FINISHED_BATCH',
    referenceId: 'BAT_001',
    materialName: 'Ground Calcium Carbonate 20 Micron',
    gradeCode: 'GCC-20U',
    specRevisionUsed: 'REV-2026.02',
    sampleDate: '2026-12-29T09:30:00Z',
    sampledByUserId: 'USR_007',
    status: 'PASS',
    d97Micron: 19.8,
    d50Micron: 4.8,
    d10Micron: 1.2,
    sieveResiduePct: 0.02,
    sieveSizeMicron: 45,
    whitenessRy: 96.2,
    brightnessR457: 94.8,
    yellowIndexE313: 1.3,
    waterContentPct: 0.18,
    chemistNotes: 'All laser diffraction PSD and optical values meet strict specifications.',
    chemistUserId: 'USR_007',
    coaGenerated: true,
    coaNumber: 'COA-2026-0819',
    productionManagerAuthorized: true,
    productionManagerUserId: 'USR_003',
    authorizedTimestamp: '2026-12-29T10:15:00Z'
  },
  {
    id: 'QC_SMP_002',
    sampleCode: 'QC-2026-SOH-092',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    sampleType: 'FINISHED_BATCH',
    referenceId: 'BAT_002',
    materialName: 'Ground Calcium Carbonate 10 Micron',
    gradeCode: 'GCC-10U',
    specRevisionUsed: 'REV-2026.04',
    sampleDate: '2026-12-29T11:00:00Z',
    sampledByUserId: 'USR_007',
    status: 'PENDING',
    d97Micron: 10.4,
    d50Micron: 2.3,
    d10Micron: 0.8,
    whitenessRy: 97.1,
    brightnessR457: 95.8,
    yellowIndexE313: 1.1,
    // MISSING waterContentPct - System MUST enforce rule: Missing results NEVER interpreted as PASS!
    chemistNotes: 'PSD and optical completed on Malvern Mastersizer. Moisture oven test currently in progress (45 mins remaining).',
    chemistUserId: 'USR_007',
    coaGenerated: false,
    productionManagerAuthorized: false
  },
  {
    id: 'QC_SMP_003',
    sampleCode: 'QC-2026-SOH-093',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    sampleType: 'FINISHED_BATCH',
    referenceId: 'BAT_003',
    materialName: 'Stearic Acid Coated CaCO3 15 Micron',
    gradeCode: 'COAT-15U',
    specRevisionUsed: 'REV-2026.03',
    sampleDate: '2026-12-29T11:45:00Z',
    sampledByUserId: 'USR_007',
    status: 'QC_HOLD',
    d97Micron: 15.2,
    d50Micron: 3.5,
    d10Micron: 0.9,
    whitenessRy: 96.1,
    brightnessR457: 94.2,
    yellowIndexE313: 1.4,
    waterContentPct: 0.12,
    loiPct: 0.72, // Below specification minimum of 0.85% -> Defective coating layer!
    chemistNotes: 'Loss on Ignition (0.72%) below min threshold (0.85%). Stearic acid surface coverage incomplete. Batch placed under mandatory QC HOLD.',
    chemistUserId: 'USR_007',
    coaGenerated: false,
    productionManagerAuthorized: false
  }
];

export const INITIAL_STOCK_ITEMS: StockItem[] = [
  {
    id: 'STK_ITM_001',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    warehouseId: 'WHS_MAIN_FG',
    areaCode: 'BAY-A1',
    productGradeId: 'GRD_GCC_20',
    productGradeName: 'Ground Calcium Carbonate 20 Micron',
    batchNumber: 'BAT-2026-0891',
    packagingType: '25 kg',
    quantityUnits: 400,
    totalTonnes: 10.0,
    status: 'Available',
    qcSampleId: 'QC_SMP_001',
    isBlockedFromDispatch: false,
    lastUpdated: '2026-12-29T10:20:00Z'
  },
  {
    id: 'STK_ITM_002',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    warehouseId: 'WHS_MAIN_FG',
    areaCode: 'BAY-A2',
    productGradeId: 'GRD_GCC_20',
    productGradeName: 'Ground Calcium Carbonate 20 Micron',
    batchNumber: 'BAT-2026-0891',
    packagingType: '50 kg',
    quantityUnits: 300,
    totalTonnes: 15.0,
    status: 'Available',
    qcSampleId: 'QC_SMP_001',
    isBlockedFromDispatch: false,
    lastUpdated: '2026-12-29T10:20:00Z'
  },
  {
    id: 'STK_ITM_003',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    warehouseId: 'WHS_MAIN_FG',
    areaCode: 'BAY-B1',
    productGradeId: 'GRD_GCC_10',
    productGradeName: 'Ground Calcium Carbonate 10 Micron',
    batchNumber: 'BAT-2026-0892',
    packagingType: '25 kg',
    quantityUnits: 800,
    totalTonnes: 20.0,
    status: 'QC Hold',
    qcSampleId: 'QC_SMP_002',
    isBlockedFromDispatch: true, // MUST BLOCK DISPATCH! Missing moisture test!
    lastUpdated: '2026-12-29T11:05:00Z'
  },
  {
    id: 'STK_ITM_004',
    companyId: 'COMP_APEX',
    plantId: 'PLANT_SOHAR_01',
    warehouseId: 'WHS_MAIN_FG',
    areaCode: 'BAY-HOLD-01',
    productGradeId: 'GRD_COATED_15',
    productGradeName: 'Stearic Acid Coated CaCO3 15 Micron',
    batchNumber: 'BAT-2026-0893',
    packagingType: '25 kg',
    quantityUnits: 800,
    totalTonnes: 20.0,
    status: 'QC Hold',
    qcSampleId: 'QC_SMP_003',
    isBlockedFromDispatch: true, // Out of spec LOI
    lastUpdated: '2026-12-29T11:50:00Z'
  }
];

export const INITIAL_CONDITION_READINGS = [
  {
    id: 'CR_001',
    lineId: 'LINE_RAYMOND' as const,
    timestamp: '2026-12-29T08:00:00Z',
    shiftId: 'S1' as const,
    driveEndBearingTempC: 54.2,
    nonDriveEndBearingTempC: 51.8,
    motorCurrentAmperes: 112.5,
    voltageVolts: 415.0,
    recordedByUserId: 'USR_005',
    hasAlarm: false,
    notes: 'Normal shift start operating vibration and temperature.'
  },
  {
    id: 'CR_002',
    lineId: 'LINE_VERTICAL' as const,
    timestamp: '2026-12-29T08:00:00Z',
    shiftId: 'S1' as const,
    driveEndBearingTempC: 62.4, // Warning >= 60°C!
    nonDriveEndBearingTempC: 58.1,
    motorCurrentAmperes: 188.0,
    voltageVolts: 412.0,
    recordedByUserId: 'USR_005',
    hasAlarm: true,
    notes: 'Drive-End bearing running warm (62.4°C). Lubrication flow inspected by maintenance.'
  },
  {
    id: 'CR_003',
    lineId: 'LINE_BALL' as const,
    timestamp: '2026-12-29T08:00:00Z',
    shiftId: 'S1' as const,
    driveEndBearingTempC: 38.0,
    nonDriveEndBearingTempC: 36.5,
    motorCurrentAmperes: 0.0,
    voltageVolts: 416.0,
    recordedByUserId: 'USR_005',
    hasAlarm: false,
    notes: 'Line idle on standby.'
  }
];

export const INITIAL_DOWNTIME_RECORDS: DowntimeRecord[] = [
  {
    id: 'DT_001',
    code: 'A002',
    category: 'Planned',
    description: 'Planned Shutdown - Changeover (Screen replacement for 20U grade)',
    lineId: 'LINE_RAYMOND',
    durationMinutes: 35,
    notes: 'Screen mesh change and air classifier recalibration'
  },
  {
    id: 'DT_002',
    code: 'B001',
    category: 'Breakdown',
    description: 'Breakdown - Mechanical (V-belt slipping on main drive motor)',
    lineId: 'LINE_VERTICAL',
    durationMinutes: 20,
    notes: 'Tensioner adjusted by mechanical technician'
  }
];

export const INITIAL_SYNC_TRANSACTIONS: SyncTransaction[] = [
  {
    id: 'TX_001',
    transactionUuid: 'uuid-tx-2026-10491-acc',
    plantId: 'PLANT_SOHAR_01',
    companyId: 'COMP_APEX',
    entityType: 'WEIGHBRIDGE',
    entityId: 'WB_TK_001',
    action: 'CREATE',
    localTimestamp: '2026-12-29T06:45:12Z',
    syncState: 'Central accepted',
    retryCount: 0,
    payloadSummary: 'Weighbridge Ticket WB-2026-10491 - Net 48.30 t Calcite accepted'
  },
  {
    id: 'TX_002',
    transactionUuid: 'uuid-tx-2026-0891-prd',
    plantId: 'PLANT_SOHAR_01',
    companyId: 'COMP_APEX',
    entityType: 'PRODUCTION_BATCH',
    entityId: 'BAT_001',
    action: 'POST',
    localTimestamp: '2026-12-29T10:15:30Z',
    syncState: 'Central accepted',
    retryCount: 0,
    payloadSummary: 'Production Batch BAT-2026-0891 (35.0 t GCC-20U) posted to central ledger'
  },
  {
    id: 'TX_003',
    transactionUuid: 'uuid-tx-2026-0893-syn-conf',
    plantId: 'PLANT_SOHAR_01',
    companyId: 'COMP_APEX',
    entityType: 'INVENTORY_MOVEMENT',
    entityId: 'MOV_003',
    action: 'UPDATE',
    localTimestamp: '2026-12-29T11:52:00Z',
    syncState: 'Pending synchronization',
    retryCount: 0,
    payloadSummary: 'Inventory status update: BAT-2026-0893 placed on QC Hold (LOI 0.72%)'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD_001',
    timestampUtc: '2026-12-29T06:46:00Z',
    severity: 'INFO',
    eventId: 'EVT_WB_RECEIPT',
    moduleName: 'Weighbridge',
    operation: 'REGISTER_INCOMING_TRUCK',
    userId: 'USR_005',
    userRole: 'Shift Supervisor',
    plantId: 'PLANT_SOHAR_01',
    companyId: 'COMP_APEX',
    recordRef: 'WB-2026-10491',
    correlationId: 'corr-wb-10491',
    newValueJson: JSON.stringify({ ticket: 'WB-2026-10491', netTonnes: 48.3, material: 'Calcite' }),
    outcome: 'SUCCESS',
    diagnostics: 'Gross: 62.40 t, Tare: 14.10 t, Discrepancy: -0.20 t'
  },
  {
    id: 'AUD_002',
    timestampUtc: '2026-12-29T10:15:00Z',
    severity: 'SECURITY',
    eventId: 'EVT_COA_AUTH',
    moduleName: 'QualityControl',
    operation: 'AUTHORIZE_COA_RELEASE',
    userId: 'USR_003',
    userRole: 'Production Manager',
    plantId: 'PLANT_SOHAR_01',
    companyId: 'COMP_APEX',
    recordRef: 'COA-2026-0819',
    correlationId: 'corr-coa-0819',
    previousValueJson: JSON.stringify({ status: 'PENDING_RELEASE' }),
    newValueJson: JSON.stringify({ status: 'AUTHORIZED_FOR_SHIPMENT', authorizedBy: 'USR_003' }),
    outcome: 'SUCCESS',
    diagnostics: 'Dual verification validated: Chemist USR_007 + Manager USR_003'
  },
  {
    id: 'AUD_003',
    timestampUtc: '2026-12-29T11:55:00Z',
    severity: 'WARN',
    eventId: 'EVT_DISPATCH_BLOCK',
    moduleName: 'Warehouse',
    operation: 'ATTEMPT_DISPATCH_RESERVATION',
    userId: 'USR_008',
    userRole: 'Warehouse Supervisor',
    plantId: 'PLANT_SOHAR_01',
    companyId: 'COMP_APEX',
    recordRef: 'BAT-2026-0893',
    correlationId: 'corr-dispatch-block-0893',
    outcome: 'DENIED',
    diagnostics: 'Dispatch blocked by system rule DB-004: Batch status is QC_HOLD (LOI out-of-spec).'
  }
];

export const INITIAL_BACKUPS: BackupRecord[] = [
  {
    id: 'BKP_001',
    timestamp: '2026-12-28T23:59:00Z',
    backupType: 'Central Service',
    fileName: 'erp_central_snapshot_20261228_2359.enc.sql',
    recordCount: 14280,
    checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    sizeKb: 8940,
    verified: true,
    verifiedBy: 'System Automated Integrity Daemon'
  },
  {
    id: 'BKP_002',
    timestamp: '2026-12-29T06:00:00Z',
    backupType: 'Local Node',
    fileName: 'plant01_local_snapshot_20261229_0600.enc.db',
    recordCount: 3120,
    checksumSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    sizeKb: 2450,
    verified: true,
    verifiedBy: 'Local Node Backup Service'
  }
];
