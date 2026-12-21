import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { formatINR, useSchool } from '../context/SchoolContext';
import { FeeZone, StudentRecord } from '../types';

interface FeeZoneDashboardProps {
  verifierLabel?: 'Principal' | 'System Admin';
  showWhatsAppLog?: boolean;
}

export const WhatsAppLogCard: React.FC = () => {
  const { whatsappLogs, settings } = useSchool();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-slate-900">
            Verified WhatsApp Reminder Log
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Includes direct wa.me preview links per parent
          </p>
        </div>
        <MessageSquare className="w-5 h-5 text-emerald-600" />
      </div>

      {whatsappLogs.length === 0 ? (
        <div className="mt-4 py-8 px-4 text-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500">
          No reminders dispatched yet. Click the{' '}
          <strong className="text-red-700">Red Zone</strong> or{' '}
          <strong className="text-amber-700">Yellow Zone</strong> card above to verify and send bulk reminders.
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {whatsappLogs.map((log) => (
            <div
              key={log.id}
              className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900">
                  {log.zone === 'red' ? 'Red Zone' : 'Yellow Zone'} · {log.recipientCount}{' '}
                  Recipients ({log.language})
                </span>
                <span className="font-mono text-slate-500">{log.sentAt}</span>
              </div>
              <p className="text-xs text-slate-700 whitespace-pre-line bg-white border border-slate-200 rounded-lg p-3">
                {log.messagePreview}
              </p>
              <div className="flex flex-wrap gap-2">
                {log.recipients.map((rec, i) => {
                  const waText = encodeURIComponent(
                    `Dear ${rec.parentName}, gentle reminder from ${settings.schoolName}: fee dues of ${formatINR(rec.dueAmount)} for ${rec.studentName} are pending. UPI: ${settings.upiId}`
                  );
                  return (
                    <a
                      key={i}
                      href={`https://wa.me/91${rec.phone}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50"
                    >
                      <span>{rec.studentName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const FeeZoneDashboard: React.FC<FeeZoneDashboardProps> = ({
  verifierLabel = 'Principal',
  showWhatsAppLog = true,
}) => {
  const { students, settings, logWhatsAppReminder, pushToast } = useSchool();

  const [activeZone, setActiveZone] = useState<FeeZone | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [msgLanguage, setMsgLanguage] = useState<'Bilingual' | 'Hindi' | 'English'>('Bilingual');

  const analytics = useMemo(() => {
    const greenStudents = students.filter((s) => s.feeZone === 'green');
    const yellowStudents = students.filter((s) => s.feeZone === 'yellow');
    const redStudents = students.filter((s) => s.feeZone === 'red');

    const greenAmount = greenStudents.reduce((sum, s) => sum + s.monthlyFee, 0);
    const yellowAmount = yellowStudents.reduce((sum, s) => sum + s.dueAmount, 0);
    const redAmount = redStudents.reduce((sum, s) => sum + s.dueAmount, 0);

    return {
      greenStudents,
      yellowStudents,
      redStudents,
      greenAmount,
      yellowAmount,
      redAmount,
    };
  }, [students]);

  const zoneStudents = useMemo<StudentRecord[]>(() => {
    if (!activeZone) return [];
    const base =
      activeZone === 'green'
        ? analytics.greenStudents
        : activeZone === 'yellow'
        ? analytics.yellowStudents
        : analytics.redStudents;
    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return base.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.phone.includes(q)
    );
  }, [activeZone, analytics, searchQuery]);

  const openZoneModal = (zone: FeeZone) => {
    setActiveZone(zone);
    setSearchQuery('');
    const list =
      zone === 'green'
        ? analytics.greenStudents
        : zone === 'yellow'
        ? analytics.yellowStudents
        : analytics.redStudents;
    const initialSelection: Record<string, boolean> = {};
    list.forEach((s) => {
      initialSelection[s.id] = zone !== 'green';
    });
    setSelectedIds(initialSelection);
  };

  const selectedRecipients = useMemo(() => {
    if (!activeZone) return [];
    const base =
      activeZone === 'green'
        ? analytics.greenStudents
        : activeZone === 'yellow'
        ? analytics.yellowStudents
        : analytics.redStudents;
    return base.filter((s) => selectedIds[s.id]);
  }, [activeZone, analytics, selectedIds]);

  const allVisibleChecked =
    zoneStudents.length > 0 && zoneStudents.every((s) => selectedIds[s.id]);

  const toggleSelectAll = () => {
    const next = { ...selectedIds };
    const targetState = !allVisibleChecked;
    zoneStudents.forEach((s) => {
      next[s.id] = targetState;
    });
    setSelectedIds(next);
  };

  const buildMessagePreview = (sampleStudent?: StudentRecord) => {
    const name = sampleStudent?.name || '{Student Name}';
    const cls = sampleStudent ? `${sampleStudent.className}-${sampleStudent.section}` : '{Class}';
    const amt = sampleStudent ? formatINR(sampleStudent.dueAmount) : '{Due Amount}';
    const months = sampleStudent?.monthsPending || 2;

    if (msgLanguage === 'Hindi') {
      return `सादर अभिभावक, ${settings.schoolName} से विनम्र निवेदन है कि आपके बच्चे ${name} (कक्षा ${cls}) की ${months} माह की कुल स्कूल फीस ${amt} लंबित है। कृपया शीघ्र UPI (${settings.upiId}) अथवा विद्यालय कार्यालय में जमा कराकर रसीद प्राप्त करें। धन्यवाद — ${verifierLabel === 'Principal' ? 'प्रधानाचार्य' : 'प्रशासनिक कार्यालय'}।`;
    }
    if (msgLanguage === 'English') {
      return `Dear Parent, this is a polite reminder from ${settings.schoolName} that school fee dues of ${amt} (${months} month${months > 1 ? 's' : ''}) are pending for ${name} (Class ${cls}). Kindly clear the balance via UPI (${settings.upiId}) or at the school office at the earliest. — ${verifierLabel}`;
    }
    return `Dear Parent / सादर अभिभावक,\nSchool fee dues of ${amt} (${months} month${months > 1 ? 's' : ''}) are pending for ${name} (Class ${cls}) at ${settings.schoolName}.\nकृपया लंबित फीस शीघ्र UPI (${settings.upiId}) अथवा कार्यालय में जमा करें। — ${verifierLabel}`;
  };

  const handleConfirmSend = () => {
    if (!activeZone || selectedRecipients.length === 0) return;
    logWhatsAppReminder({
      zone: activeZone,
      recipientCount: selectedRecipients.length,
      language: msgLanguage,
      messagePreview: buildMessagePreview(selectedRecipients[0]),
      recipients: selectedRecipients.map((s) => ({
        studentName: s.name,
        parentName: s.parentName,
        phone: s.phone,
        dueAmount: s.dueAmount,
      })),
    });
    pushToast({
      type: 'success',
      title: `WhatsApp reminders queued for ${selectedRecipients.length} parents`,
      description: `Verified by ${verifierLabel} · Delivery log updated with wa.me links.`,
    });
    setVerifyOpen(false);
    setActiveZone(null);
  };

  const totalCount = students.length || 1;
  const greenPct = Math.round((analytics.greenStudents.length / totalCount) * 100);
  const yellowPct = Math.round((analytics.yellowStudents.length / totalCount) * 100);
  const redPct = Math.max(0, 100 - greenPct - yellowPct);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Finance
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Fee collection zones, income &amp; expenditure accounts, and verified bulk WhatsApp reminders.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-500 tabular-nums">
          Distribution: {greenPct}% Paid · {yellowPct}% Delayed · {redPct}% Critical
        </div>
      </div>

      {/* Segmented Collection Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-100">
          <div
            style={{ width: `${greenPct}%` }}
            className="bg-emerald-600 transition-all duration-700 ease-out"
            title={`Green Zone: ${greenPct}%`}
          />
          <div
            style={{ width: `${yellowPct}%` }}
            className="bg-amber-500 transition-all duration-700 ease-out"
            title={`Yellow Zone: ${yellowPct}%`}
          />
          <div
            style={{ width: `${redPct}%` }}
            className="bg-red-600 transition-all duration-700 ease-out"
            title={`Red Zone: ${redPct}%`}
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" />
            Green Zone ({analytics.greenStudents.length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
            Yellow Zone ({analytics.yellowStudents.length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-600" />
            Red Zone ({analytics.redStudents.length})
          </span>
        </div>
      </div>

      {/* 3 INTERACTIVE CLICKABLE ZONE CARDS */}
      <div className="grid md:grid-cols-3 gap-5">
        <button
          onClick={() => openZoneModal('green')}
          className="group text-left bg-white hover:bg-emerald-50/40 border border-emerald-200 hover:border-emerald-400 rounded-2xl p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.99] cursor-pointer shadow-sm hover:shadow-xl flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-700">
                Green Zone · Collected / Paid
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-600 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <p className="font-mono text-3xl font-semibold text-emerald-800 mt-3 tabular-nums">
              {formatINR(analytics.greenAmount)}
            </p>
            <p className="text-xs text-slate-600 mt-1">Received this month on time</p>
          </div>
          <div className="mt-6 pt-4 border-t border-emerald-100 flex items-center justify-between text-xs font-semibold text-emerald-800">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {analytics.greenStudents.length} Students
            </span>
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">View Student List →</span>
          </div>
        </button>

        <button
          onClick={() => openZoneModal('yellow')}
          className="group text-left bg-white hover:bg-amber-50/40 border border-amber-200 hover:border-amber-400 rounded-2xl p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.99] cursor-pointer shadow-sm hover:shadow-xl flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-800">
                Yellow Zone · Delayed / Likely to Pay
              </span>
              <Clock className="w-5 h-5 text-amber-600 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <p className="font-mono text-3xl font-semibold text-amber-800 mt-3 tabular-nums">
              {formatINR(analytics.yellowAmount)}
            </p>
            <p className="text-xs text-slate-600 mt-1">Regular payers with 1 month pending</p>
          </div>
          <div className="mt-6 pt-4 border-t border-amber-100 flex items-center justify-between text-xs font-semibold text-amber-800">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {analytics.yellowStudents.length} Students
            </span>
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">Inspect & Remind →</span>
          </div>
        </button>

        <button
          onClick={() => openZoneModal('red')}
          className="group text-left bg-white hover:bg-red-50/40 border border-red-200 hover:border-red-400 rounded-2xl p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.99] cursor-pointer shadow-sm hover:shadow-xl flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-red-700">
                Red Zone · Critical (2–3+ Mo. Due)
              </span>
              <AlertTriangle className="w-5 h-5 text-red-600 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <p className="font-mono text-3xl font-semibold text-red-800 mt-3 tabular-nums">
              {formatINR(analytics.redAmount)}
            </p>
            <p className="text-xs text-slate-600 mt-1">Overdue defaulters requiring follow-up</p>
          </div>
          <div className="mt-6 pt-4 border-t border-red-100 flex items-center justify-between text-xs font-semibold text-red-800">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {analytics.redStudents.length} Students
            </span>
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">Inspect & Remind →</span>
          </div>
        </button>
      </div>

      {/* Optional standalone WhatsApp reminder log */}
      {showWhatsAppLog && <WhatsAppLogCard />}

      {/* ZONE DRILL-DOWN MODAL */}
      {activeZone && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#041E17]/75 backdrop-blur-sm p-3 sm:p-6 animate-backdrop-in">
          <div className="animate-modal-in w-full max-w-5xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div
              className={`px-6 py-4 text-white flex items-center justify-between ${
                activeZone === 'green'
                  ? 'bg-emerald-700'
                  : activeZone === 'yellow'
                  ? 'bg-amber-600'
                  : 'bg-red-700'
              }`}
            >
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold">
                  {activeZone === 'green'
                    ? 'Green Zone — Collected / Paid Students'
                    : activeZone === 'yellow'
                    ? 'Yellow Zone — Slightly Delayed Payers'
                    : 'Red Zone — Critical Fee Defaulters (2–3+ Months Due)'}
                </h2>
                <p className="text-xs text-white/90 mt-0.5">
                  {activeZone === 'green'
                    ? 'All monthly fee dues cleared on schedule.'
                    : 'Uncheck any student to exclude their parent from receiving the WhatsApp reminder.'}
                </p>
              </div>
              <button
                onClick={() => setActiveZone(null)}
                className="p-1.5 text-white/85 hover:text-white rounded-lg cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student, parent, class or phone..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
              </div>

              {activeZone !== 'green' && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-600 tabular-nums">
                    {selectedRecipients.length} selected
                  </span>
                  <button
                    disabled={selectedRecipients.length === 0}
                    onClick={() => setVerifyOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send WhatsApp Reminder
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-auto flex-1">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="sticky top-0 bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    {activeZone !== 'green' && (
                      <th className="py-3 px-4 w-10">
                        <input
                          type="checkbox"
                          checked={allVisibleChecked}
                          onChange={toggleSelectAll}
                          className="w-4 h-4 rounded accent-[#062C22] cursor-pointer"
                          aria-label="Select all students"
                        />
                      </th>
                    )}
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-3 whitespace-nowrap">Roll No.</th>
                    <th className="py-3 px-3 whitespace-nowrap">Class / Sec</th>
                    <th className="py-3 px-3">Parent Name</th>
                    <th className="py-3 px-3 whitespace-nowrap">Phone Number</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Due Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {zoneStudents.map((stu) => (
                    <tr
                      key={stu.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        activeZone !== 'green' && !selectedIds[stu.id] ? 'opacity-50' : ''
                      }`}
                    >
                      {activeZone !== 'green' && (
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedIds[stu.id])}
                            onChange={(e) =>
                              setSelectedIds((prev) => ({ ...prev, [stu.id]: e.target.checked }))
                            }
                            className="w-4 h-4 rounded accent-[#062C22] cursor-pointer"
                            aria-label={`Select ${stu.name}`}
                          />
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{stu.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {stu.admissionNo}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums">{stu.rollNo}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {stu.className} - {stu.section}
                      </td>
                      <td className="py-3 px-3 text-slate-700">{stu.parentName}</td>
                      <td className="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">
                        +91 {stu.phone}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                        {stu.dueAmount > 0 ? (
                          <span
                            className={
                              activeZone === 'red' ? 'text-red-700' : 'text-amber-700'
                            }
                          >
                            {formatINR(stu.dueAmount)}{' '}
                            <span className="text-[10px] font-normal text-slate-500">
                              ({stu.monthsPending} mo)
                            </span>
                          </span>
                        ) : (
                          <span className="text-emerald-700">₹0 (Paid)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {zoneStudents.length === 0 && (
                    <tr>
                      <td
                        colSpan={activeZone !== 'green' ? 7 : 6}
                        className="py-10 text-center text-slate-500 text-sm"
                      >
                        No students matching your search in this zone.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* AUTHORIZATION VERIFICATION POPUP */}
      {verifyOpen && activeZone && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#041E17]/80 backdrop-blur-sm p-4 animate-backdrop-in">
          <div className="animate-modal-in w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#062C22] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#EAD282]" />
                <h3 className="font-display text-xl font-semibold">
                  {verifierLabel} Verification Required
                </h3>
              </div>
              <button
                onClick={() => setVerifyOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg cursor-pointer"
                aria-label="Close verification"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950 flex items-center justify-between gap-4">
                <span>Selected Parent Recipients</span>
                <span className="font-mono text-lg font-bold tabular-nums">
                  {selectedRecipients.length} Students
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Message Language Preview
                </p>
                <div className="inline-flex bg-slate-100 p-1 rounded-lg gap-1">
                  {(['Bilingual', 'Hindi', 'English'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setMsgLanguage(lang)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        msgLanguage === lang
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp Template Preview (Sample: {selectedRecipients[0]?.name})
                </p>
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                  {buildMessagePreview(selectedRecipients[0])}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  onClick={() => setVerifyOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel & Review
                </button>
                <button
                  onClick={handleConfirmSend}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Confirm & Verify Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
