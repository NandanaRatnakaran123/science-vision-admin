import { store } from "@/data/store";
import { pct } from "@/lib/utils";
import { todayISO } from "@/lib/dates";

export async function listExams(opts: { batchIds?: string[] } = {}) {
  return store.exams
    .filter((e) => !opts.batchIds || opts.batchIds.includes(e.batchId))
    .map((e) => {
      const res = store.results.filter((r) => r.examId === e.id);
      const avg = res.length ? Math.round(res.reduce((s, r) => s + r.marks, 0) / res.length) : null;
      return { ...e, upcoming: e.date >= todayISO() && res.length === 0, resultCount: res.length, avg, avgPercent: avg === null ? null : pct(avg, e.maxMarks) };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const getExam = async (id: string) => store.exams.find((e) => e.id === id);
export const examResults = async (examId: string) => store.results.filter((r) => r.examId === examId);
export const studentResults = async (studentId: string) =>
  store.results
    .filter((r) => r.studentId === studentId)
    .map((r) => ({ ...r, exam: store.exams.find((e) => e.id === r.examId)! }))
    .sort((a, b) => b.exam.date.localeCompare(a.exam.date));

export async function saveMarks(examId: string, entries: { studentId: string; marks: number }[]) {
  store.results = store.results.filter((r) => r.examId !== examId);
  for (const e of entries) store.results.push({ examId, ...e });
}

export async function addExam(input: { title: string; batchId: string; date: string; maxMarks: number }) {
  store.exams.push({ id: `ex${++store.counters.exam}`, ...input });
}
