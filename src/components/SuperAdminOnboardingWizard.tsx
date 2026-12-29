/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SUPER ADMIN & ENTERPRISE ONBOARDING WIZARD
 * Multi-step guided initial configuration for first-time users:
 * 1. Super Admin registration with Clearance Level 5 and Technical Speciality.
 * 2. Company Name, Logo, CR, Tax, and Currency.
 * 3. Company Facilities & Plants with annual capacities and types.
 * 4. Company Industrial Specifications, mineral families, and test standards.
 * 5. Team Members with Department, Role, Speciality, and Clearance Levels (1-5).
 */

import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { UserRole, ClearanceLevel, MineralFamily } from '../types/erp';
import {
  ShieldCheck,
  Building2,
  Factory,
  Sparkles,
  Users,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Upload,
  Plus,
  Trash2,
  Award,
  KeyRound,
  FlaskConical,
  Scale,
  Eye,
  EyeOff
} from 'lucide-react';

const PRESET_LOGOS = [
  {
    id: 'calcite',
    name: 'Calcite Gold Crystal',
    url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=160&auto=format&fit=crop&q=80',
    desc: 'Crystalline Mineral Icon'
  },
  {
    id: 'heavy_mill',
    name: 'Heavy Industrial Mill',
    url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=160&auto=format&fit=crop&q=80',
    desc: 'Heavy Milling Plant'
  },
  {
    id: 'mineral_rock',
    name: 'Hardrock Ore Extraction',
    url: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=160&auto=format&fit=crop&q=80',
    desc: 'Raw Mineral Ore'
  },
  {
    id: 'apex_logo',
    name: 'Apex Modern Corporate',
    url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=160&auto=format&fit=crop&q=80',
    desc: 'Geometric Enterprise'
  }
];

const PRESET_STANDARDS = [
  { code: 'ISO 13320:2020', label: 'Laser Diffraction Particle Size Distribution (D97 / D50 / D10)' },
  { code: 'ASTM E313', label: 'Whiteness (Ry) & Yellowness Index (E313) Spectrophotometry' },
  { code: 'DIN 53163', label: 'Paper & Plastic Grade Brightness (R457 ISO Diffuse)' },
  { code: 'ISO 787-2', label: 'Moisture Content by Thermal Gravimetric Analysis at 105°C' },
  { code: 'ISO 787-5', label: 'Oil Absorption Value for Paint & Polymer Compounding' },
  { code: 'ASTM C25', label: 'Loss on Ignition (LOI) & Carbonate Surface Active Acid Coating' },
  { code: 'ASTM D422', label: 'Wet Sieve Residue Analysis (>45 µm / >75 µm Cutoff)' }
];

export const SuperAdminOnboardingWizard: React.FC = () => {
  const {
    language,
    showOnboardingWizard,
    setShowOnboardingWizard,
    completeSuperAdminOnboarding,
    isFirstTimeSetupComplete
  } = useERP();

  const [step, setStep] = useState<number>(1);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Step 1: Super Admin
  const [adminName, setAdminName] = useState<string>('Eng. Tariq Al-Harthy');
  const [adminNameAr, setAdminNameAr] = useState<string>('م. طارق الحارثي');
  const [adminEmail, setAdminEmail] = useState<string>('tariq.harthy@gulfminerals.om');
  const [adminPassword, setAdminPassword] = useState<string>('Minerals@Admin2026!');
  const [adminSpeciality, setAdminSpeciality] = useState<string>('Industrial Mineral Processing & Executive Enterprise Governance');
  const [adminPhone, setAdminPhone] = useState<string>('+968 9123 4567');

  // Step 2: Company Identity
  const [companyName, setCompanyName] = useState<string>('Gulf Industrial Minerals Corp');
  const [companyNameAr, setCompanyNameAr] = useState<string>('شركة معادن الخليج الصناعية');
  const [companyCode, setCompanyCode] = useState<string>('GMC');
  const [crNumber, setCrNumber] = useState<string>('CR-OM-1094827');
  const [taxNumber, setTaxNumber] = useState<string>('OM-VAT-9920194');
  const [headquarters, setHeadquarters] = useState<string>('Sohar Industrial Estate, Sultanate of Oman');
  const [currency, setCurrency] = useState<string>('OMR');
  const [logoUrl, setLogoUrl] = useState<string>(PRESET_LOGOS[0].url);
  const [website, setWebsite] = useState<string>('https://www.gulfminerals.om');

  // Step 3: Company Facilities
  const [facilities, setFacilities] = useState<Array<{
    name: string;
    nameAr: string;
    code: string;
    location: string;
    facilityType: string;
    annualCapacityTonnes: number;
  }>>([
    {
      code: 'P01',
      name: 'Sohar Processing Complex Plant 01',
      nameAr: 'مجمع صحار لتجهيز المعادن - مصنع 01',
      location: 'Sohar Industrial City Phase 7, Oman',
      facilityType: 'Micronized Milling & Ultrafine Grinding',
      annualCapacityTonnes: 320000
    },
    {
      code: 'P02',
      name: 'Salalah Stearic Coating & Terminal',
      nameAr: 'محطة صلالة لتغطية الكربونات والشحن التصديري',
      location: 'Salalah Free Zone, Port Terminal Area',
      facilityType: 'Downstream Stearic Acid Coating Plant',
      annualCapacityTonnes: 180000
    }
  ]);

  // Step 4: Industrial Specifications
  const [selectedMinerals, setSelectedMinerals] = useState<MineralFamily[]>([
    'Ground Calcium Carbonate (GCC)',
    'Coated Calcium Carbonate',
    'Talc',
    'Gypsum'
  ]);
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([
    'ISO 13320:2020',
    'ASTM E313',
    'DIN 53163',
    'ISO 787-2',
    'ASTM C25'
  ]);

  // Step 5: Team Members with Clearance & Speciality
  const [teamMembers, setTeamMembers] = useState<Array<{
    name: string;
    nameAr: string;
    email: string;
    role: UserRole;
    department: string;
    speciality: string;
    clearanceLevel: ClearanceLevel;
    phone?: string;
  }>>([
    {
      name: 'Dr. Salim Al-Ghafri',
      nameAr: 'د. سالم الغافري',
      email: 'salim.ghafri@gulfminerals.om',
      role: 'QC Chemist',
      department: 'Laboratory & Quality Assurance',
      speciality: 'Laser Particle Metrologist & ISO 13320 Method Auditor',
      clearanceLevel: 3,
      phone: '+968 9122 3344'
    },
    {
      name: 'Eng. Faisal Al-Mamari',
      nameAr: 'م. فيصل المعمري',
      email: 'faisal.mamari@gulfminerals.om',
      role: 'Production Engineer',
      department: 'Milling & Plant Operations',
      speciality: 'Raymond 3-Roll & High-Pressure Vertical Mill Specialist',
      clearanceLevel: 3,
      phone: '+968 9344 5566'
    },
    {
      name: 'Hamed Al-Balushi',
      nameAr: 'حامد البلوشي',
      email: 'hamed.balushi@gulfminerals.om',
      role: 'Logistics Personnel',
      department: 'Logistics & Receiving',
      speciality: 'Gross-Tare Calibration & Stockpile Mass Balance',
      clearanceLevel: 2,
      phone: '+968 9555 6677'
    },
    {
      name: 'Maryam Al-Kiyumi',
      nameAr: 'مريم الكيومية',
      email: 'maryam.kiyumi@gulfminerals.om',
      role: 'Accounting / Finance Manager',
      department: 'Finance & Compliance',
      speciality: 'Standard Industrial Costing & Segregation of Duties Audit',
      clearanceLevel: 4,
      phone: '+968 9777 8899'
    }
  ]);

  // New team member draft
  const [newMemberName, setNewMemberName] = useState<string>('');
  const [newMemberRole, setNewMemberRole] = useState<UserRole>('Shift Supervisor');
  const [newMemberDept, setNewMemberDept] = useState<string>('Plant Operations');
  const [newMemberSpeciality, setNewMemberSpeciality] = useState<string>('Shift Execution & Silo Feeder Control');
  const [newMemberClearance, setNewMemberClearance] = useState<ClearanceLevel>(2);

  if (!showOnboardingWizard) return null;

  const toggleMineral = (mineral: MineralFamily) => {
    setSelectedMinerals(prev =>
      prev.includes(mineral) ? prev.filter(m => m !== mineral) : [...prev, mineral]
    );
  };

  const toggleSpec = (specCode: string) => {
    setSelectedSpecs(prev =>
      prev.includes(specCode) ? prev.filter(s => s !== specCode) : [...prev, specCode]
    );
  };

  const addFacility = () => {
    const nextIdx = facilities.length + 1;
    setFacilities(prev => [
      ...prev,
      {
        code: `P0${nextIdx}`,
        name: `Plant 0${nextIdx} - Processing Facility`,
        nameAr: `المصنع 0${nextIdx} - منشأة الطحن`,
        location: 'Industrial Zone Port Access',
        facilityType: 'Crushing & Classification',
        annualCapacityTonnes: 150000
      }
    ]);
  };

  const removeFacility = (index: number) => {
    if (facilities.length <= 1) return;
    setFacilities(prev => prev.filter((_, idx) => idx !== index));
  };

  const updateFacility = (index: number, field: string, value: any) => {
    setFacilities(prev => prev.map((f, idx) => idx === index ? { ...f, [field]: value } : f));
  };

  const addTeamMember = () => {
    if (!newMemberName.trim()) return;
    setTeamMembers(prev => [
      ...prev,
      {
        name: newMemberName.trim(),
        nameAr: newMemberName.trim(),
        email: `${newMemberName.toLowerCase().replace(/[^a-z]/g, '')}@${companyCode.toLowerCase() || 'minerals'}.com`,
        role: newMemberRole,
        department: newMemberDept,
        speciality: newMemberSpeciality,
        clearanceLevel: newMemberClearance
      }
    ]);
    setNewMemberName('');
    setNewMemberSpeciality('Industrial Processing Operations');
  };

  const removeTeamMember = (index: number) => {
    setTeamMembers(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleFinish = () => {
    completeSuperAdminOnboarding({
      superAdmin: {
        name: adminName,
        nameAr: adminNameAr,
        email: adminEmail,
        speciality: adminSpeciality,
        phone: adminPhone
      },
      company: {
        name: companyName,
        nameAr: companyNameAr,
        code: companyCode,
        registrationNumber: crNumber,
        taxNumber: taxNumber,
        headquarters: headquarters,
        currency: currency,
        logoUrl: logoUrl,
        website: website
      },
      facilities: facilities,
      industrialSpecifications: selectedSpecs,
      primaryMinerals: selectedMinerals,
      teamMembers: teamMembers
    });
  };

  const totalAnnualCapacity = facilities.reduce((sum, f) => sum + (f.annualCapacityTonnes || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl shadow-2xl shadow-amber-950/20 overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Wizard Top Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-500 flex items-center justify-center shadow-lg shadow-amber-600/30 text-white font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  {language === 'ar' ? 'إعداد المنظومة وتسجيل المدير العام' : 'Enterprise Setup & Super Admin Onboarding'}
                </h2>
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Step {step} of 5
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'ar'
                  ? 'تهيئة هوية الشركة، الشعار، المنشآت والمصانع، والمواصفات الصناعية وتعيين تصاريح الفريق'
                  : 'Establish company identity, logo, processing plants, industrial specifications & team security clearance.'}
              </p>
            </div>
          </div>

          {isFirstTimeSetupComplete && (
            <button
              onClick={() => setShowOnboardingWizard(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Step Progress Bar */}
        <div className="grid grid-cols-5 border-b border-slate-800 bg-slate-950/60 text-xs text-center font-medium">
          {[
            { num: 1, title: language === 'ar' ? 'المدير العام' : '1. Super Admin', icon: <KeyRound className="w-3.5 h-3.5" /> },
            { num: 2, title: language === 'ar' ? 'هوية الشركة' : '2. Company & Logo', icon: <Building2 className="w-3.5 h-3.5" /> },
            { num: 3, title: language === 'ar' ? 'المصانع والمنشآت' : '3. Facilities', icon: <Factory className="w-3.5 h-3.5" /> },
            { num: 4, title: language === 'ar' ? 'المواصفات' : '4. Mineral Specs', icon: <FlaskConical className="w-3.5 h-3.5" /> },
            { num: 5, title: language === 'ar' ? 'الفريق والتصريح' : '5. Team Clearance', icon: <Users className="w-3.5 h-3.5" /> }
          ].map(s => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;
            return (
              <button
                key={s.num}
                onClick={() => setStep(s.num)}
                className={`py-3 px-2 flex items-center justify-center gap-1.5 transition border-b-2 cursor-pointer ${
                  isCurrent
                    ? 'border-amber-500 text-amber-400 font-semibold bg-slate-900'
                    : isCompleted
                    ? 'border-emerald-500 text-emerald-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : s.icon}
                <span className="hidden sm:inline">{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Wizard Step Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* STEP 1: SUPER ADMIN REGISTRATION */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                    {language === 'ar' ? 'صلاحيات الإدارة العليا - المستوى الأمني 5' : 'Super Admin & Executive Clearance - Level 5'}
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {language === 'ar'
                      ? 'المدير العام يمتلك أعلى سلطة تنفيذية في النظام (المستوى 5)، بما في ذلك التحكم الكامل بكافة الأقسام، اعتماد المواصفات، وإجراء التجاوزات الاستثنائية لقرارات الجودة وخطوط الإنتاج مع تسجيل التدقيق الإلزامي.'
                      : 'The registered Super Admin is endowed with Security Clearance Level 5 (Master Authority), granting unconstrained control over all plants, specifications, user clearance, and emergency overrides.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'الاسم الكامل بالإنجليزية' : 'Full Name (English)'} *
                  </label>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Eng. Tariq Al-Harthy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'الاسم الكامل بالعربية' : 'Full Name (Arabic)'} *
                  </label>
                  <input
                    type="text"
                    value={adminNameAr}
                    onChange={(e) => setAdminNameAr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="م. طارق الحارثي"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'البريد الإلكتروني المهني' : 'Executive Corporate Email'} *
                  </label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="admin@enterprise-minerals.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'كلمة المرور / مفتاح الدخول' : 'Master Passphrase / Key'} *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 pr-10"
                      placeholder="••••••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'التخصص الفني الدقيق' : 'Technical Speciality'} *
                  </label>
                  <input
                    type="text"
                    value={adminSpeciality}
                    onChange={(e) => setAdminSpeciality(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Mineral Processing & Metallurgy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'رقم الهاتف الرسمي' : 'Official Phone Number'}
                  </label>
                  <input
                    type="text"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="+968 9123 4567"
                  />
                </div>
              </div>

              {/* Clearance badge confirmation */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-slate-300">
                    {language === 'ar' ? 'المستوى الأمني الممنوح:' : 'Assigned Security Clearance:'}
                  </span>
                </div>
                <span className="px-3 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold font-mono">
                  LEVEL 5 — MASTER EXECUTIVE AUTHORITY
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: COMPANY IDENTITY & LOGO */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'اسم الشركة الرسمي (إنجليزي)' : 'Company Name (English)'} *
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Gulf Industrial Minerals Corp"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'اسم الشركة الرسمي (عربي)' : 'Company Name (Arabic)'} *
                  </label>
                  <input
                    type="text"
                    value={companyNameAr}
                    onChange={(e) => setCompanyNameAr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="شركة معادن الخليج الصناعية"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'رمز الشركة (3-4 أحرف)' : 'Company Code (Prefix)'} *
                  </label>
                  <input
                    type="text"
                    value={companyCode}
                    onChange={(e) => setCompanyCode(e.target.value.toUpperCase())}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white font-mono uppercase focus:outline-none focus:border-amber-500"
                    placeholder="GMC"
                    maxLength={5}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'عملة التقارير والمحاسبة' : 'Accounting & Ledger Currency'} *
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="OMR">OMR — Omani Rial (ر.ع.)</option>
                    <option value="SAR">SAR — Saudi Riyal (ر.س.)</option>
                    <option value="AED">AED — UAE Dirham (د.إ.)</option>
                    <option value="USD">USD — US Dollar ($)</option>
                    <option value="EUR">EUR — Euro (€)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'رقم السجل التجاري (CR)' : 'Commercial Registration (CR)'} *
                  </label>
                  <input
                    type="text"
                    value={crNumber}
                    onChange={(e) => setCrNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                    placeholder="CR-1094827"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'الرقم الضريبي (VAT/Tax Number)' : 'Tax / VAT Number'} *
                  </label>
                  <input
                    type="text"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                    placeholder="OM-VAT-99201"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {language === 'ar' ? 'المقر الرئيسي للمؤسسة' : 'Corporate Headquarters Location'} *
                  </label>
                  <input
                    type="text"
                    value={headquarters}
                    onChange={(e) => setHeadquarters(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Sohar Industrial Complex, Port Way, Oman"
                  />
                </div>
              </div>

              {/* LOGO SELECTION */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-300">
                    {language === 'ar' ? 'شعار الشركة الرسمي' : 'Company Official Logo & Emblem'} *
                  </label>
                  <span className="text-[11px] text-slate-400">Select preset or enter custom image URL</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PRESET_LOGOS.map(preset => {
                    const isSelected = logoUrl === preset.url;
                    return (
                      <button
                        type="button"
                        key={preset.id}
                        onClick={() => setLogoUrl(preset.url)}
                        className={`p-2.5 rounded-xl border text-left flex flex-col items-center gap-2 transition cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500 shadow-md shadow-amber-950/40 ring-1 ring-amber-500'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="w-12 h-12 rounded-lg object-cover border border-slate-700"
                        />
                        <div className="text-center">
                          <p className="text-[11px] font-semibold text-white leading-tight">{preset.name}</p>
                          <p className="text-[10px] text-slate-400">{preset.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Logo URL */}
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: COMPANY FACILITIES & PLANTS */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    {language === 'ar' ? 'المنشآت والمصانع التابعة للشركة' : 'Operational Plants & Processing Facilities'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {language === 'ar'
                      ? 'حدد مواقع المصانع، نوع العمليات، والطاقة الاستيعابية السنوية بالأطنان'
                      : 'Define independent manufacturing plants, specialized lines, and annual capacity in metric tonnes.'}
                  </p>
                </div>
                <button
                  onClick={addFacility}
                  className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إضافة مصنع جديد' : 'Add Facility'}</span>
                </button>
              </div>

              <div className="space-y-3.5">
                {facilities.map((fac, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-300 font-mono font-bold text-xs flex items-center justify-center">
                          {fac.code || `P0${idx + 1}`}
                        </span>
                        <h4 className="text-xs font-bold text-white">{fac.name}</h4>
                      </div>
                      {facilities.length > 1 && (
                        <button
                          onClick={() => removeFacility(idx)}
                          className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-950/40 transition cursor-pointer"
                          title="Remove facility"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          {language === 'ar' ? 'اسم المنشأة' : 'Facility Name'}
                        </label>
                        <input
                          type="text"
                          value={fac.name}
                          onChange={(e) => updateFacility(idx, 'name', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          {language === 'ar' ? 'الموقع الجغرافي' : 'Location / Zone'}
                        </label>
                        <input
                          type="text"
                          value={fac.location}
                          onChange={(e) => updateFacility(idx, 'location', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          {language === 'ar' ? 'الطاقة السنوية (طن)' : 'Annual Capacity (t/yr)'}
                        </label>
                        <input
                          type="number"
                          value={fac.annualCapacityTonnes}
                          onChange={(e) => updateFacility(idx, 'annualCapacityTonnes', parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white font-mono"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                          {language === 'ar' ? 'نوع المنشأة الصناعية' : 'Facility Classification & Primary Route'}
                        </label>
                        <select
                          value={fac.facilityType}
                          onChange={(e) => updateFacility(idx, 'facilityType', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="Micronized Milling & Ultrafine Grinding">Micronized Milling & Ultrafine Grinding (Raymond + Vertical + Ball)</option>
                          <option value="Downstream Stearic Acid Coating Plant">Downstream Stearic Acid Coating Plant (Shared Downstream Feed)</option>
                          <option value="Primary Crushing & Classification">Primary Crushing & Screening Plant (Jaw + Hammer)</option>
                          <option value="Bulk Export Marine Terminal & Silos">Bulk Export Marine Terminal & Storage Silos</option>
                          <option value="Central Integrated Mining & Processing Hub">Central Integrated Mining & Industrial Processing Hub</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Capacity Metric */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  {language === 'ar' ? 'إجمالي الطاقة الاستيعابية المرخصة للمؤسسة:' : 'Total Enterprise Nameplate Processing Capacity:'}
                </span>
                <span className="font-mono font-bold text-amber-400 text-sm">
                  {totalAnnualCapacity.toLocaleString()} tonnes / year
                </span>
              </div>
            </div>
          )}

          {/* STEP 4: INDUSTRIAL SPECIFICATIONS & MINERAL FAMILIES */}
          {step === 4 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Mineral Families Selection */}
              <div>
                <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                  {language === 'ar' ? 'عائلات المعادن الصناعية المنتجة' : 'Primary Industrial Mineral Families'} *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(['Ground Calcium Carbonate (GCC)', 'Coated Calcium Carbonate', 'Gypsum', 'Talc', 'Silica sand', 'Other'] as MineralFamily[]).map(mineral => {
                    const isSelected = selectedMinerals.includes(mineral);
                    return (
                      <button
                        type="button"
                        key={mineral}
                        onClick={() => toggleMineral(mineral)}
                        className={`p-3 rounded-lg border text-left flex items-center justify-between transition cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500 text-white font-medium'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className="text-xs">{mineral}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quality & Metrology Standards */}
              <div className="pt-2 border-t border-slate-800">
                <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                  {language === 'ar' ? 'معايير الفحص المخبري وضبط الجودة (ISO / ASTM / DIN)' : 'Laboratory Metrology & Testing Standards'} *
                </label>
                <p className="text-xs text-slate-400 mb-3">
                  {language === 'ar'
                    ? 'المعايير المعتمدة في المختبر لإصدار شهادات التحليل (COA) وفحص توزيع الحبيبات والبياض والفقد بالحرق.'
                    : 'Governs required lab instruments, Certificate of Analysis (COA) validation, and QC release criteria.'}
                </p>

                <div className="space-y-2">
                  {PRESET_STANDARDS.map(spec => {
                    const isChecked = selectedSpecs.includes(spec.code);
                    return (
                      <label
                        key={spec.code}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${
                          isChecked
                            ? 'bg-slate-900 border-indigo-500/60 text-slate-200'
                            : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSpec(spec.code)}
                          className="mt-0.5 rounded text-indigo-500 focus:ring-0"
                        />
                        <div className="text-xs">
                          <span className="font-mono font-bold text-amber-400 mr-2">{spec.code}</span>
                          <span className="text-slate-300">{spec.label}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: TEAM MEMBERS, TECHNICAL SPECIALITY & CLEARANCE LEVEL */}
          {step === 5 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Clearance Level Explanation Guide */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>{language === 'ar' ? 'دليل مستويات التصريح الأمني (Levels 1 - 5)' : 'Security Clearance Matrix Hierarchy'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="font-mono font-bold text-slate-400">LEVEL 1</span>
                    <p className="text-slate-300 font-semibold mt-0.5">Operators</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Scale / Floor entry</p>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="font-mono font-bold text-cyan-400">LEVEL 2</span>
                    <p className="text-slate-300 font-semibold mt-0.5">Supervisors</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Shift & warehouse log</p>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="font-mono font-bold text-indigo-400">LEVEL 3</span>
                    <p className="text-slate-300 font-semibold mt-0.5">Engineers</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Chemist / Line review</p>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="font-mono font-bold text-emerald-400">LEVEL 4</span>
                    <p className="text-slate-300 font-semibold mt-0.5">Managers</p>
                    <p className="text-[10px] text-slate-500 leading-tight">COA / Plant approvals</p>
                  </div>
                  <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30">
                    <span className="font-mono font-bold text-amber-400">LEVEL 5</span>
                    <p className="text-amber-300 font-semibold mt-0.5">Super Admin</p>
                    <p className="text-[10px] text-amber-400/80 leading-tight">Master Governance</p>
                  </div>
                </div>
              </div>

              {/* Add Member Form */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
                  <span>{language === 'ar' ? 'إضافة مسؤول أو فني جديد' : 'Add Team Member, Speciality & Clearance'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      {language === 'ar' ? 'اسم المسؤول' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
                      placeholder="e.g. Eng. Khalid Al-Rawahi"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      {language === 'ar' ? 'الدور الوظيفي' : 'Organizational Role'}
                    </label>
                    <select
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value as UserRole)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="Plant Manager">Plant Manager</option>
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
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      {language === 'ar' ? 'مستوى التصريح' : 'Clearance Level'}
                    </label>
                    <select
                      value={newMemberClearance}
                      onChange={(e) => setNewMemberClearance(parseInt(e.target.value) as ClearanceLevel)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white font-mono"
                    >
                      <option value={1}>Level 1 (Operator)</option>
                      <option value={2}>Level 2 (Supervisor)</option>
                      <option value={3}>Level 3 (Engineer / Chemist)</option>
                      <option value={4}>Level 4 (Department Head / Manager)</option>
                      <option value={5}>Level 5 (Super Admin / GM)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                      {language === 'ar' ? 'التخصص الفني' : 'Technical Speciality'}
                    </label>
                    <input
                      type="text"
                      value={newMemberSpeciality}
                      onChange={(e) => setNewMemberSpeciality(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-white"
                      placeholder="e.g. Micronized Mineral Sizing"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={addTeamMember}
                    disabled={!newMemberName.trim()}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'إضافة إلى القائمة' : 'Add Member to Team'}</span>
                  </button>
                </div>
              </div>

              {/* Members Table */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-white uppercase tracking-wider">
                  {language === 'ar' ? 'قائمة المسؤولين والتصاريح المعتمدة' : 'Authorized Enterprise Personnel & Clearance Matrix'}
                </div>

                {/* Super Admin Row */}
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-xs">
                      5
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{adminName}</span>
                        <span className="text-[10px] text-amber-300 font-mono">(General Manager / Super Admin)</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{adminSpeciality}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-mono text-[11px] font-bold">
                    CLEARANCE L5
                  </span>
                </div>

                {/* Other Members */}
                {teamMembers.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-full font-bold flex items-center justify-center text-xs ${
                        m.clearanceLevel === 4 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                        m.clearanceLevel === 3 ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' :
                        m.clearanceLevel === 2 ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {m.clearanceLevel}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{m.name}</span>
                          <span className="text-[10px] text-slate-400">[{m.role}]</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{m.speciality || m.department}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                        m.clearanceLevel === 4 ? 'bg-emerald-500/20 text-emerald-300' :
                        m.clearanceLevel === 3 ? 'bg-indigo-500/20 text-indigo-300' :
                        m.clearanceLevel === 2 ? 'bg-cyan-500/20 text-cyan-300' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        LEVEL {m.clearanceLevel}
                      </span>
                      <button
                        onClick={() => removeTeamMember(idx)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Controls */}
        <div className="bg-slate-950 border-t border-slate-800 p-4 sm:p-5 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'السابق' : 'Previous'}</span>
            </button>
          ) : (
            <button
              onClick={() => setShowOnboardingWizard(false)}
              className="text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer"
            >
              {language === 'ar' ? 'تخطي واستخدام الشركة الافتراضية' : 'Skip & Explore Default Demo'}
            </button>
          )}

          <div className="flex items-center gap-2">
            {step < 5 ? (
              <button
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition shadow-md shadow-amber-950/30 cursor-pointer"
              >
                <span>{language === 'ar' ? 'التالي' : 'Continue'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-extrabold transition shadow-lg shadow-amber-900/40 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'ar' ? 'تفعيل المنظومة ومنح التصريح للمدير العام' : 'Initialize ERP & Grant Level 5 Master Access'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
