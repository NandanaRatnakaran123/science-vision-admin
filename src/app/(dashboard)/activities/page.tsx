import { addActivityAction } from "@/app/actions";
import { ACTIVITY_TYPES, ActivityFeed } from "@/components/ActivityFeed";
import { ActionForm } from "@/components/forms/ActionForm";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { FilterPills } from "@/components/ui/FilterPills";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { listActivities } from "@/services/comms";
import { getStudent, listBatches } from "@/services/people";

export default async function ActivitiesPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const user = await requireUser();
  const { type } = await searchParams;
  let batchIds: string[] | undefined;
  if (user.role === "staff") batchIds = (await listBatches(user.refId)).map((b) => b.id);
  if (user.role === "student") { const s = await getStudent(user.refId!); batchIds = s ? [s.batchId] : []; }
  const items = await listActivities({ type, batchIds });
  const canPost = user.role !== "student";
  return (
    <>
      <PageHeader title="Activities" subtitle="What is happening at the centre: classes, tests, events, admissions and payments." />
      <div className="mb-4"><FilterPills basePath="/activities" param="type" current={type} options={[{ value: "", label: "All" }, ...ACTIVITY_TYPES.filter((t) => user.role === "admin" || !["payment", "admission"].includes(t.value))]} /></div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2"><ActivityFeed items={user.role === "admin" ? items : items.filter((i) => !["payment", "admission"].includes(i.type))} /></Card>
        {canPost && (
          <Card title="Log an activity">
            <ActionForm action={addActivityAction} submitLabel="Add to feed">
              <>
                <>
                  <Field label="Type"><Select name="type" defaultValue="event"><option value="event">Event</option><option value="class">Extra class</option><option value="exam">Exam</option><option value="notice">Notice</option></Select></Field>
                  <Field label="Title" name="title"><Input name="title" required /></Field>
                  <Field label="Details" name="detail"><Input name="detail" required /></Field>
                </>
              </>
            </ActionForm>
          </Card>
        )}
      </div>
    </>
  );
}
