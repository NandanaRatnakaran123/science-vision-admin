import { store } from "@/data/store";
import type { Invoice, PaymentMethod } from "@/types";
import { monthLabel, todayISO } from "@/lib/dates";

export type InvoiceView = Invoice & { overdue: boolean; due: number };

const view = (i: Invoice): InvoiceView => ({
  ...i,
  due: i.amount - i.paid,
  overdue: i.status !== "paid" && i.dueDate < todayISO(),
});

export async function listInvoices(opts: { month?: string; status?: string; studentId?: string; studentIds?: string[] } = {}) {
  return store.invoices
    .map(view)
    .filter(
      (i) =>
        (!opts.month || i.month === opts.month) &&
        (!opts.studentId || i.studentId === opts.studentId) &&
        (!opts.studentIds || opts.studentIds.includes(i.studentId)) &&
        (!opts.status || (opts.status === "overdue" ? i.overdue : i.status === opts.status)),
    )
    .sort((a, b) => b.month.localeCompare(a.month) || a.studentId.localeCompare(b.studentId, undefined, { numeric: true }));
}

export const invoiceMonths = async () => [...new Set(store.invoices.map((i) => i.month))].sort().reverse();

export async function paymentSummary(month?: string) {
  const list = store.invoices.filter((i) => !month || i.month === month).map(view);
  const billed = list.reduce((s, i) => s + i.amount, 0);
  const collected = list.reduce((s, i) => s + i.paid, 0);
  const overdue = list.filter((i) => i.overdue);
  return {
    billed,
    collected,
    outstanding: billed - collected,
    overdueCount: overdue.length,
    overdueAmount: overdue.reduce((s, i) => s + i.due, 0),
  };
}

export async function monthlyCollection() {
  const months = await invoiceMonths();
  return months
    .slice()
    .reverse()
    .map((m) => {
      const list = store.invoices.filter((i) => i.month === m);
      return { label: monthLabel(m), billed: list.reduce((s, i) => s + i.amount, 0), collected: list.reduce((s, i) => s + i.paid, 0) };
    });
}

export async function recordPayment(invoiceId: string, amount: number, method: PaymentMethod) {
  const inv = store.invoices.find((i) => i.id === invoiceId);
  if (!inv) return null;
  inv.paid = Math.min(inv.amount, inv.paid + amount);
  inv.status = inv.paid >= inv.amount ? "paid" : "partial";
  inv.paidOn = todayISO();
  inv.method = method;
  inv.receiptNo = `SV-${++store.counters.receipt}`;
  return inv;
}
