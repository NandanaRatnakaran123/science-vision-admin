import { store } from "@/data/store";
import type { AttendanceRecord, StaffAttendanceRecord, StaffAttendanceStatus, StudentAttendanceStatus } from "@/types";
import { addDays, toISO } from "@/lib/dates";
import { pct } from "@/lib/utils";

export interface Summary { present: number; late: number; absent: number; total: number; percent: number }

function summarise(records: AttendanceRecord[]): Summary {
  const present = records.filter((r) => r.status === "present").length;
  const late = records.filter((r) => r.status === "late").length;
  const absent = records.filter((r) => r.status === "absent").length;
  const total = records.length;
  // late still counts as attended
  return { present, late, absent, total, percent: pct(present + late, total) };
}

export const batchAttendanceOn = async (batchId: string, date: string) =>
  store.attendance.filter((r) => r.batchId === batchId && r.date === date);

export const studentRecords = async (studentId: string) =>
  store.attendance.filter((r) => r.studentId === studentId).sort((a, b) => b.date.localeCompare(a.date));

export const studentSummary = async (studentId: string): Promise<Summary> =>
  summarise(store.attendance.filter((r) => r.studentId === studentId));

export const batchSummary = async (batchId: string, days = 30): Promise<Summary> => {
  const from = toISO(addDays(new Date(), -days));
  return summarise(store.attendance.filter((r) => r.batchId === batchId && r.date >= from));
};

export const centreSummary = async (days = 30, batchIds?: string[]): Promise<Summary> => {
  const from = toISO(addDays(new Date(), -days));
  return summarise(store.attendance.filter((r) => r.date >= from && (!batchIds || batchIds.includes(r.batchId))));
};

/** Attendance % per class day over the last `days` days (only days with records). */
export async function dailyTrend(days = 14, batchIds?: string[]) {
  const out: { label: string; value: number }[] = [];
  for (let back = days; back >= 1; back--) {
    const d = addDays(new Date(), -back);
    const date = toISO(d);
    const recs = store.attendance.filter((r) => r.date === date && (!batchIds || batchIds.includes(r.batchId)));
    if (recs.length === 0) continue;
    out.push({ label: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }), value: summarise(recs).percent });
  }
  return out;
}

export async function lowAttendance(threshold = 75, batchIds?: string[]) {
  return store.students
    .filter((s) => s.status === "active" && (!batchIds || batchIds.includes(s.batchId)))
    .map((s) => ({ student: s, summary: summarise(store.attendance.filter((r) => r.studentId === s.id)) }))
    .filter((x) => x.summary.total > 0 && x.summary.percent < threshold)
    .sort((a, b) => a.summary.percent - b.summary.percent);
}

/** Batches that meet today but have no attendance saved yet. */
export async function pendingToday(date: string, staffId?: string) {
  const weekday = new Date(`${date}T12:00:00`).getDay();
  return store.batches.filter(
    (b) =>
      (!staffId || b.staffId === staffId) &&
      b.days.includes(weekday) &&
      !store.attendance.some((r) => r.batchId === b.id && r.date === date),
  );
}

export async function saveAttendance(batchId: string, date: string, entries: { studentId: string; status: StudentAttendanceStatus }[]) {
  store.attendance = store.attendance.filter((r) => !(r.batchId === batchId && r.date === date));
  for (const e of entries) store.attendance.push({ batchId, date, studentId: e.studentId, status: e.status });
}

// ---- staff attendance ----
export const staffAttendanceOn = async (date: string) => store.staffAttendance.filter((r) => r.date === date);
export const staffRecords = async (staffId: string) =>
  store.staffAttendance.filter((r) => r.staffId === staffId).sort((a, b) => b.date.localeCompare(a.date));

export async function staffSummary(staffId: string, days = 30) {
  const from = toISO(addDays(new Date(), -days));
  const recs = store.staffAttendance.filter((r) => r.staffId === staffId && r.date >= from);
  const present = recs.filter((r) => r.status === "present").length;
  return { present, absent: recs.filter((r) => r.status === "absent").length, leave: recs.filter((r) => r.status === "leave").length, total: recs.length, percent: pct(present, recs.length) };
}

export async function setStaffAttendance(date: string, staffId: string, status: StaffAttendanceStatus) {
  store.staffAttendance = store.staffAttendance.filter((r) => !(r.date === date && r.staffId === staffId));
  const rec: StaffAttendanceRecord = { date, staffId, status };
  store.staffAttendance.push(rec);
}
