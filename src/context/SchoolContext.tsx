import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  CAMPUS_ASSETS,
  INITIAL_CLASS_NOTICES,
  INITIAL_DISCLOSURE_DOCS,
  INITIAL_EVENTS,
  INITIAL_GALLERY,
  INITIAL_HOMEWORK,
  INITIAL_NOTICES,
  INITIAL_ONLINE_CLASS,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_SYLLABUS,
  INITIAL_TEACHER_ACTIVITY,
  INITIAL_USERS,
} from '../data/seedData';
import {
  ClassNoticeItem,
  ContactSubmission,
  DisclosureDoc,
  GalleryItem,
  HomeworkItem,
  ManagedUser,
  NoticeItem,
  OnlineClassInfo,
  SchoolEvent,
  SchoolSettings,
  StudentRecord,
  SyllabusItem,
  TeacherActivityItem,
  ToastMessage,
  WhatsAppLog,
} from '../types';

const STORAGE_KEY = 'ips_siwan_cbse_portal_state_v2';

interface PersistedState {
  settings: SchoolSettings;
  disclosureDocs: DisclosureDoc[];
  notices: NoticeItem[];
  events: SchoolEvent[];
  gallery: GalleryItem[];
  users: ManagedUser[];
  students: StudentRecord[];
  homework: HomeworkItem[];
  classNotices: ClassNoticeItem[];
  onlineClass: OnlineClassInfo;
  syllabus: SyllabusItem[];
  teacherActivity: TeacherActivityItem[];
  whatsappLogs: WhatsAppLog[];
  contactSubmissions: ContactSubmission[];
}

function getDefaultState(): PersistedState {
  return {
    settings: INITIAL_SETTINGS,
    disclosureDocs: INITIAL_DISCLOSURE_DOCS,
    notices: INITIAL_NOTICES,
    events: INITIAL_EVENTS,
    gallery: INITIAL_GALLERY,
    users: INITIAL_USERS,
    students: INITIAL_STUDENTS,
    homework: INITIAL_HOMEWORK,
    classNotices: INITIAL_CLASS_NOTICES,
    onlineClass: INITIAL_ONLINE_CLASS,
    syllabus: INITIAL_SYLLABUS,
    teacherActivity: INITIAL_TEACHER_ACTIVITY,
    whatsappLogs: [],
    contactSubmissions: [],
  };
}

function resolveBundledImage(url: string | undefined, fallback: string): string {
  if (!url) return fallback;
  if (url.includes('shahabuddin_5ea8de5c.jpg')) return CAMPUS_ASSETS.founderPortrait;
  if (url.includes('campus_building_1797783985405.jpg')) return CAMPUS_ASSETS.campusBuilding;
  if (url.includes('science_lab_1797783985075.jpg')) return CAMPUS_ASSETS.scienceLab;
  if (url.includes('school_library_1797783986052.jpg')) return CAMPUS_ASSETS.schoolLibrary;
  if (url.includes('smart_classroom_1797783985588.jpg')) return CAMPUS_ASSETS.smartClassroom;
  if (url.includes('sports_complex_1797783984890.jpg')) return CAMPUS_ASSETS.sportsComplex;
  return url;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    const mergedSettings = { ...defaults.settings, ...(parsed.settings || {}) };
    mergedSettings.founderPhotoUrl = resolveBundledImage(
      mergedSettings.founderPhotoUrl,
      CAMPUS_ASSETS.founderPortrait
    );
    const mergedGallery = (parsed.gallery || defaults.gallery).map((item) => ({
      ...item,
      url: resolveBundledImage(item.url, item.url),
    }));
    return {
      ...defaults,
      ...parsed,
      settings: mergedSettings,
      gallery: mergedGallery,
      onlineClass: { ...defaults.onlineClass, ...(parsed.onlineClass || {}) },
    };
  } catch {
    return getDefaultState();
  }
}

interface SchoolContextValue {
  settings: SchoolSettings;
  disclosureDocs: DisclosureDoc[];
  notices: NoticeItem[];
  events: SchoolEvent[];
  gallery: GalleryItem[];
  users: ManagedUser[];
  students: StudentRecord[];
  homework: HomeworkItem[];
  classNotices: ClassNoticeItem[];
  onlineClass: OnlineClassInfo;
  syllabus: SyllabusItem[];
  teacherActivity: TeacherActivityItem[];
  whatsappLogs: WhatsAppLog[];
  contactSubmissions: ContactSubmission[];
  activeStudentId: string;
  setActiveStudentId: (id: string) => void;
  activeTeacherName: string;
  setActiveTeacherName: (name: string) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  // Admin mutations
  updateSettings: (patch: Partial<SchoolSettings>) => void;
  addDisclosureDoc: (doc: Omit<DisclosureDoc, 'id'>) => void;
  deleteDisclosureDoc: (id: string) => void;
  addUser: (user: Omit<ManagedUser, 'id' | 'lastLogin'>) => void;
  toggleUserBlock: (id: string) => void;
  resetUserPassword: (id: string) => void;
  deleteUser: (id: string) => void;
  // Clerk mutations
  addNotice: (notice: Omit<NoticeItem, 'id'>) => void;
  updateNotice: (id: string, patch: Partial<NoticeItem>) => void;
  deleteNotice: (id: string) => void;
  addEvent: (evt: Omit<SchoolEvent, 'id'>) => void;
  updateEvent: (id: string, patch: Partial<SchoolEvent>) => void;
  deleteEvent: (id: string) => void;
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'dateAdded'>) => void;
  updateGalleryItem: (id: string, patch: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;
  // Teacher mutations
  saveAttendance: (attendanceMap: Record<string, boolean>) => void;
  addHomework: (hw: Omit<HomeworkItem, 'id' | 'assignedDate'>) => void;
  deleteHomework: (id: string) => void;
  addClassNotice: (notice: Omit<ClassNoticeItem, 'id' | 'date'>) => void;
  deleteClassNotice: (id: string) => void;
  updateOnlineClass: (info: OnlineClassInfo) => void;
  // Student / Fee mutations
  payStudentDues: (studentId: string, utr: string, monthsToPay?: 'all' | string) => void;
  // Principal WhatsApp logs
  logWhatsAppReminder: (log: Omit<WhatsAppLog, 'id' | 'sentAt'>) => void;
  // Public Contact
  submitContactForm: (sub: Omit<ContactSubmission, 'id' | 'submittedAt'>) => void;
  resetDemoData: () => void;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [activeStudentId, setActiveStudentId] = useState<string>('stu-1'); // Aarav Sharma by default
  const [activeTeacherName, setActiveTeacherName] = useState<string>('Mrs. Priya Nair');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const todayShort = () => {
    const d = new Date();
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const nowTime = () => {
    const d = new Date();
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const updateSettings = useCallback((patch: Partial<SchoolSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const addDisclosureDoc = useCallback((doc: Omit<DisclosureDoc, 'id'>) => {
    setState((prev) => ({
      ...prev,
      disclosureDocs: [{ ...doc, id: `doc-${Date.now()}` }, ...prev.disclosureDocs],
    }));
  }, []);

  const deleteDisclosureDoc = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      disclosureDocs: prev.disclosureDocs.filter((d) => d.id !== id),
    }));
  }, []);

  const addUser = useCallback((user: Omit<ManagedUser, 'id' | 'lastLogin'>) => {
    setState((prev) => ({
      ...prev,
      users: [
        { ...user, id: `usr-${Date.now()}`, lastLogin: 'Never signed in' },
        ...prev.users,
      ],
    }));
  }, []);

  const toggleUserBlock = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Blocked' : 'Active' } : u
      ),
    }));
  }, []);

  const resetUserPassword = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, password: '•••••••• (reset)' } : u)),
    }));
  }, []);

  const deleteUser = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
    }));
  }, []);

  const addNotice = useCallback((notice: Omit<NoticeItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      notices: [{ ...notice, id: `not-${Date.now()}` }, ...prev.notices],
    }));
  }, []);

  const updateNotice = useCallback((id: string, patch: Partial<NoticeItem>) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }));
  }, []);

  const deleteNotice = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== id),
    }));
  }, []);

  const addEvent = useCallback((evt: Omit<SchoolEvent, 'id'>) => {
    setState((prev) => ({
      ...prev,
      events: [{ ...evt, id: `evt-${Date.now()}` }, ...prev.events],
    }));
  }, []);

  const updateEvent = useCallback((id: string, patch: Partial<SchoolEvent>) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));
  }, []);

  const addGalleryItem = useCallback((item: Omit<GalleryItem, 'id' | 'dateAdded'>) => {
    setState((prev) => ({
      ...prev,
      gallery: [
        { ...item, id: `gal-${Date.now()}`, dateAdded: todayShort() },
        ...prev.gallery,
      ],
    }));
  }, []);

  const updateGalleryItem = useCallback((id: string, patch: Partial<GalleryItem>) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  }, []);

  const deleteGalleryItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
    }));
  }, []);

  const saveAttendance = useCallback(
    (attendanceMap: Record<string, boolean>) => {
      let presentCount = 0;
      let absentCount = 0;
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (attendanceMap[s.id] === undefined) return s;
          const isPresent = attendanceMap[s.id];
          if (isPresent) presentCount += 1;
          else absentCount += 1;
          return {
            ...s,
            totalWorkingDays: s.totalWorkingDays + 1,
            presentDays: isPresent ? s.presentDays + 1 : s.presentDays,
          };
        });
        const newActivity: TeacherActivityItem = {
          id: `ta-${Date.now()}`,
          teacherName: activeTeacherName,
          subject: 'Mathematics',
          classLabel: 'Class X - A',
          action: `Saved attendance (${presentCount} present / ${absentCount} absent)`,
          time: nowTime(),
        };
        return {
          ...prev,
          students: nextStudents,
          teacherActivity: [newActivity, ...prev.teacherActivity.slice(0, 7)],
        };
      });
    },
    [activeTeacherName]
  );

  const addHomework = useCallback(
    (hw: Omit<HomeworkItem, 'id' | 'assignedDate'>) => {
      setState((prev) => ({
        ...prev,
        homework: [
          { ...hw, id: `hw-${Date.now()}`, assignedDate: todayShort() },
          ...prev.homework,
        ],
        teacherActivity: [
          {
            id: `ta-${Date.now()}`,
            teacherName: hw.teacherName,
            subject: hw.subject,
            classLabel: `Class ${hw.className} - ${hw.section}`,
            action: `Posted homework: ${hw.title}`,
            time: nowTime(),
          },
          ...prev.teacherActivity.slice(0, 7),
        ],
      }));
    },
    []
  );

  const deleteHomework = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      homework: prev.homework.filter((h) => h.id !== id),
    }));
  }, []);

  const addClassNotice = useCallback((notice: Omit<ClassNoticeItem, 'id' | 'date'>) => {
    setState((prev) => ({
      ...prev,
      classNotices: [
        { ...notice, id: `cn-${Date.now()}`, date: todayShort() },
        ...prev.classNotices,
      ],
      teacherActivity: [
        {
          id: `ta-${Date.now()}`,
          teacherName: notice.author,
          subject: 'Class Notice',
          classLabel: `Class ${notice.className} - ${notice.section}`,
          action: `Circulated notice: ${notice.title}`,
          time: nowTime(),
        },
        ...prev.teacherActivity.slice(0, 7),
      ],
    }));
  }, []);

  const deleteClassNotice = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      classNotices: prev.classNotices.filter((c) => c.id !== id),
    }));
  }, []);

  const updateOnlineClass = useCallback((info: OnlineClassInfo) => {
    setState((prev) => ({
      ...prev,
      onlineClass: info,
      teacherActivity: [
        {
          id: `ta-${Date.now()}`,
          teacherName: info.teacherName,
          subject: info.subject,
          classLabel: `Class ${info.className} - ${info.section}`,
          action: `Updated ${info.platform} live class link`,
          time: nowTime(),
        },
        ...prev.teacherActivity.slice(0, 7),
      ],
    }));
  }, []);

  const payStudentDues = useCallback(
    (studentId: string, utr: string, targetFeeId: 'all' | string = 'all') => {
      const paidDate = todayShort();
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => {
          if (s.id !== studentId) return s;
          const nextLedger = s.feeLedger.map((entry) => {
            if (entry.status === 'Paid') return entry;
            if (targetFeeId === 'all' || entry.id === targetFeeId) {
              return { ...entry, status: 'Paid' as const, paidDate, utr };
            }
            return entry;
          });
          const pendingEntries = nextLedger.filter((e) => e.status === 'Pending');
          const monthsPending = pendingEntries.length;
          const dueAmount = pendingEntries.reduce((sum, e) => sum + e.amount, 0);
          const feeZone =
            monthsPending === 0 ? 'green' : monthsPending === 1 ? 'yellow' : 'red';
          return {
            ...s,
            feeLedger: nextLedger,
            monthsPending,
            dueAmount,
            feeZone,
          };
        }),
      }));
    },
    []
  );

  const logWhatsAppReminder = useCallback((log: Omit<WhatsAppLog, 'id' | 'sentAt'>) => {
    setState((prev) => ({
      ...prev,
      whatsappLogs: [
        { ...log, id: `wa-${Date.now()}`, sentAt: `${todayShort()}, ${nowTime()}` },
        ...prev.whatsappLogs,
      ],
    }));
  }, []);

  const submitContactForm = useCallback(
    (sub: Omit<ContactSubmission, 'id' | 'submittedAt'>) => {
      setState((prev) => ({
        ...prev,
        contactSubmissions: [
          { ...sub, id: `msg-${Date.now()}`, submittedAt: `${todayShort()}, ${nowTime()}` },
          ...prev.contactSubmissions,
        ],
      }));
    },
    []
  );

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    pushToast({
      type: 'info',
      title: 'Demo data restored',
      description: 'All notices, fees, gallery items, and accounts are reset to defaults.',
    });
  }, [pushToast]);

  return (
    <SchoolContext.Provider
      value={{
        ...state,
        activeStudentId,
        setActiveStudentId,
        activeTeacherName,
        setActiveTeacherName,
        toasts,
        pushToast,
        dismissToast,
        updateSettings,
        addDisclosureDoc,
        deleteDisclosureDoc,
        addUser,
        toggleUserBlock,
        resetUserPassword,
        deleteUser,
        addNotice,
        updateNotice,
        deleteNotice,
        addEvent,
        updateEvent,
        deleteEvent,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        saveAttendance,
        addHomework,
        deleteHomework,
        addClassNotice,
        deleteClassNotice,
        updateOnlineClass,
        payStudentDues,
        logWhatsAppReminder,
        submitContactForm,
        resetDemoData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used within SchoolProvider');
  return ctx;
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
