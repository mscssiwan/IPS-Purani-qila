export type FeeZone = 'green' | 'yellow' | 'red';

export type UserRole = 'admin' | 'principal' | 'clerk' | 'teacher' | 'student';

export type AppRoute =
  | 'public'
  | 'sys-admin'
  | 'principal-desk'
  | 'office-clerk'
  | 'teacher'
  | 'student';

export interface SchoolSettings {
  schoolName: string;
  shortName: string;
  tagline: string;
  affiliationNo: string;
  schoolCode: string;
  udiseCode: string;
  address: string;
  cityState: string;
  phone: string;
  email: string;
  founderName: string;
  founderTitle: string;
  founderQuote: string;
  founderPhotoUrl: string;
  upiId: string;
  upiPayeeName: string;
  customQrUrl: string;
  tickerBanner: string;
  establishedYear: string;
}

export interface DisclosureDoc {
  id: string;
  code: string;
  title: string;
  authority: string;
  validUpto: string;
  fileSize: string;
  summary: string;
  documentNo: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  category: 'Circular' | 'Examination' | 'Admission' | 'Holiday' | 'General';
  date: string;
  summary: string;
  urgent?: boolean;
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  venue: string;
  description: string;
  category: 'Academic' | 'Cultural' | 'Sports' | 'PTM';
}

export interface GalleryItem {
  id: string;
  url: string;
  title: string;
  caption: string;
  category: 'Campus' | 'Labs' | 'Library' | 'Classrooms' | 'Sports';
  dateAdded: string;
}

export interface ManagedUser {
  id: string;
  loginId: string;
  fullName: string;
  role: UserRole;
  departmentOrClass: string;
  email: string;
  phone: string;
  password: string;
  status: 'Active' | 'Blocked';
  lastLogin: string;
}

export interface FeeLedgerItem {
  id: string;
  month: string;
  amount: number;
  status: 'Paid' | 'Pending';
  paidDate?: string;
  utr?: string;
}

export interface StudentRecord {
  id: string;
  loginId: string;
  name: string;
  admissionNo: string;
  penNo: string;
  apaarId: string;
  rollNo: number;
  className: string;
  section: string;
  parentName: string;
  phone: string;
  bloodGroup: string;
  dob: string;
  address: string;
  presentDays: number;
  totalWorkingDays: number;
  monthlyFee: number;
  monthsPending: number;
  dueAmount: number;
  feeZone: FeeZone;
  feeLedger: FeeLedgerItem[];
}

export interface HomeworkItem {
  id: string;
  className: string;
  section: string;
  subject: string;
  title: string;
  description: string;
  assignedDate: string;
  dueDate: string;
  teacherName: string;
}

export interface ClassNoticeItem {
  id: string;
  className: string;
  section: string;
  title: string;
  body: string;
  date: string;
  author: string;
}

export interface OnlineClassInfo {
  className: string;
  section: string;
  subject: string;
  topic: string;
  platform: 'Google Meet' | 'Zoom';
  link: string;
  timing: string;
  teacherName: string;
}

export interface SyllabusItem {
  id: string;
  subject: string;
  chaptersCompleted: number;
  totalChapters: number;
  currentUnit: string;
  examWeightage: string;
}

export interface TeacherActivityItem {
  id: string;
  teacherName: string;
  subject: string;
  classLabel: string;
  action: string;
  time: string;
}

export interface WhatsAppLog {
  id: string;
  sentAt: string;
  zone: FeeZone;
  recipientCount: number;
  language: 'English' | 'Hindi' | 'Bilingual';
  messagePreview: string;
  recipients: Array<{
    studentName: string;
    parentName: string;
    phone: string;
    dueAmount: number;
  }>;
}

export interface ContactSubmission {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
