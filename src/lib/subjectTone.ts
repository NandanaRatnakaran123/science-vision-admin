/** A stable colour per subject, so avatars and chips are easy to scan. */
const TONES = [
  { chip: "bg-cyan-50 text-cyan-700 ring-cyan-200", avatar: "from-cyan-600 to-cyan-400" },
  { chip: "bg-violet-50 text-violet-700 ring-violet-200", avatar: "from-violet-600 to-violet-400" },
  { chip: "bg-emerald-50 text-emerald-700 ring-emerald-200", avatar: "from-emerald-600 to-emerald-400" },
  { chip: "bg-amber-50 text-amber-700 ring-amber-200", avatar: "from-amber-500 to-amber-300" },
  { chip: "bg-rose-50 text-rose-700 ring-rose-200", avatar: "from-rose-500 to-rose-300" },
  { chip: "bg-sky-50 text-sky-700 ring-sky-200", avatar: "from-sky-600 to-sky-400" },
] as const;

export function subjectTone(subject: string) {
  let h = 0;
  for (const c of subject.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
