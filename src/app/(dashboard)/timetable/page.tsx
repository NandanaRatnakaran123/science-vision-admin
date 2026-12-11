import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { formatTime, WEEKDAYS } from "@/lib/dates";
import { listBatches, getStudent } from "@/services/people";
import { cn } from "@/lib/utils";

export default async function TimetablePage() {
  const user = await requireUser(["staff", "student"]);
  const student = user.role === "student" ? await getStudent(user.refId!) : undefined;
  const all = await listBatches(user.role === "staff" ? user.refId : undefined);
  const batches = student ? all.filter((b) => b.id === student.batchId) : all;
  const order = [1, 2, 3, 4, 5, 6, 0];
  const today = new Date().getDay();
  return (
    <>
      <PageHeader title="Weekly timetable" subtitle={user.role === "staff" ? "Your classes this week." : "Your batch schedule."} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {order.map((d) => {
          const todays = batches.filter((b) => b.days.includes(d)).sort((a, b) => a.start.localeCompare(b.start));
          return (
            <Card key={d} title={WEEKDAYS[d] + (d === today ? " · today" : "")} className={cn(d === today && "ring-2 ring-brand")}>
              {todays.length === 0 ? <p className="text-sm text-slate-400">No class</p> : (
                <ul className="space-y-3">{todays.map((b) => (<li key={b.id} className="text-sm"><p className="font-semibold">{b.name}</p><p className="text-slate-500">{formatTime(b.start)} – {formatTime(b.end)} · {b.room}</p></li>))}</ul>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
