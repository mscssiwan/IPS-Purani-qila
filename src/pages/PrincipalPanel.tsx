import React, { useMemo } from 'react';
import { ArrowLeft, ExternalLink, Landmark, MessageSquare } from 'lucide-react';
import { FeeZoneDashboard } from '../components/FeeZoneDashboard';
import { formatINR, useSchool } from '../context/SchoolContext';
import { AppRoute } from '../types';

interface PrincipalPanelProps {
  onNavigate: (route: AppRoute) => void;
}

export const PrincipalPanel: React.FC<PrincipalPanelProps> = ({ onNavigate }) => {
  const { students, teacherActivity, whatsappLogs, settings } = useSchool();

  const analytics = useMemo(() => {
    const totalExpected = students.reduce((sum, s) => sum + s.monthlyFee, 0);
    const yellowAmount = students
      .filter((s) => s.feeZone === 'yellow')
      .reduce((sum, s) => sum + s.dueAmount, 0);
    const redAmount = students
      .filter((s) => s.feeZone === 'red')
      .reduce((sum, s) => sum + s.dueAmount, 0);
    const pendingAccounts = students.filter((s) => s.feeZone !== 'green').length;
    const totalPresent = students.reduce((sum, s) => sum + s.presentDays, 0);
    const totalWorking = students.reduce((sum, s) => sum + s.totalWorkingDays, 0);
    const avgAttendance = totalWorking > 0 ? (totalPresent / totalWorking) * 100 : 0;

    return {
      totalExpected,
      totalOverdue: yellowAmount + redAmount,
      pendingAccounts,
      avgAttendance,
    };
  }, [students]);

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
            <Landmark className="w-5 h-5 text-[#062C22] shrink-0 hidden sm:block" />
            <h1 className="font-display text-base sm:text-lg font-semibold truncate">
              Principal Desk — Operations & Fee Control
            </h1>
          </div>
        </div>
        <div className="text-xs font-mono text-slate-500 hidden md:block whitespace-nowrap shrink-0">
          Dr. Anjali Mukherjee · #/principal-desk
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Expected Monthly Fee</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
              {formatINR(analytics.totalExpected)}
            </p>
            <p className="text-xs text-slate-500 mt-1">{students.length} enrolled sample records</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Average Attendance</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
              {analytics.avgAttendance.toFixed(1)}%
            </p>
            <p className="text-xs text-emerald-700 mt-1">Session 2026-27 cumulative</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Total Overdue Dues</p>
            <p className="font-mono text-2xl font-semibold text-red-700 mt-1 tabular-nums">
              {formatINR(analytics.totalOverdue)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Across {analytics.pendingAccounts} accounts
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">WhatsApp Batches Sent</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 mt-1 tabular-nums">
              {whatsappLogs.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">Authorized dispatches</p>
          </div>
        </section>

        <section>
          <FeeZoneDashboard verifierLabel="Principal" showWhatsAppLog={false} />
        </section>

        <section className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="font-display text-xl font-semibold text-slate-900">
              Recent Teacher Activity
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live updates synced from classroom portals
            </p>
            <div className="mt-4 divide-y divide-slate-100">
              {teacherActivity.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">{item.teacherName}</span>
                    <span className="font-mono">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{item.action}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {item.classLabel} · {item.subject}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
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
              <div className="mt-6 py-10 px-4 text-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500">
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
        </section>
      </main>
    </div>
  );
};
