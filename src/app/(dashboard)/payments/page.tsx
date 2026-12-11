import { recordPaymentAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/ActionForm";
import { Badge } from "@/components/ui/Badge";
import { BarChart } from "@/components/ui/BarChart";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Field, Input, Select } from "@/components/ui/Field";
import { FilterPills } from "@/components/ui/FilterPills";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { requireUser } from "@/lib/auth";
import { monthLabel } from "@/lib/dates";
import { formatDate, formatINR } from "@/lib/utils";
import { invoiceMonths, listInvoices, monthlyCollection, paymentSummary, type InvoiceView } from "@/services/payments";
import { getStudent, listStudents } from "@/services/people";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ month?: string; status?: string }> }) {
  const user = await requireUser(["admin", "student"]);
  const sp = await searchParams;
  return user.role === "admin" ? <AdminPayments month={sp.month} status={sp.status} /> : <StudentPayments studentId={user.refId!} />;
}

function Status({ i }: { i: InvoiceView }) {
  return <Badge value={i.overdue ? "overdue" : i.status} />;
}

async function AdminPayments({ month, status }: { month?: string; status?: string }) {
  const [months, students, collection] = await Promise.all([invoiceMonths(), listStudents(), monthlyCollection()]);
  const [invoices, summary] = await Promise.all([listInvoices({ month, status }), paymentSummary(month)]);
  const name = (id: string) => students.find((s) => s.id === id)?.name ?? id;

  return (
    <>
      <PageHeader title="Payments" subtitle="Monthly tuition fee invoices. Fees are due on the 10th." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Billed" value={formatINR(summary.billed)} hint={month ? monthLabel(month) : "All months"} />
        <StatCard label="Collected" value={formatINR(summary.collected)} tone="green" />
        <StatCard label="Outstanding" value={formatINR(summary.outstanding)} tone="amber" />
        <StatCard label="Overdue" value={formatINR(summary.overdueAmount)} hint={`${summary.overdueCount} invoices`} tone="rose" />
      </div>
      <Card title="Collected per month (₹ thousand)" className="mt-6">
        <BarChart data={collection.map((c) => ({ label: c.label, value: Math.round(c.collected / 1000) }))} max={Math.max(1, ...collection.map((c) => Math.round(c.billed / 1000)))} unit="k" height={120} />
      </Card>

      <div className="mb-4 mt-6 space-y-2">
        <FilterPills basePath="/payments" param="month" current={month} extra={{ status }} options={[{ value: "", label: "All months" }, ...months.map((m) => ({ value: m, label: monthLabel(m) }))]} />
        <FilterPills basePath="/payments" param="status" current={status} extra={{ month }} options={[{ value: "", label: "Any status" }, { value: "paid", label: "Paid" }, { value: "partial", label: "Partial" }, { value: "pending", label: "Pending" }, { value: "overdue", label: "Overdue" }]} />
      </div>
      <DataTable
        rows={invoices}
        columns={[
          { header: "Student", cell: (i) => <span className="font-medium">{name(i.studentId)}</span> },
          { header: "Month", cell: (i) => monthLabel(i.month) },
          { header: "Amount", cell: (i) => formatINR(i.amount) },
          { header: "Paid", cell: (i) => formatINR(i.paid) },
          { header: "Status", cell: (i) => <Status i={i} /> },
          { header: "Receipt", cell: (i) => i.receiptNo ? <>{i.receiptNo}<span className="block text-xs text-slate-500">{i.paidOn && formatDate(i.paidOn)} · {i.method}</span></> : "—" },
          {
            header: "Action",
            cell: (i) => i.due > 0 ? (
              <details>
                <summary className="cursor-pointer text-sm font-semibold text-brand">Record payment</summary>
                <ActionForm action={recordPaymentAction} submitLabel="Save payment" className="mt-2 grid w-56 gap-2">
                  <>
                    <>
                      <input type="hidden" name="invoiceId" value={i.id} />
                      <Field label={`Amount (due ${formatINR(i.due)})`} name="amount"><Input name="amount" type="number" min={1} max={i.due} defaultValue={i.due} required /></Field>
                      <Field label="Method"><Select name="method" defaultValue="Cash">{["Cash", "UPI", "Card", "Bank transfer"].map((m) => <option key={m}>{m}</option>)}</Select></Field>
                    </>
                  </>
                </ActionForm>
              </details>
            ) : <span className="text-slate-400">—</span>,
          },
        ]}
      />
    </>
  );
}

async function StudentPayments({ studentId }: { studentId: string }) {
  const [student, invoices] = await Promise.all([getStudent(studentId), listInvoices({ studentId })]);
  const due = invoices.reduce((s, i) => s + i.due, 0);
  const paid = invoices.reduce((s, i) => s + i.paid, 0);
  return (
    <>
      <PageHeader title="My payments" subtitle={student?.name} />
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Total due" value={due ? formatINR(due) : "Nothing due"} tone={due ? "rose" : "green"} />
        <StatCard label="Paid so far" value={formatINR(paid)} tone="green" />
      </div>
      <h2 className="mb-2 mt-8 text-lg font-semibold text-brand-dark">Fee history</h2>
      <DataTable rows={invoices} columns={[
        { header: "Month", cell: (i) => monthLabel(i.month) },
        { header: "Amount", cell: (i) => formatINR(i.amount) },
        { header: "Paid", cell: (i) => formatINR(i.paid) },
        { header: "Due date", cell: (i) => formatDate(i.dueDate) },
        { header: "Status", cell: (i) => <Status i={i} /> },
        { header: "Receipt", cell: (i) => i.receiptNo ?? "—" },
      ]} />
      <p className="mt-3 text-sm text-slate-500">To pay, contact the front desk. Online payment is not set up yet.</p>
    </>
  );
}
