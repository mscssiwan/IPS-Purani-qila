import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CreditCard,
  ExternalLink,
  GraduationCap,
  Video,
  X,
} from 'lucide-react';
import { QrCodeGraphic } from '../components/QrCodeGraphic';
import { formatINR, useSchool } from '../context/SchoolContext';
import { AppRoute } from '../types';

interface StudentPanelProps {
  onNavigate: (route: AppRoute) => void;
}

export const StudentPanel: React.FC<StudentPanelProps> = ({ onNavigate }) => {
  const {
    students,
    activeStudentId,
    setActiveStudentId,
    settings,
    homework,
    classNotices,
    onlineClass,
    syllabus,
    payStudentDues,
    pushToast,
  } = useSchool();

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [targetFeeId, setTargetFeeId] = useState<'all' | string>('all');
  const [utrInput, setUtrInput] = useState('');

  const student = useMemo(
    () => students.find((s) => s.id === activeStudentId) || students[0],
    [students, activeStudentId]
  );

  const aarav = students.find((s) => s.id === 'stu-1') || students[0];
  const rohan = students.find((s) => s.id === 'stu-15') || students[1];

  const attendancePct =
    student.totalWorkingDays > 0
      ? ((student.presentDays / student.totalWorkingDays) * 100).toFixed(1)
      : '0.0';

  const isPremium = student.monthsPending === 0;

  const paymentAmount = useMemo(() => {
    if (targetFeeId === 'all') return student.dueAmount;
    const entry = student.feeLedger.find((f) => f.id === targetFeeId);
    return entry?.amount || 0;
  }, [targetFeeId, student]);

  const handleOpenPay = (feeId: 'all' | string = 'all') => {
    setTargetFeeId(feeId);
    setUtrInput(`UTR${Date.now().toString().slice(-8)}`);
    setPayModalOpen(true);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrInput.trim()) return;
    payStudentDues(student.id, utrInput.trim(), targetFeeId);
    setPayModalOpen(false);
    pushToast({
      type: 'success',
      title: 'Fee payment recorded',
      description:
        targetFeeId === 'all'
          ? 'All dues cleared! Premium Active Digital ID Card restored.'
          : 'Monthly installment marked Paid.',
    });
  };

  const initials = student.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-slate-900 islamic-pattern-light">
      {/* Top Bar */}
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
            <GraduationCap className="w-5 h-5 text-[#062C22] shrink-0 hidden sm:block" />
            <h1 className="font-display text-base sm:text-lg font-semibold truncate">
              Student Portal — {student.name}
            </h1>
          </div>
        </div>

        {/* Demo Toggle: Regular Student vs Fee-Delayed Student */}
        <div className="inline-flex items-center bg-slate-100 p-1 rounded-lg gap-1 shrink-0">
          <button
            onClick={() => setActiveStudentId(aarav.id)}
            className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              student.id === aarav.id
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Aarav (Regular)
          </button>
          <button
            onClick={() => setActiveStudentId(rohan.id)}
            className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              student.id === rohan.id
                ? 'bg-white text-red-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rohan (Fee Delayed)
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* TOP ROW: DYNAMIC DIGITAL ID CARD + PROFILE OVERVIEW */}
        <section className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* DYNAMIC FEE-BASED DIGITAL STUDENT ID CARD */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div key={`${student.id}-${isPremium}`} className="tab-panel-enter flex-1 flex flex-col">
            {isPremium ? (
              /* PREMIUM ACTIVE TIER — Modern Islamic Emerald & Antique Gold Card with Shine Sweep */
              <div className="relative rounded-2xl p-[2px] bg-gradient-to-br from-[#F3D785] via-[#D4AF37] to-[#0F766E] shadow-xl overflow-hidden flex-1 flex">
                <div className="relative w-full rounded-[14px] bg-gradient-to-br from-[#041E17] via-[#063629] to-[#0D523E] text-white p-6 overflow-hidden flex flex-col justify-between">
                  {/* Subtle Islamic geometric pattern */}
                  <div
                    className="pointer-events-none absolute inset-0 islamic-pattern-overlay opacity-70"
                    aria-hidden="true"
                  />
                  {/* Glossy diagonal shine animation */}
                  <div
                    className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-id-shine"
                    aria-hidden="true"
                  />

                  <div className="flex items-start justify-between gap-3 relative z-10">
                    <div>
                      <p className="font-display text-base font-semibold text-[#F3D785]">
                        {settings.schoolName}
                      </p>
                      <p className="text-[11px] text-emerald-100/80">
                        CBSE Affiliation No. {settings.affiliationNo} · Session 2026-27
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold tracking-wide whitespace-nowrap shrink-0">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      PREMIUM ACTIVE
                    </span>
                  </div>

                  <div className="my-6 flex items-center gap-4 relative z-10">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#F3D785] to-[#D4AF37] text-[#041E17] font-display font-bold text-2xl flex items-center justify-center shadow-lg shrink-0 ring-2 ring-white/30">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-2xl font-semibold text-white truncate">
                        {student.name}
                      </h2>
                      <p className="text-xs text-[#F3D785] font-medium mt-0.5">
                        Class {student.className} · Section {student.section} · Roll #{student.rollNo}
                      </p>
                      <p className="text-[11px] font-mono text-emerald-100/85 mt-1">
                        Adm No: {student.admissionNo}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/15 grid grid-cols-2 gap-3 text-[11px] relative z-10">
                    <div>
                      <span className="text-emerald-200/75 block">PEN Number</span>
                      <span className="font-mono font-semibold text-white">{student.penNo}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75 block">APAAR ID</span>
                      <span className="font-mono font-semibold text-white">{student.apaarId}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75 block">Guardian</span>
                      <span className="font-medium text-white">{student.parentName}</span>
                    </div>
                    <div>
                      <span className="text-emerald-200/75 block">Blood Group / DOB</span>
                      <span className="font-medium text-white">
                        {student.bloodGroup} · {student.dob}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* FEE-DELAYED LOW TIER — Dull Desaturated Grayscale, Dashed Border & Warning Strip */
              <div className="rounded-2xl border-2 border-dashed border-slate-400 bg-slate-200/80 text-slate-600 p-6 flex flex-col justify-between flex-1 grayscale-[85%] opacity-90">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-semibold text-slate-700">
                      {settings.schoolName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      CBSE Affiliation No. {settings.affiliationNo} · Session 2026-27
                    </p>
                  </div>
                  <span className="text-[10px] font-bold tracking-wide text-slate-600 border border-dashed border-slate-500 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                    RESTRICTED TIER
                  </span>
                </div>

                <div className="my-6 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-slate-300 border border-dashed border-slate-400 text-slate-600 font-display font-bold text-2xl flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-semibold text-slate-700 truncate">
                      {student.name}
                    </h2>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">
                      Class {student.className} · Section {student.section} · Roll #{student.rollNo}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 mt-1">
                      Adm No: {student.admissionNo}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-dashed border-slate-400 grid grid-cols-2 gap-3 text-[11px] mb-4">
                  <div>
                    <span className="text-slate-500 block">PEN Number</span>
                    <span className="font-mono font-semibold text-slate-700">{student.penNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">APAAR ID</span>
                    <span className="font-mono font-semibold text-slate-700">{student.apaarId}</span>
                  </div>
                </div>

                {/* Clear un-grayscaled amber/red warning strip */}
                <div className="grayscale-0 opacity-100 -mx-2 -mb-2 rounded-xl bg-red-50 border border-red-300 text-red-900 px-4 py-3 flex items-start gap-2.5 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>Fee Pending – Clear dues to restore Premium ID status.</span>
                </div>
              </div>
            )}
            </div>
          </div>

          {/* PROFILE OVERVIEW GRID */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-medium text-slate-500">Student Profile Overview</p>
                  <h2 className="font-display text-2xl font-semibold text-slate-900 mt-0.5">
                    {student.name}
                  </h2>
                </div>
                {student.dueAmount > 0 ? (
                  <button
                    onClick={() => handleOpenPay('all')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Pay Pending Dues ({formatINR(student.dueAmount)})
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700">
                    All Fees Cleared · Good Standing
                  </span>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-5 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Admission No.</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">
                    {student.admissionNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">PEN Number</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">{student.penNo}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">APAAR ID</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">
                    {student.apaarId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Class / Section</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    Class {student.className} - {student.section}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Roll Number</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                    {student.rollNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Guardian / Phone</p>
                  <p className="font-medium text-slate-900 mt-0.5">{student.parentName}</p>
                </div>
              </div>
            </div>

            {/* Attendance Metrics Bar */}
            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-slate-500">Total Present Days</p>
                <p className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-0.5">
                  {student.presentDays}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Working Days</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-0.5">
                  {student.totalWorkingDays}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Attendance %</p>
                <p className="font-mono text-2xl font-semibold text-[#062C22] tabular-nums mt-0.5">
                  {attendancePct}%
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* MIDDLE ROW: ONLINE CLASS + HOMEWORK + NOTICES */}
        <section className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Online Class + Syllabus */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#062C22] text-white rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#EAD282]">
                  Live Session · {onlineClass.platform}
                </span>
                <Video className="w-5 h-5 text-[#EAD282]" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold">{onlineClass.subject}</h3>
                <p className="text-xs text-slate-200 mt-1">{onlineClass.topic}</p>
                <p className="text-xs font-mono text-slate-300 mt-2">{onlineClass.timing}</p>
              </div>
              <a
                href={onlineClass.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#EAD282] text-[#041E17] text-xs font-bold transition-colors"
              >
                Join Online Class
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Syllabus Progress
              </h3>
              <div className="space-y-3.5">
                {syllabus.map((syl) => {
                  const pct = Math.round((syl.chaptersCompleted / syl.totalChapters) * 100);
                  return (
                    <div key={syl.id}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900">{syl.subject}</span>
                        <span className="font-mono text-slate-600 tabular-nums">
                          {syl.chaptersCompleted}/{syl.totalChapters} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-1.5">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full bg-[#0F5A46] rounded-full transition-all duration-700 ease-out"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">{syl.currentUnit}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Assigned Homework & Class Notices */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-[#062C22]" />
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  Assigned Homework
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {homework.map((hw) => (
                  <div key={hw.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#0F5A46]">{hw.subject}</span>
                      <span className="font-mono">Due {hw.dueDate}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 mt-1">{hw.title}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{hw.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-display text-xl font-semibold text-slate-900 mb-4">
                Class Notices (Class {student.className} - {student.section})
              </h3>
              <div className="divide-y divide-slate-100">
                {classNotices.map((cn) => (
                  <div key={cn.id} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="text-xs text-slate-500">
                      {cn.date} · {cn.author}
                    </p>
                    <h4 className="text-sm font-semibold text-slate-900 mt-0.5">{cn.title}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{cn.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM ROW: MONTH-WISE FEE LEDGER & QR PAYMENT */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Fee Ledger — Academic Session 2026-27
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Monthly Tuition Fee: {formatINR(student.monthlyFee)} · Total Pending:{' '}
                <span
                  className={`font-mono font-semibold ${
                    student.dueAmount > 0 ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {formatINR(student.dueAmount)}
                </span>
              </p>
            </div>
            {student.dueAmount > 0 && (
              <button
                onClick={() => handleOpenPay('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Pay All Dues ({formatINR(student.dueAmount)})
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100/80 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-6">Month</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Paid Date / UTR</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {student.feeLedger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-6 font-medium text-slate-900">{entry.month}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      {formatINR(entry.amount)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          entry.status === 'Paid' ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 hidden sm:table-cell">
                      {entry.status === 'Paid' ? `${entry.paidDate} · ${entry.utr}` : '—'}
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      {entry.status === 'Pending' ? (
                        <button
                          onClick={() => handleOpenPay(entry.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold cursor-pointer"
                        >
                          Pay Fees
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Receipt Ready</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* SCHOOL UPI QR PAYMENT MODAL */}
      {payModalOpen && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-[#041E17]/80 backdrop-blur-sm p-4 animate-backdrop-in">
          <div className="animate-modal-in w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#062C22] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold">Pay School Fees via UPI</h3>
                <p className="text-xs text-slate-300 mt-0.5">{settings.upiPayeeName}</p>
              </div>
              <button
                onClick={() => setPayModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg cursor-pointer"
                aria-label="Close payment modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="p-6 space-y-4">
              <div className="flex flex-col items-center text-center bg-slate-50 border border-slate-200 rounded-xl p-5">
                <QrCodeGraphic
                  value={`upi://pay?pa=${settings.upiId}&pn=${settings.upiPayeeName}&am=${paymentAmount}`}
                  customUrl={settings.customQrUrl}
                  size={170}
                />
                <p className="font-mono text-xs text-slate-600 mt-3">{settings.upiId}</p>
                <p className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {formatINR(paymentAmount)}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {targetFeeId === 'all' ? 'Clearing all pending months' : 'Single month installment'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Enter UPI UTR / Transaction ID
                </label>
                <input
                  value={utrInput}
                  onChange={(e) => setUtrInput(e.target.value)}
                  placeholder="12-digit UTR number"
                  className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Submit Payment & Update ID Status
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
