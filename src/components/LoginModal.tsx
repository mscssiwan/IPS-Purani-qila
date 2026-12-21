import React, { useState } from 'react';
import { BookOpen, GraduationCap, ShieldAlert, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { AppRoute } from '../types';

interface LoginModalProps {
  mode: 'student' | 'teacher' | null;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ mode, onClose, onNavigate }) => {
  const { users, setActiveStudentId, setActiveTeacherName, students, pushToast } = useSchool();
  const [loginId, setLoginId] = useState(
    mode === 'teacher' ? 'TCH-10A' : 'STU-2026-1001'
  );
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');

  if (!mode) return null;

  const aarav = students.find((s) => s.id === 'stu-1') || students[0];
  const rohan = students.find((s) => s.id === 'stu-15') || students[1];

  const handleQuickStudent = (studentId: string, label: string) => {
    const matchedStudent = students.find((s) => s.id === studentId);
    if (!matchedStudent) return;
    setActiveStudentId(matchedStudent.id);
    pushToast({
      type: 'success',
      title: `Signed in as ${matchedStudent.name}`,
      description: label,
    });
    onClose();
    onNavigate('student');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanId = loginId.trim().toUpperCase();

    if (mode === 'student') {
      const userRecord = users.find((u) => u.loginId.toUpperCase() === cleanId);
      if (userRecord && userRecord.status === 'Blocked') {
        setError('This login ID is currently blocked by System Administration.');
        return;
      }
      const stu = students.find((s) => s.loginId.toUpperCase() === cleanId) || aarav;
      setActiveStudentId(stu.id);
      pushToast({
        type: 'success',
        title: `Welcome back, ${stu.name}`,
        description: `Class ${stu.className} - Section ${stu.section}`,
      });
      onClose();
      onNavigate('student');
    } else {
      const teacher = users.find(
        (u) => u.role === 'teacher' && u.loginId.toUpperCase() === cleanId
      );
      if (teacher && teacher.status === 'Blocked') {
        setError('This faculty ID is blocked by System Administration.');
        return;
      }
      setActiveTeacherName(teacher?.fullName || 'Mrs. Priya Nair');
      pushToast({
        type: 'success',
        title: `Welcome, ${teacher?.fullName || 'Mrs. Priya Nair'}`,
        description: 'Assigned to Class X - Section A',
      });
      onClose();
      onNavigate('teacher');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#041E17]/75 backdrop-blur-sm p-4 animate-backdrop-in">
      <div className="animate-modal-in w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-[#062C22] px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#EAD282]">
              {mode === 'student' ? (
                <GraduationCap className="w-5 h-5" />
              ) : (
                <BookOpen className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold leading-tight">
                {mode === 'student' ? 'Student Portal Login' : 'Teacher Portal Login'}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {mode === 'student'
                  ? 'Access academics, fees & dynamic ID card'
                  : 'Manage Class X - Section A attendance & homework'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {mode === 'student' && (
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-500">
                Quick Demo Accounts (compare ID Card tiers)
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleQuickStudent(
                      aarav.id,
                      aarav.feeZone === 'green'
                        ? 'Fees paid on time — Premium Active ID Card'
                        : 'Viewing updated account status'
                    )
                  }
                  className="w-full text-left px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] hover:shadow-sm cursor-pointer flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Regular Student — {aarav.name}
                    </div>
                    <div className="text-xs text-emerald-700 mt-0.5">
                      {aarav.monthsPending === 0
                        ? 'All fees paid · Glossy Premium ID Card'
                        : `${aarav.monthsPending} mo. due`}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-medium text-emerald-800 shrink-0">
                    {aarav.loginId}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleQuickStudent(
                      rohan.id,
                      rohan.feeZone === 'green'
                        ? 'Dues cleared — Premium Active ID restored'
                        : 'Fee overdue — Standard Restricted ID Card'
                    )
                  }
                  className="w-full text-left px-4 py-3 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-50 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] hover:shadow-sm cursor-pointer flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Fee-Delayed Student — {rohan.name}
                    </div>
                    <div className="text-xs text-amber-800 mt-0.5">
                      {rohan.monthsPending === 0
                        ? 'Dues cleared · Premium ID restored'
                        : `${rohan.monthsPending} months overdue · Degraded ID Card`}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-medium text-amber-900 shrink-0">
                    {rohan.loginId}
                  </span>
                </button>
              </div>
            </div>
          )}

          {mode === 'student' && (
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <div className="flex-1 h-px bg-slate-200" />
              <span>or enter login ID</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {mode === 'student' ? 'Student Login ID / Admission ID' : 'Faculty Login ID'}
              </label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder={mode === 'student' ? 'STU-2026-1001' : 'TCH-10A'}
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5A46]/30 focus:border-[#0F5A46]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F5A46]/30 focus:border-[#0F5A46]"
                required
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#062C22] hover:bg-[#0A4032] text-white text-sm font-semibold rounded-lg transition-all duration-200 active:scale-[0.98] btn-gold-shimmer cursor-pointer"
            >
              Sign in to {mode === 'student' ? 'Student Portal' : 'Teacher Portal'}
            </button>

            <p className="text-[11px] text-center text-slate-500">
              {mode === 'teacher'
                ? 'Demo Teacher ID: TCH-10A (Mrs. Priya Nair — Class X-A)'
                : 'Demo password is pre-filled for immediate preview.'}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
