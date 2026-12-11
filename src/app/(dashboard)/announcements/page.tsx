import { addAnnouncementAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/ActionForm";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { listAnnouncements } from "@/services/comms";

export default async function AnnouncementsPage() {
  const user = await requireUser();
  const items = await listAnnouncements(user.role);
  return (
    <>
      <PageHeader title="Announcements" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((a) => (
            <Card key={a.id}>
              <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold text-brand-dark">{a.title}</h2><Badge value="contacted" label={`For ${a.audience}`} /></div>
              <p className="mt-1 text-sm text-slate-600">{a.body}</p>
              <p className="mt-2 text-xs text-slate-400">{a.author} · {formatDate(a.publishedAt)}</p>
            </Card>
          ))}
          {items.length === 0 && <p className="text-slate-400">No announcements.</p>}
        </div>
        {user.role !== "student" && (
          <Card title="Post an announcement">
            <ActionForm action={addAnnouncementAction} submitLabel="Post">
              <>
                <>
                  <Field label="Title" name="title"><Input name="title" required /></Field>
                  <Field label="Message" name="body"><Textarea name="body" rows={4} required /></Field>
                  <Field label="Audience"><Select name="audience" defaultValue="all"><option value="all">Everyone</option><option value="students">Students</option><option value="staff">Staff</option></Select></Field>
                </>
              </>
            </ActionForm>
          </Card>
        )}
      </div>
    </>
  );
}
