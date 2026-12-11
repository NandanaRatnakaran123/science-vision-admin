import { store } from "@/data/store";
import type { Batch, Staff, Student } from "@/types";

import { toISO } from "@/lib/dates";

export const listBatches = async (staffId?: string): Promise<Batch[]> =>
  store.batches.filter((b) => !staffId || b.staffId === staffId);
export const getBatch = async (id: string) => store.batches.find((b) => b.id === id);
export const listCourses = async () => store.courses;

export async function listStaff(opts: { q?: string; status?: string } = {}): Promise<Staff[]> {
  const q = opts.q?.trim().toLowerCase();
  return store.staff.filter(
    (s) =>
      (!q || [s.name, s.subject, s.email, s.phone].some((v) => v.toLowerCase().includes(q))) &&
      (!opts.status || s.status === opts.status),
  );
}
export const getStaff = async (id: string) => store.staff.find((s) => s.id === id);

export async function listStudents(opts: { q?: string; batchId?: string; staffId?: string } = {}): Promise<Student[]> {
  const q = opts.q?.trim().toLowerCase();
  const myBatches = opts.staffId ? store.batches.filter((b) => b.staffId === opts.staffId).map((b) => b.id) : null;
  return store.students.filter(
    (s) =>
      (!q || [s.name, s.guardian, s.phone, s.grade].some((v) => v.toLowerCase().includes(q))) &&
      (!opts.batchId || s.batchId === opts.batchId) &&
      (!myBatches || myBatches.includes(s.batchId)),
  );
}
export const getStudent = async (id: string) => store.students.find((s) => s.id === id);

export async function addStudent(input: { name: string; grade: string; batchId: string; guardian: string; phone: string }) {
  const id = `s${++store.counters.student}`;
  const student: Student = { id, ...input, status: "active", joinedAt: toISO(new Date()) };
  store.students.push(student);
  // open an invoice for the current month so the new student shows up in payments
  const batch = store.batches.find((b) => b.id === input.batchId);
  if (batch) {
    const month = student.joinedAt.slice(0, 7);
    store.invoices.push({ id: `inv-${month}-${id}`, studentId: id, month, amount: batch.monthlyFee, paid: 0, dueDate: `${month}-10`, status: "pending" });
  }
  return student;
}

type StudentInput = { name: string; grade: string; batchId: string; guardian: string; phone: string };

export async function updateStudent(id: string, input: StudentInput & { status: Student["status"] }) {
  const student = store.students.find((s) => s.id === id);
  if (!student) return undefined;
  Object.assign(student, input);
  return student;
}

export async function setStudentStatus(id: string, status: Student["status"]) {
  const student = store.students.find((s) => s.id === id);
  if (student) student.status = status;
  return student;
}

/** Removes the student and everything recorded against them (attendance, invoices, results). */
export async function deleteStudent(id: string) {
  const student = store.students.find((s) => s.id === id);
  if (!student) return undefined;
  store.students = store.students.filter((s) => s.id !== id);
  store.attendance = store.attendance.filter((r) => r.studentId !== id);
  store.invoices = store.invoices.filter((r) => r.studentId !== id);
  store.results = store.results.filter((r) => r.studentId !== id);
  return student;
}

type StaffInput = { name: string; subject: string; email: string; phone: string; status: Staff["status"] };

export async function saveStaff(input: StaffInput & { id?: string }): Promise<{ ok: true; value: Staff } | { ok: false; error: string; field?: string }> {
  const email = input.email.toLowerCase();
  if (store.staff.some((s) => s.id !== input.id && s.email.toLowerCase() === email)) return { ok: false, error: "Another teacher already uses this email.", field: "email" };
  const { id, ...fields } = input;
  if (id) {
    const staff = store.staff.find((s) => s.id === id);
    if (!staff) return { ok: false, error: "Teacher not found." };
    Object.assign(staff, fields);
    return { ok: true, value: staff };
  }
  const staff: Staff = { id: `st${Date.now().toString(36)}`, ...fields, joinedAt: toISO(new Date()) };
  store.staff.push(staff);
  return { ok: true, value: staff };
}

export async function setStaffStatus(id: string, status: Staff["status"]) {
  const staff = store.staff.find((s) => s.id === id);
  if (staff) staff.status = status;
  return staff;
}

/** Refuses while the teacher still runs a batch, so no batch is left without a tutor. */
export async function deleteStaff(id: string): Promise<{ ok: true; value: Staff } | { ok: false; error: string }> {
  const staff = store.staff.find((s) => s.id === id);
  if (!staff) return { ok: false, error: "Teacher not found." };
  const owned = store.batches.filter((b) => b.staffId === id);
  if (owned.length) return { ok: false, error: `${staff.name} still teaches ${owned.map((b) => b.name).join(", ")}. Move those batches to another teacher first.` };
  store.staff = store.staff.filter((s) => s.id !== id);
  store.staffAttendance = store.staffAttendance.filter((r) => r.staffId !== id);
  return { ok: true, value: staff };
}

type BatchInput = Omit<Batch, "id"> & { id?: string };

export async function saveBatch(input: BatchInput): Promise<{ ok: true; value: Batch } | { ok: false; error: string; field?: string }> {
  if (store.batches.some((b) => b.id !== input.id && b.name.trim().toLowerCase() === input.name.trim().toLowerCase())) return { ok: false, error: "A batch with this name already exists.", field: "name" };
  if (!store.staff.some((s) => s.id === input.staffId)) return { ok: false, error: "Choose a tutor.", field: "staffId" };
  const { id, ...fields } = input;
  fields.days = [...new Set(fields.days)].sort();
  if (id) {
    const batch = store.batches.find((b) => b.id === id);
    if (!batch) return { ok: false, error: "Batch not found." };
    Object.assign(batch, fields);
    return { ok: true, value: batch };
  }
  const batch: Batch = { id: `b${Date.now().toString(36)}`, ...fields };
  store.batches.push(batch);
  return { ok: true, value: batch };
}

/** Refuses while students are enrolled; otherwise removes the batch with its exams, results and attendance. */
export async function deleteBatch(id: string): Promise<{ ok: true; value: Batch } | { ok: false; error: string }> {
  const batch = store.batches.find((b) => b.id === id);
  if (!batch) return { ok: false, error: "Batch not found." };
  const enrolled = store.students.filter((s) => s.batchId === id).length;
  if (enrolled) return { ok: false, error: `${batch.name} still has ${enrolled} student(s). Move them to another batch first.` };
  const examIds = new Set(store.exams.filter((e) => e.batchId === id).map((e) => e.id));
  store.batches = store.batches.filter((b) => b.id !== id);
  store.exams = store.exams.filter((e) => !examIds.has(e.id));
  store.results = store.results.filter((r) => !examIds.has(r.examId));
  store.attendance = store.attendance.filter((r) => r.batchId !== id);
  return { ok: true, value: batch };
}
