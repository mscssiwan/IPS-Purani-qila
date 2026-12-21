import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Megaphone,
  Trash2,
  Video,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { AppRoute } from '../types';

interface TeacherPanelProps {
  onNavigate: (route: AppRoute) => void;
}

type TeacherTab = 'attendance' | 'homework' | 'notices' | 'online';

export const TeacherPanel: React.FC<TeacherPanelProps> = ({ onNavigate }) => {
  const {
    students,
    activeTeacherName,
    saveAttendance,
    homework,
    addHomework,
    deleteHomework,
    classNotices,
    addClassNotice,
    deleteClassNotice,
    onlineClass,
    updateOnlineClass,
    pushToast,
  } = useSchool();

  const [tab, setTab] = useState<TeacherTab>('attendance');

  // Scoped strictly to Class X - Section A
  const classStudents = useMemo(
    () => students.filter((s) => s.className === 'X' && s.section === 'A'),
    [students]
  );

  const [attendanceMap, setAttendanceMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    students
      .filter((s) => s.className === 'X' && s.section === 'A')
      .forEach((s) => {
        map[s.id] = true;
      });
    return map;
  });

  // Homework form
  const [hwSubject, setHwSubject] = useState('Mathematics');
  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDue, setHwDue] = useState('24 Dec 2026');

  // Class Notice form
  const [cnTitle, setCnTitle] = useState('');
  const [cnBody, setCnBody] = useState('');

  // Online Class form
  const [ocSubject, setOcSubject] = useState(onlineClass.subject);
  const [ocTopic, setOcTopic] = useState(onlineClass.topic);
  const [ocPlatform, setOcPlatform] = useState<'Google Meet' | 'Zoom'>(onlineClass.platform);
  const [ocLink, setOcLink] = useState(onlineClass.link);
  const [ocTiming, setOcTiming] = useState(onlineClass.timing);

  const presentCount = classStudents.filter((s) => attendanceMap[s.id] ?? true).length;
  const absentCount = classStudents.length - presentCount;

  const handleSaveAttendance = () => {
    const finalMap: Record<string, boolean> = {};
    classStudents.forEach((s) => {
      finalMap[s.id] = attendanceMap[s.id] ?? true;
    });
    saveAttendance(finalMap);
    pushToast({
      type: 'success',
      title: 'Attendance saved for Class X - A',
      description: `${presentCount} present, ${absentCount} absent — synced live to student & principal portals.`,
    });
  };

  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    addHomework({
      className: 'X',
      section: 'A',
      subject: hwSubject,
      title: hwTitle.trim(),
      description: hwDesc.trim() || 'Complete the assigned questions neatly in your notebook.',
      dueDate: hwDue,
      teacherName: activeTeacherName,
    });
    setHwTitle('');
    setHwDesc('');
    pushToast({
      type: 'success',
      title: 'Homework posted to Class X - A',
      description: 'Visible immediately inside the Student Portal.',
    });
  };

  const handleAddClassNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cnTitle.trim() || !cnBody.trim()) return;
    addClassNotice({
      className: 'X',
      section: 'A',
      title: cnTitle.trim(),
      body: cnBody.trim(),
      author: activeTeacherName,
    });
    setCnTitle('');
    setCnBody('');
    pushToast({ type: 'success', title: 'Class notice circulated to Class X - A' });
  };

  const handleSaveOnlineClass = (e: React.FormEvent) => {
    e.preventDefault();
    updateOnlineClass({
      className: 'X',
      section: 'A',
      subject: ocSubject,
      topic: ocTopic,
      platform: ocPlatform,
      link: ocLink,
      timing: ocTiming,
      teacherName: activeTeacherName,
    });
    pushToast({
      type: 'success',
      title: `${ocPlatform} link updated`,
      description: 'Students can now join via the Join Online Class button.',
    });
  };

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
            <BookOpen className="w-5 h-5 text-[#062C22] shrink-0 hidden sm:block" />
            <h1 className="font-display text-base sm:text-lg font-semibold truncate">
              Teacher Portal — Class X, Section A
            </h1>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-500 hidden md:block whitespace-nowrap">
          {activeTeacherName} · Assigned Class Only
        </span>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
          {[
            { id: 'attendance' as TeacherTab, label: 'Online Attendance', icon: ClipboardCheck },
            { id: 'homework' as TeacherTab, label: 'Homework Manager', icon: BookOpen },
            { id: 'notices' as TeacherTab, label: 'Class Notice Board', icon: Megaphone },
            { id: 'online' as TeacherTab, label: 'Online Class Link', icon: Video },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 active:scale-[0.97] cursor-pointer ${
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
        {/* 1. ONLINE ATTENDANCE */}
        {tab === 'attendance' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50">
              <div>
                <h2 className="font-display text-xl font-semibold">
                  Daily Attendance — Class X, Section A
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                  {presentCount} Present · {absentCount} Absent · {classStudents.length} Students
                </p>
              </div>
              <button
                onClick={handleSaveAttendance}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save Attendance
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {classStudents.map((stu) => {
                const isPresent = attendanceMap[stu.id] ?? true;
                const pct = ((stu.presentDays / Math.max(stu.totalWorkingDays, 1)) * 100).toFixed(1);
                return (
                  <div
                    key={stu.id}
                    className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-xs text-slate-500 w-7 tabular-nums">
                        #{String(stu.rollNo).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{stu.name}</p>
                        <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {stu.presentDays}/{stu.totalWorkingDays} days ({pct}%)
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setAttendanceMap((prev) => ({ ...prev, [stu.id]: true }))}
                        className={`px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.96] cursor-pointer ${
                          isPresent
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttendanceMap((prev) => ({ ...prev, [stu.id]: false }))}
                        className={`px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.96] cursor-pointer ${
                          !isPresent
                            ? 'bg-red-600 text-white'
                            : 'bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Absent
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. HOMEWORK MANAGER */}
        {tab === 'homework' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddHomework}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold">Post Homework (Class X-A)</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <select
                    value={hwSubject}
                    onChange={(e) => setHwSubject(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option>Mathematics</option>
                    <option>Science (Physics)</option>
                    <option>Science (Chemistry)</option>
                    <option>English Literature</option>
                    <option>Social Science</option>
                    <option>Hindi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Due Date
                  </label>
                  <input
                    value={hwDue}
                    onChange={(e) => setHwDue(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assignment Title *
                </label>
                <input
                  value={hwTitle}
                  onChange={(e) => setHwTitle(e.target.value)}
                  placeholder="e.g. Quadratic Equations Exercise 4.2"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={hwDesc}
                  onChange={(e) => setHwDesc(e.target.value)}
                  placeholder="Page numbers, submission format..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Publish Homework
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
              {homework.map((hw) => (
                <div key={hw.id} className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {hw.subject} · Due {hw.dueDate}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{hw.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{hw.description}</p>
                  </div>
                  <button
                    onClick={() => {
                      deleteHomework(hw.id);
                      pushToast({ type: 'info', title: 'Homework deleted' });
                    }}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label="Delete homework"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. CLASS NOTICE BOARD */}
        {tab === 'notices' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddClassNotice}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold">Circulate Class Notice</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notice Title *
                </label>
                <input
                  value={cnTitle}
                  onChange={(e) => setCnTitle(e.target.value)}
                  placeholder="e.g. Lab coat mandatory tomorrow"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message *
                </label>
                <textarea
                  rows={4}
                  value={cnBody}
                  onChange={(e) => setCnBody(e.target.value)}
                  placeholder="Details visible only to Class X - Section A students..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Post to Class X-A
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
              {classNotices.map((cn) => (
                <div key={cn.id} className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {cn.date} · {cn.author}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{cn.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{cn.body}</p>
                  </div>
                  <button
                    onClick={() => deleteClassNotice(cn.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label="Delete class notice"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. ONLINE CLASS LINK */}
        {tab === 'online' && (
          <form
            onSubmit={handleSaveOnlineClass}
            className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold">
              Manage Live Online Class Link (Class X-A)
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Platform</label>
                <select
                  value={ocPlatform}
                  onChange={(e) => setOcPlatform(e.target.value as 'Google Meet' | 'Zoom')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>Google Meet</option>
                  <option>Zoom</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Timing</label>
                <input
                  value={ocTiming}
                  onChange={(e) => setOcTiming(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
              <input
                value={ocSubject}
                onChange={(e) => setOcSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Session Topic
              </label>
              <input
                value={ocTopic}
                onChange={(e) => setOcTopic(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Meeting URL
              </label>
              <input
                value={ocLink}
                onChange={(e) => setOcLink(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                required
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Update Live Class Link
            </button>
          </form>
        )}
        </div>
      </main>
    </div>
  );
};
