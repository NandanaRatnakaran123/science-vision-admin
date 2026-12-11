"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  activitySchema, announcementSchema, examSchema, paymentSchema, studentSchema, studentStatusSchema, studentUpdateSchema, masterListSchema, masterItemSchema, staffSchema, staffStatusSchema, batchSchema,
} from "@/lib/validators";
import { getBatch, addStudent, updateStudent, setStudentStatus, deleteStudent, saveStaff, setStaffStatus, deleteStaff, saveBatch, deleteBatch } from "@/services/people";
import { saveAttendance, setStaffAttendance } from "@/services/attendance";
import { recordPayment } from "@/services/payments";
import { addExam, getExam, saveMarks } from "@/services/exams";
import { addAnnouncement, logActivity, setEnquiryStatus } from "@/services/comms";
import { deleteMasterItem, deleteMasterList, saveMasterItem, saveMasterList } from "@/services/masters";
import { formatINR } from "@/lib/utils";
import type { EnquiryStatus, Staff, Student, SessionUser, StaffAttendanceStatus, StudentAttendanceStatus } from "@/types";

export interface FormState { ok?: boolean; error?: string; fieldErrors?: Record<string, string> }

function fail(err: { issues: { path: PropertyKey[]; message: string }[] }): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const i of err.issues) fieldErrors[String(i.path[0])] = i.message;
  return { error: "Please fix the highlighted fields.", fieldErrors };
}

/** Staff may only act on their own batches; admin on any. */
async function canManageBatch(user: SessionUser, batchId: string) {
  if (user.role === "admin") return true;
  const batch = await getBatch(batchId);
  return user.role === "staff" && batch?.staffId === user.refId;
}

export async function saveAttendanceAction(batchId: string, date: string, entries: { studentId: string; status: StudentAttendanceStatus }[]): Promise<FormState> {
  const user = await requireUser(["admin", "staff"]);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Choose a valid date." };
  if (!(await canManageBatch(user, batchId))) return { error: "You can only mark attendance for your own batches." };
  await saveAttendance(batchId, date, entries);
  const batch = await getBatch(batchId);
  logActivity({ type: "attendance", title: `Attendance marked: ${batch?.name}`, detail: `${entries.filter((e) => e.status !== "absent").length} of ${entries.length} present on ${date}`, actor: user.name, batchId });
  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  revalidatePath("/activities");
  return { ok: true };
}

export async function setStaffAttendanceAction(date: string, staffId: string, status: StaffAttendanceStatus): Promise<FormState> {
  await requireUser(["admin"]);
  if (!["present", "absent", "leave"].includes(status)) return { error: "Invalid status." };
  await setStaffAttendance(date, staffId, status);
  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function recordPaymentAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = paymentSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const inv = await recordPayment(parsed.data.invoiceId, parsed.data.amount, parsed.data.method);
  if (!inv) return { error: "Invoice not found." };
  logActivity({ type: "payment", title: `Fee received: ${formatINR(parsed.data.amount)}`, detail: `Receipt ${inv.receiptNo}, paid by ${parsed.data.method}`, actor: user.name });
  revalidatePath("/payments");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function addStudentAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = studentSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const s = await addStudent(parsed.data);
  logActivity({ type: "admission", title: `New admission: ${s.name}`, detail: "Student added by admin", actor: user.name, batchId: s.batchId });
  revalidatePath("/students");
  revalidatePath("/dashboard");
  return { ok: true };
}

function revalidateStudents(id?: string) {
  revalidatePath("/students");
  if (id) revalidatePath(`/students/${id}`);
  revalidatePath("/dashboard");
  revalidatePath("/activities");
}

export async function updateStudentAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = studentUpdateSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const { id, ...input } = parsed.data;
  const s = await updateStudent(id, input);
  if (!s) return { error: "Student not found." };
  logActivity({ type: "notice", title: `Student updated: ${s.name}`, detail: "Details edited by admin", actor: user.name, batchId: s.batchId });
  revalidateStudents(id);
  return { ok: true };
}

export async function setStudentStatusAction(id: string, status: Student["status"]): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = studentStatusSchema.safeParse(status);
  if (!parsed.success) return { error: "Invalid status." };
  const s = await setStudentStatus(id, parsed.data);
  if (!s) return { error: "Student not found." };
  logActivity({ type: "notice", title: `Student marked ${parsed.data}: ${s.name}`, detail: "Status changed by admin", actor: user.name, batchId: s.batchId });
  revalidateStudents(id);
  return { ok: true };
}

export async function deleteStudentAction(id: string): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const s = await deleteStudent(id);
  if (!s) return { error: "Student not found." };
  logActivity({ type: "notice", title: `Student removed: ${s.name}`, detail: "Deleted with their attendance, fee and result records", actor: user.name, batchId: s.batchId });
  revalidateStudents(id);
  revalidatePath("/payments");
  revalidatePath("/attendance");
  return { ok: true };
}

export async function addAnnouncementAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin", "staff"]);
  const parsed = announcementSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  await addAnnouncement({ ...parsed.data, author: user.name });
  logActivity({ type: "notice", title: `Notice: ${parsed.data.title}`, detail: `Posted to ${parsed.data.audience}`, actor: user.name });
  revalidatePath("/announcements");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function addExamAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin", "staff"]);
  const parsed = examSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  if (!(await canManageBatch(user, parsed.data.batchId))) return { error: "You can only schedule exams for your own batches." };
  await addExam(parsed.data);
  logActivity({ type: "exam", title: `Exam scheduled: ${parsed.data.title}`, detail: `On ${parsed.data.date}`, actor: user.name, batchId: parsed.data.batchId });
  revalidatePath("/exams");
  return { ok: true };
}

export async function saveMarksAction(examId: string, entries: { studentId: string; marks: number }[]): Promise<FormState> {
  const user = await requireUser(["admin", "staff"]);
  const exam = await getExam(examId);
  if (!exam) return { error: "Exam not found." };
  if (!(await canManageBatch(user, exam.batchId))) return { error: "You can only enter marks for your own batches." };
  if (entries.some((e) => !Number.isFinite(e.marks) || e.marks < 0 || e.marks > exam.maxMarks)) return { error: `Marks must be between 0 and ${exam.maxMarks}.` };
  await saveMarks(examId, entries);
  logActivity({ type: "exam", title: `Results published: ${exam.title}`, detail: `${entries.length} students`, actor: user.name, batchId: exam.batchId });
  revalidatePath("/exams");
  revalidatePath(`/exams/${examId}`);
  return { ok: true };
}

export async function addActivityAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin", "staff"]);
  const parsed = activitySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  logActivity({ ...parsed.data, actor: user.name });
  revalidatePath("/activities");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function setEnquiryStatusAction(id: string, status: EnquiryStatus): Promise<FormState> {
  await requireUser(["admin"]);
  if (!["new", "contacted", "enrolled", "closed"].includes(status)) return { error: "Invalid status." };
  await setEnquiryStatus(id, status);
  revalidatePath("/enquiries");
  revalidatePath("/dashboard");
  return { ok: true };
}

/* ---------- Masters (admin-defined lists) ---------- */

export async function saveMasterListAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = masterListSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const res = await saveMasterList(parsed.data);
  if (!res.ok) return { error: res.error, fieldErrors: { name: res.error } };
  logActivity({ type: "notice", title: `Master list ${parsed.data.id ? "updated" : "created"}: ${res.value.name}`, detail: "Masters", actor: user.name });
  revalidatePath("/masters");
  return { ok: true };
}

export async function deleteMasterListAction(id: string): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const list = await deleteMasterList(id);
  if (!list) return { error: "List not found." };
  logActivity({ type: "notice", title: `Master list deleted: ${list.name}`, detail: `${list.items.length} item(s) removed`, actor: user.name });
  revalidatePath("/masters");
  return { ok: true };
}

export async function saveMasterItemAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = masterItemSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const res = await saveMasterItem(parsed.data);
  if (!res.ok) return { error: res.error, fieldErrors: { name: res.error } };
  logActivity({ type: "notice", title: `Master item ${parsed.data.id ? "updated" : "added"}: ${res.value.name}`, detail: "Masters", actor: user.name });
  revalidatePath("/masters");
  return { ok: true };
}

export async function deleteMasterItemAction(listId: string, itemId: string): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const item = await deleteMasterItem(listId, itemId);
  if (!item) return { error: "Item not found." };
  logActivity({ type: "notice", title: `Master item deleted: ${item.name}`, detail: "Masters", actor: user.name });
  revalidatePath("/masters");
  return { ok: true };
}

/* ---------- Staff (teachers) ---------- */

function revalidateStaff() {
  for (const p of ["/staff", "/attendance", "/batches", "/dashboard", "/activities"]) revalidatePath(p);
}

export async function saveStaffAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = staffSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fail(parsed.error);
  const res = await saveStaff(parsed.data);
  if (!res.ok) return { error: res.error, fieldErrors: res.field ? { [res.field]: res.error } : undefined };
  logActivity({ type: "notice", title: `Teacher ${parsed.data.id ? "updated" : "added"}: ${res.value.name}`, detail: res.value.subject, actor: user.name });
  revalidateStaff();
  return { ok: true };
}

export async function setStaffStatusAction(id: string, status: Staff["status"]): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const parsed = staffStatusSchema.safeParse(status);
  if (!parsed.success) return { error: "Invalid status." };
  const s = await setStaffStatus(id, parsed.data);
  if (!s) return { error: "Teacher not found." };
  logActivity({ type: "notice", title: `Teacher marked ${parsed.data === "on-leave" ? "on leave" : "active"}: ${s.name}`, detail: "Status changed by admin", actor: user.name });
  revalidateStaff();
  return { ok: true };
}

export async function deleteStaffAction(id: string): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const res = await deleteStaff(id);
  if (!res.ok) return { error: res.error };
  logActivity({ type: "notice", title: `Teacher removed: ${res.value.name}`, detail: res.value.subject, actor: user.name });
  revalidateStaff();
  return { ok: true };
}

/* ---------- Batches ---------- */

function revalidateBatches() {
  for (const p of ["/batches", "/timetable", "/attendance", "/students", "/staff", "/exams", "/dashboard", "/activities"]) revalidatePath(p);
}

export async function saveBatchAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(["admin"]);
  // days arrives as several checkbox values, which Object.fromEntries would collapse to one
  const parsed = batchSchema.safeParse({ ...Object.fromEntries(fd), days: fd.getAll("days") });
  if (!parsed.success) return fail(parsed.error);
  const res = await saveBatch(parsed.data);
  if (!res.ok) return { error: res.error, fieldErrors: res.field ? { [res.field]: res.error } : undefined };
  logActivity({ type: "class", title: `Batch ${parsed.data.id ? "updated" : "created"}: ${res.value.name}`, detail: res.value.room, actor: user.name, batchId: res.value.id });
  revalidateBatches();
  return { ok: true };
}

export async function deleteBatchAction(id: string): Promise<FormState> {
  const user = await requireUser(["admin"]);
  const res = await deleteBatch(id);
  if (!res.ok) return { error: res.error };
  logActivity({ type: "class", title: `Batch deleted: ${res.value.name}`, detail: "Removed with its exams and attendance", actor: user.name });
  revalidateBatches();
  return { ok: true };
}
