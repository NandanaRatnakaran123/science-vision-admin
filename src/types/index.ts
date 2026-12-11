export type Role = "admin" | "staff" | "student";

/** The signed-in user. `refId` points at the Staff or Student record for those roles. */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  refId?: string;
}

export interface Course {
  slug: string;
  title: string;
  classes: string;
}

export interface Batch {
  id: string;
  name: string;
  courseSlug: string;
  /** Weekday numbers, 0 = Sunday. */
  days: number[];
  start: string; // "16:30"
  end: string; // "18:00"
  room: string;
  staffId: string;
  monthlyFee: number;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  batchId: string;
  guardian: string;
  phone: string;
  status: "active" | "inactive";
  joinedAt: string;
}

export interface Staff {
  id: string;
  name: string;
  subject: string;
  email: string;
  phone: string;
  status: "active" | "on-leave";
  joinedAt: string;
}

export type StudentAttendanceStatus = "present" | "absent" | "late";
export interface AttendanceRecord {
  date: string;
  batchId: string;
  studentId: string;
  status: StudentAttendanceStatus;
}

export type StaffAttendanceStatus = "present" | "absent" | "leave";
export interface StaffAttendanceRecord {
  date: string;
  staffId: string;
  status: StaffAttendanceStatus;
}

export type InvoiceStatus = "paid" | "partial" | "pending";
export type PaymentMethod = "Cash" | "UPI" | "Card" | "Bank transfer";
export interface Invoice {
  id: string;
  studentId: string;
  month: string; // "2026-12"
  amount: number;
  paid: number;
  dueDate: string;
  status: InvoiceStatus;
  paidOn?: string;
  method?: PaymentMethod;
  receiptNo?: string;
}

export interface Exam {
  id: string;
  title: string;
  batchId: string;
  date: string;
  maxMarks: number;
}

export interface ExamResult {
  examId: string;
  studentId: string;
  marks: number;
}

export type ActivityType = "class" | "exam" | "event" | "admission" | "payment" | "attendance" | "notice";
export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  at: string; // ISO date-time
  actor: string;
  batchId?: string;
}

export type Audience = "all" | "students" | "staff";
export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: Audience;
  publishedAt: string;
  author: string;
}

export type EnquiryStatus = "new" | "contacted" | "enrolled" | "closed";
export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  course: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

/** An admin-defined lookup list (e.g. Subjects, Fee types) shown under Masters. */
export interface MasterItem {
  id: string;
  name: string;
  note?: string;
}
export interface MasterList {
  id: string;
  name: string;
  description?: string;
  items: MasterItem[];
  createdAt: string;
}
