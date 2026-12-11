import { EnquiryStatusSelect } from "@/components/forms/EnquiryStatusSelect";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { listEnquiries } from "@/services/comms";

export default async function EnquiriesPage() {
  await requireUser(["admin"]);
  const rows = await listEnquiries();
  return (
    <>
      <PageHeader title="Enquiries" subtitle="Admission enquiries from the website. Sample entries until the website form is connected." />
      <DataTable rows={rows} columns={[
        { header: "Name", cell: (q) => <><span className="font-medium">{q.name}</span><span className="block text-xs text-slate-500">{q.phone}</span></> },
        { header: "Course", cell: (q) => q.course },
        { header: "Message", cell: (q) => q.message },
        { header: "Received", cell: (q) => formatDate(q.createdAt) },
        { header: "Status", cell: (q) => <Badge value={q.status} /> },
        { header: "Update", cell: (q) => <EnquiryStatusSelect id={q.id} status={q.status} /> },
      ]} />
    </>
  );
}
