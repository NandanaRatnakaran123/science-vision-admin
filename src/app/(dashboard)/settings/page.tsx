import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { DEMO_USERS } from "@/lib/demo-users";
import { ROLE_LABEL } from "@/config/nav";

export default async function SettingsPage() {
  await requireUser(["admin"]);
  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Demo logins (temporary)">
          <p className="mb-3 text-sm text-slate-500">These accounts are hard-coded for exploring the portal. Real login rules are still to be decided.</p>
          <ul className="space-y-2 text-sm">
            {DEMO_USERS.map((u) => (<li key={u.id} className="flex justify-between gap-2"><span className="font-medium">{ROLE_LABEL[u.role]}</span><span className="text-slate-500">{u.email}</span></li>))}
          </ul>
        </Card>
        <Card title="Still to configure">
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Real database and user accounts</li>
            <li>Fee plans and late-fee rules</li>
            <li>Connect the website enquiry form to Enquiries</li>
            <li>SMS / WhatsApp reminders for absences and dues</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
