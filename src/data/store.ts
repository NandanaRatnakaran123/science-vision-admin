import type {
  Activity, Announcement, AttendanceRecord, Batch, Course, Enquiry, Exam, ExamResult,
  Invoice, MasterList, Staff, StaffAttendanceRecord, Student,
} from "@/types";
import { addDays, toISO } from "@/lib/dates";

/**
 * DEMO DATA. Everything here is made up so the portal can be explored before a real
 * database exists. Dates are generated relative to today. The store lives on globalThis,
 * so changes made through server actions survive hot reloads until the server restarts.
 */
export interface Store {
  courses: Course[];
  batches: Batch[];
  staff: Staff[];
  students: Student[];
  attendance: AttendanceRecord[];
  staffAttendance: StaffAttendanceRecord[];
  invoices: Invoice[];
  exams: Exam[];
  results: ExamResult[];
  activities: Activity[];
  announcements: Announcement[];
  enquiries: Enquiry[];
  masters: MasterList[];
  counters: Record<string, number>;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function seed(): Store {
  const rand = rng(42);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayISO = toISO(today);
  const thisMonth = todayISO.slice(0, 7);

  const courses: Course[] = [
    { slug: "high-school", title: "High School Tuition", classes: "Classes 8–10" },
    { slug: "higher-secondary", title: "Higher Secondary Science", classes: "Classes 11–12" },
    { slug: "entrance-coaching", title: "Entrance Coaching", classes: "NEET / JEE aspirants" },
    { slug: "foundation", title: "Foundation Program", classes: "Classes 5–10" },
    { slug: "crash-course", title: "Exam Crash Course", classes: "Classes 8–12" },
    { slug: "spoken-english", title: "Spoken English", classes: "Classes 5–12" },
  ];

  const staff: Staff[] = [
    { id: "st1", name: "Asha Menon", subject: "Physics", email: "asha@sciencevision.test", phone: "+91 90000 10001", status: "active", joinedAt: "2024-06-03" },
    { id: "st2", name: "Ravi Nair", subject: "Chemistry", email: "ravi@sciencevision.test", phone: "+91 90000 10002", status: "active", joinedAt: "2024-06-03" },
    { id: "st3", name: "Lena Joseph", subject: "Biology", email: "lena@sciencevision.test", phone: "+91 90000 10003", status: "active", joinedAt: "2025-01-12" },
    { id: "st4", name: "Suresh Pillai", subject: "Mathematics", email: "suresh@sciencevision.test", phone: "+91 90000 10004", status: "active", joinedAt: "2025-04-21" },
    { id: "st5", name: "Divya Thomas", subject: "English", email: "divya@sciencevision.test", phone: "+91 90000 10005", status: "on-leave", joinedAt: "2025-08-18" },
  ];

  const batches: Batch[] = [
    { id: "b1", name: "Class 9 · Batch A", courseSlug: "high-school", days: [1, 3, 5], start: "16:30", end: "18:00", room: "Room 1", staffId: "st4", monthlyFee: 1800 },
    { id: "b2", name: "Class 10 · Batch A", courseSlug: "high-school", days: [2, 4, 6], start: "16:30", end: "18:00", room: "Room 2", staffId: "st1", monthlyFee: 2000 },
    { id: "b3", name: "Class 11 Science", courseSlug: "higher-secondary", days: [1, 3, 5], start: "18:15", end: "20:00", room: "Room 1", staffId: "st2", monthlyFee: 2800 },
    { id: "b4", name: "Class 12 Science", courseSlug: "higher-secondary", days: [2, 4, 6], start: "18:15", end: "20:00", room: "Room 2", staffId: "st3", monthlyFee: 2800 },
    { id: "b5", name: "NEET Weekend", courseSlug: "entrance-coaching", days: [0, 6], start: "09:00", end: "13:00", room: "Hall", staffId: "st3", monthlyFee: 3500 },
    { id: "b6", name: "Spoken English", courseSlug: "spoken-english", days: [2, 4], start: "15:30", end: "16:30", room: "Room 3", staffId: "st5", monthlyFee: 1200 },
  ];

  const names: [string, string, string][] = [
    ["Anil Kumar", "9", "b1"], ["Meera Das", "9", "b1"], ["Nikhil Raj", "9", "b1"], ["Fathima Noor", "9", "b1"],
    ["John Philip", "10", "b2"], ["Sneha Varghese", "10", "b2"], ["Arjun Menon", "10", "b2"], ["Hana Basheer", "10", "b2"],
    ["Rahul Krishnan", "11", "b3"], ["Anjali Suresh", "11", "b3"], ["Joel Mathew", "11", "b3"], ["Zoya Ahmed", "11", "b3"],
    ["Devika Nair", "12", "b4"], ["Amal Sebastian", "12", "b4"], ["Kavya Mohan", "12", "b4"], ["Irfan Hussain", "12", "b4"],
    ["Sanjay Pillai", "12", "b5"], ["Neha George", "12", "b5"], ["Abhijith P", "12", "b5"], ["Reshma Babu", "12", "b5"],
    ["Tom Jacob", "8", "b6"], ["Alina Roy", "9", "b6"], ["Mohammed Faris", "10", "b6"], ["Gayathri S", "8", "b6"],
  ];
  const students: Student[] = names.map(([name, grade, batchId], i) => ({
    id: `s${i + 1}`,
    name,
    grade,
    batchId,
    guardian: `Guardian of ${name.split(" ")[0]}`,
    phone: `+91 90000 2${String(i + 1).padStart(4, "0")}`,
    status: i === 22 ? "inactive" : "active",
    joinedAt: toISO(addDays(today, -(120 + i * 9))),
  }));

  // Student attendance for the last 45 days on each batch's class days (today is left unmarked).
  const attendance: AttendanceRecord[] = [];
  for (let back = 45; back >= 1; back--) {
    const d = addDays(today, -back);
    const date = toISO(d);
    for (const b of batches) {
      if (!b.days.includes(d.getDay())) continue;
      for (const s of students.filter((x) => x.batchId === b.id)) {
        // a few students are habitual absentees so the "low attendance" alerts have content
        const lowAttender = s.id === "s7" || s.id === "s19" || s.id === "s23";
        const r = rand();
        const status = r < (lowAttender ? 0.45 : 0.07) ? "absent" : r < (lowAttender ? 0.55 : 0.13) ? "late" : "present";
        attendance.push({ date, batchId: b.id, studentId: s.id, status });
      }
    }
  }

  const staffAttendance: StaffAttendanceRecord[] = [];
  for (let back = 30; back >= 1; back--) {
    const d = addDays(today, -back);
    if (d.getDay() === 0) continue;
    for (const s of staff) {
      const r = rand();
      const status = s.id === "st5" && back <= 6 ? "leave" : r < 0.05 ? "absent" : r < 0.1 ? "leave" : "present";
      staffAttendance.push({ date: toISO(d), staffId: s.id, status });
    }
  }

  // Invoices: previous two months plus the current one.
  const invoices: Invoice[] = [];
  let receipt = 1000;
  const methods = ["Cash", "UPI", "UPI", "Card", "Bank transfer"] as const;
  for (let m = 2; m >= 0; m--) {
    const md = new Date(today.getFullYear(), today.getMonth() - m, 1, 12);
    const month = toISO(md).slice(0, 7);
    for (const s of students) {
      const b = batches.find((x) => x.id === s.batchId)!;
      const dueDate = `${month}-10`;
      const r = rand();
      const paidChance = m === 2 ? 0.95 : m === 1 ? 0.8 : 0.45;
      let status: Invoice["status"] = "pending";
      let paid = 0;
      if (r < paidChance) { status = "paid"; paid = b.monthlyFee; }
      else if (r < paidChance + 0.1) { status = "partial"; paid = Math.round(b.monthlyFee / 2); }
      const inv: Invoice = { id: `inv-${month}-${s.id}`, studentId: s.id, month, amount: b.monthlyFee, paid, dueDate, status };
      if (paid > 0) {
        inv.paidOn = toISO(addDays(new Date(`${dueDate}T12:00:00`), -Math.floor(rand() * 8) + 2));
        inv.method = methods[Math.floor(rand() * methods.length)];
        inv.receiptNo = `SV-${++receipt}`;
      }
      invoices.push(inv);
    }
  }

  const exams: Exam[] = [];
  const results: ExamResult[] = [];
  let eid = 0;
  for (const b of batches) {
    [[-28, "Unit Test 1", 50], [-10, "Unit Test 2", 50], [9, "Monthly Test", 100]].forEach(([off, title, max]) => {
      const id = `ex${++eid}`;
      const date = toISO(addDays(today, off as number));
      exams.push({ id, title: `${title as string}`, batchId: b.id, date, maxMarks: max as number });
      if ((off as number) < 0) {
        for (const s of students.filter((x) => x.batchId === b.id)) {
          const marks = Math.round((max as number) * (0.4 + rand() * 0.58));
          results.push({ examId: id, studentId: s.id, marks });
        }
      }
    });
  }

  const at = (daysBack: number, hh: number, mm = 0) => {
    const d = addDays(today, -daysBack);
    d.setHours(hh, mm, 0, 0);
    return d.toISOString();
  };
  const activities: Activity[] = [
    { id: "ac1", type: "admission", title: "New admission: Gayathri S", detail: "Joined Spoken English", at: at(0, 10, 15), actor: "Front desk" },
    { id: "ac2", type: "payment", title: "Fee received: ₹2,800", detail: "Class 11 Science, paid by UPI", at: at(0, 9, 40), actor: "Front desk", batchId: "b3" },
    { id: "ac3", type: "attendance", title: "Attendance marked: Class 12 Science", detail: "Marked by Lena Joseph", at: at(1, 20, 5), actor: "Lena Joseph", batchId: "b4" },
    { id: "ac4", type: "exam", title: "Unit Test 2 results published", detail: "Class 10 · Batch A", at: at(2, 17, 30), actor: "Asha Menon", batchId: "b2" },
    { id: "ac5", type: "event", title: "Science Quiz Day", detail: "Inter-batch quiz held in the main hall", at: at(4, 16, 0), actor: "Admin" },
    { id: "ac6", type: "class", title: "Extra class: Electricity revision", detail: "Class 10 · Batch A, Saturday doubt clearing", at: at(5, 11, 0), actor: "Asha Menon", batchId: "b2" },
    { id: "ac7", type: "notice", title: "Notice: exam timetable shared", detail: "Posted to all students", at: at(6, 12, 20), actor: "Admin" },
    { id: "ac8", type: "event", title: "Parent meeting — Classes 11 & 12", detail: "Progress review with guardians", at: at(9, 17, 0), actor: "Admin" },
  ];

  const announcements: Announcement[] = [
    { id: "an1", title: "Monthly test next week", body: "The monthly test for every batch is scheduled for next week. Check your exam page for the date and syllabus.", audience: "students", publishedAt: toISO(addDays(today, -1)), author: "Admin" },
    { id: "an2", title: "Staff meeting on Saturday", body: "All staff: review of attendance and syllabus progress at 5 pm on Saturday.", audience: "staff", publishedAt: toISO(addDays(today, -3)), author: "Admin" },
    { id: "an3", title: "Fees due on the 10th", body: "A gentle reminder that monthly fees are due on the 10th of every month. Receipts are available on your payments page.", audience: "all", publishedAt: toISO(addDays(today, -6)), author: "Admin" },
  ];

  const enquiries: Enquiry[] = [
    { id: "q1", name: "Priya's parent", phone: "+91 90000 30001", course: "Entrance Coaching", message: "Want details of the NEET weekend batch.", status: "new", createdAt: toISO(today) },
    { id: "q2", name: "Biju Thomas", phone: "+91 90000 30002", course: "High School Tuition", message: "Class 8 admission for this term.", status: "new", createdAt: toISO(addDays(today, -1)) },
    { id: "q3", name: "Shalini R", phone: "+91 90000 30003", course: "Spoken English", message: "Adult batch available?", status: "contacted", createdAt: toISO(addDays(today, -3)) },
    { id: "q4", name: "Mathew K", phone: "+91 90000 30004", course: "Exam Crash Course", message: "Crash course timings for Class 10.", status: "contacted", createdAt: toISO(addDays(today, -5)) },
    { id: "q5", name: "Gayathri's parent", phone: "+91 90000 30005", course: "Spoken English", message: "Admission confirmed.", status: "enrolled", createdAt: toISO(addDays(today, -8)) },
  ];

  void thisMonth;
  return {
    courses, batches, staff, students, attendance, staffAttendance, invoices, exams, results,
    activities, announcements, enquiries, masters: seedMasters(),
    counters: { activity: 100, announcement: 100, student: students.length, receipt, exam: eid },
  };
}

/** Starter master lists. Exported so an older in-memory store (from before Masters existed) can be topped up. */
export function seedMasters(): MasterList[] {
  const created = toISO(new Date());
  const list = (id: string, name: string, description: string, items: [string, string?][]): MasterList => ({
    id, name, description, createdAt: created,
    items: items.map(([n, note], i) => ({ id: `${id}-i${i + 1}`, name: n, note })),
  });
  return [
    list("m1", "Subjects", "Subjects taught at the centre", [["Physics"], ["Chemistry"], ["Biology"], ["Mathematics"], ["English"]]),
    list("m2", "Classes", "School classes we take students from", [["Class 8"], ["Class 9"], ["Class 10"], ["Class 11"], ["Class 12"]]),
    list("m3", "Fee types", "Kinds of fees charged", [["Monthly fee", "Charged every month per batch"], ["Admission fee", "One time, on joining"], ["Exam fee", "For model exams"]]),
  ];
}

const g = globalThis as unknown as { __svStore?: Store };
export const store: Store = (g.__svStore ??= seed());
