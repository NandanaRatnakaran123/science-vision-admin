import { store } from "@/data/store";
import type { ActivityType, Audience, EnquiryStatus, Role } from "@/types";
import { toISO } from "@/lib/dates";

// ---- activities ----
export async function listActivities(opts: { limit?: number; batchIds?: string[]; type?: string } = {}) {
  return store.activities
    .filter((a) => (!opts.type || a.type === opts.type) && (!opts.batchIds || !a.batchId || opts.batchIds.includes(a.batchId)))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, opts.limit ?? 100);
}

export function logActivity(a: { type: ActivityType; title: string; detail: string; actor: string; batchId?: string }) {
  store.activities.push({ id: `ac${++store.counters.activity}`, at: new Date().toISOString(), ...a });
}

// ---- announcements ----
const visibleTo: Record<Role, Audience[]> = { admin: ["all", "students", "staff"], staff: ["all", "staff"], student: ["all", "students"] };
export async function listAnnouncements(role: Role) {
  return store.announcements.filter((a) => visibleTo[role].includes(a.audience)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.id.localeCompare(a.id));
}
export async function addAnnouncement(input: { title: string; body: string; audience: Audience; author: string }) {
  store.announcements.push({ id: `an${++store.counters.announcement}`, publishedAt: toISO(new Date()), ...input });
}

// ---- enquiries ----
export const listEnquiries = async () => [...store.enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export async function setEnquiryStatus(id: string, status: EnquiryStatus) {
  const q = store.enquiries.find((e) => e.id === id);
  if (q) q.status = status;
}
