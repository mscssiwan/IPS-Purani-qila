import React, { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  CheckCircle,
  FilePlus2,
  Globe,
  IndianRupee,
  KeyRound,
  QrCode,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { FeeZoneDashboard } from '../components/FeeZoneDashboard';
import { QrCodeGraphic } from '../components/QrCodeGraphic';
import { SafeImage } from '../components/SafeImage';
import { useSchool } from '../context/SchoolContext';
import { CAMPUS_ASSETS } from '../data/seedData';
import { AppRoute, UserRole } from '../types';

interface AdminPanelProps {
  onNavigate: (route: AppRoute) => void;
}

type AdminTab = 'fees' | 'website' | 'disclosure' | 'payment' | 'users';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onNavigate }) => {
  const {
    settings,
    updateSettings,
    disclosureDocs,
    addDisclosureDoc,
    deleteDisclosureDoc,
    users,
    addUser,
    toggleUserBlock,
    resetUserPassword,
    deleteUser,
    pushToast,
  } = useSchool();

  const [tab, setTab] = useState<AdminTab>('fees');

  // Website content local form
  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [tickerBanner, setTickerBanner] = useState(settings.tickerBanner);
  const [founderName, setFounderName] = useState(settings.founderName);
  const [founderQuote, setFounderQuote] = useState(settings.founderQuote);
  const [founderPhotoUrl, setFounderPhotoUrl] = useState(settings.founderPhotoUrl);
  const [affiliationNo, setAffiliationNo] = useState(settings.affiliationNo);

  // Payment QR form
  const [upiId, setUpiId] = useState(settings.upiId);
  const [upiPayeeName, setUpiPayeeName] = useState(settings.upiPayeeName);
  const [customQrUrl, setCustomQrUrl] = useState(settings.customQrUrl);

  // New Disclosure form
  const [docCode, setDocCode] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docAuthority, setDocAuthority] = useState('');
  const [docNo, setDocNo] = useState('');
  const [docValid, setDocValid] = useState('31 March 2028');

  // New User form
  const [userName, setUserName] = useState('');
  const [userLoginId, setUserLoginId] = useState('');
  const [userRole, setUserRole] = useState<UserRole>('teacher');
  const [userDept, setUserDept] = useState('');
  const [userPhone, setUserPhone] = useState('');

  const handleSaveWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      schoolName,
      tagline,
      tickerBanner,
      founderName,
      founderQuote,
      founderPhotoUrl: founderPhotoUrl || CAMPUS_ASSETS.founderPortrait,
      affiliationNo,
    });
    pushToast({
      type: 'success',
      title: 'Website settings published',
      description: 'Changes reflect immediately on the public school homepage.',
    });
  };

  const handleSaveQr = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ upiId, upiPayeeName, customQrUrl });
    pushToast({
      type: 'success',
      title: 'Payment QR configuration updated',
      description: 'Student fee modals now display the updated UPI details.',
    });
  };

  const handleQrFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomQrUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docAuthority.trim()) return;
    addDisclosureDoc({
      code: docCode.trim() || `DOC-0${disclosureDocs.length + 1}`,
      title: docTitle.trim(),
      authority: docAuthority.trim(),
      documentNo: docNo.trim() || `IPS/CBSE/${Date.now().toString().slice(-4)}`,
      validUpto: docValid.trim() || '31 March 2028',
      fileSize: '340 KB · PDF',
      summary: 'Uploaded through the System Admin Mandatory Disclosure Manager.',
    });
    setDocCode('');
    setDocTitle('');
    setDocAuthority('');
    setDocNo('');
    pushToast({ type: 'success', title: 'Disclosure document added' });
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userLoginId.trim()) return;
    addUser({
      fullName: userName.trim(),
      loginId: userLoginId.trim().toUpperCase(),
      role: userRole,
      departmentOrClass: userDept.trim() || 'Assigned Department',
      phone: userPhone.trim() || '9835000000',
      email: `${userLoginId.toLowerCase()}@ipssiwan.edu.in`,
      password: '••••••••',
      status: 'Active',
    });
    setUserName('');
    setUserLoginId('');
    setUserDept('');
    setUserPhone('');
    pushToast({
      type: 'success',
      title: 'Login ID created',
      description: `${userLoginId.toUpperCase()} (${userRole}) is now active.`,
    });
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'fees', label: 'Finance', icon: IndianRupee },
    { id: 'website', label: 'Website & Founder', icon: Globe },
    { id: 'disclosure', label: 'CBSE Disclosure', icon: FilePlus2 },
    { id: 'payment', label: 'Payment QR Code', icon: QrCode },
    { id: 'users', label: 'User & Login IDs', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-slate-900 islamic-pattern-light">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => onNavigate('public')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Public Site
          </button>
          <div className="h-5 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-5 h-5 text-[#062C22] shrink-0 hidden sm:block" />
            <h1 className="font-display text-base sm:text-lg font-semibold truncate">
              Admin Panel — Full System Control
            </h1>
          </div>
        </div>
        <span className="text-xs font-mono text-slate-500 hidden md:block whitespace-nowrap">
          ADMIN-001 · #/sys-admin
        </span>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Segmented Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-[#062C22] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div key={tab} className="tab-panel-enter">
        {/* TAB 0: 3-ZONE MONEY & FEE MANAGEMENT */}
        {tab === 'fees' && <FeeZoneDashboard verifierLabel="System Admin" showWhatsAppLog />}

        {/* TAB 1: WEBSITE CONTENT & FOUNDER PHOTO */}
        {tab === 'website' && (
          <form
            onSubmit={handleSaveWebsite}
            className="grid lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold">Homepage & Identity Content</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    School Full Name
                  </label>
                  <input
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    CBSE Affiliation No.
                  </label>
                  <input
                    value={affiliationNo}
                    onChange={(e) => setAffiliationNo(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hero Tagline
                </label>
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Marquee Ticker Announcement
                </label>
                <textarea
                  rows={2}
                  value={tickerBanner}
                  onChange={(e) => setTickerBanner(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Founder Name
                  </label>
                  <input
                    value={founderName}
                    onChange={(e) => setFounderName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Founder Photo URL
                  </label>
                  <input
                    value={founderPhotoUrl}
                    onChange={(e) => setFounderPhotoUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Founder Tribute Quote
                </label>
                <textarea
                  rows={3}
                  value={founderQuote}
                  onChange={(e) => setFounderQuote(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save & Publish Website Changes
                </button>
                <button
                  type="button"
                  onClick={() => setFounderPhotoUrl(CAMPUS_ASSETS.founderPortrait)}
                  className="px-4 py-2.5 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  Reset Founder Portrait
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Fixed Background Portrait Preview
              </h3>
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 relative">
                <SafeImage
                  src={founderPhotoUrl}
                  alt="Founder portrait preview"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#041E17]/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="font-display text-sm font-semibold">{founderName}</p>
                  <p className="text-[11px] text-slate-200">Shown behind public homepage</p>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: MANDATORY PUBLIC DISCLOSURE */}
        {tab === 'disclosure' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddDoc}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-3.5"
            >
              <h2 className="font-display text-xl font-semibold">Add Disclosure PDF</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document Code
                </label>
                <input
                  value={docCode}
                  onChange={(e) => setDocCode(e.target.value)}
                  placeholder="e.g. FEE-07"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document Title *
                </label>
                <input
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. Fee Structure 2026-27"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Issuing Authority *
                </label>
                <input
                  value={docAuthority}
                  onChange={(e) => setDocAuthority(e.target.value)}
                  placeholder="School Management Committee"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reference Number
                </label>
                <input
                  value={docNo}
                  onChange={(e) => setDocNo(e.target.value)}
                  placeholder="IPS/DOC/2026/09"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Valid Upto
                </label>
                <input
                  value={docValid}
                  onChange={(e) => setDocValid(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Publish Document
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="font-display text-xl font-semibold">
                  Active Disclosure Documents ({disclosureDocs.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-200">
                {disclosureDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-xs font-mono text-slate-500">
                        {doc.code} · {doc.validUpto}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">{doc.title}</p>
                      <p className="text-xs text-slate-600">{doc.authority}</p>
                    </div>
                    <button
                      onClick={() => {
                        deleteDisclosureDoc(doc.id);
                        pushToast({ type: 'info', title: 'Document removed' });
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label={`Delete ${doc.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SCHOOL PAYMENT QR CODE */}
        {tab === 'payment' && (
          <form onSubmit={handleSaveQr} className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold">UPI & School QR Code Settings</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official School UPI ID
                </label>
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payee Account Name
                </label>
                <input
                  value={upiPayeeName}
                  onChange={(e) => setUpiPayeeName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Custom QR Image URL (optional)
                </label>
                <input
                  value={customQrUrl}
                  onChange={(e) => setCustomQrUrl(e.target.value)}
                  placeholder="Leave blank to use auto-generated UPI QR"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Or Upload Bank QR Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrFile}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-700 file:font-semibold hover:file:bg-slate-200"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save QR Configuration
                </button>
                {customQrUrl && (
                  <button
                    type="button"
                    onClick={() => setCustomQrUrl('')}
                    className="px-4 py-2.5 border border-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-100 cursor-pointer"
                  >
                    Use Auto QR
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center text-center">
              <p className="text-xs font-semibold text-slate-500 mb-3">
                Student Portal Payment Modal Preview
              </p>
              <QrCodeGraphic value={`upi://pay?pa=${upiId}&pn=${upiPayeeName}`} customUrl={customQrUrl} size={190} />
              <p className="text-sm font-semibold text-slate-900 mt-4">{upiPayeeName}</p>
              <p className="text-xs font-mono text-slate-600 mt-0.5">{upiId}</p>
            </div>
          </form>
        )}

        {/* TAB 4: USER & LOGIN ID MANAGEMENT */}
        {tab === 'users' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddUser}
              className="bg-white border border-slate-200 rounded-2xl p-6 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Rakesh Kumar"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Login ID</label>
                <input
                  value={userLoginId}
                  onChange={(e) => setUserLoginId(e.target.value)}
                  placeholder="TCH-09B"
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="principal">Principal</option>
                  <option value="clerk">Clerk</option>
                  <option value="teacher">Teacher</option>
                  <option value="student">Student</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Class / Dept
                </label>
                <input
                  value={userDept}
                  onChange={(e) => setUserDept(e.target.value)}
                  placeholder="Class IX - B"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  placeholder="9835012345"
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 py-2 px-4 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer h-[34px]"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Create ID
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-5 whitespace-nowrap">Login ID</th>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Role & Scope</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-5 text-right whitespace-nowrap">Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-5 font-mono text-xs text-slate-700 whitespace-nowrap">
                          {u.loginId}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{u.fullName}</div>
                          <div className="text-[11px] text-slate-500 font-mono">{u.phone}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="capitalize font-medium text-slate-800">{u.role}</div>
                          <div className="text-[11px] text-slate-500">{u.departmentOrClass}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              u.status === 'Active' ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                resetUserPassword(u.id);
                                pushToast({
                                  type: 'info',
                                  title: `Password reset for ${u.loginId}`,
                                  description: 'Temporary reset link sent to registered phone.',
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
                            >
                              <KeyRound className="w-3 h-3" />
                              Reset
                            </button>
                            <button
                              onClick={() => {
                                toggleUserBlock(u.id);
                                pushToast({
                                  type: 'warning',
                                  title:
                                    u.status === 'Active'
                                      ? `${u.loginId} blocked`
                                      : `${u.loginId} reactivated`,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
                            >
                              {u.status === 'Active' ? (
                                <>
                                  <Ban className="w-3 h-3 text-red-600" />
                                  Block
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                                  Unblock
                                </>
                              )}
                            </button>
                            {u.role !== 'admin' && (
                              <button
                                onClick={() => {
                                  deleteUser(u.id);
                                  pushToast({ type: 'info', title: `Deleted ${u.loginId}` });
                                }}
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                                aria-label={`Delete ${u.fullName}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        </div>
      </main>
    </div>
  );
};
