"use client";
import { useTransition } from "react";
import { setEnquiryStatusAction } from "@/app/actions";
import { Select } from "@/components/ui/Field";
import type { EnquiryStatus } from "@/types";

export function EnquiryStatusSelect({ id, status }: { id: string; status: EnquiryStatus }) {
  const [pending, start] = useTransition();
  return (
    <Select aria-label="Enquiry status" value={status} disabled={pending} className="w-32" onChange={(e) => start(async () => { await setEnquiryStatusAction(id, e.target.value as EnquiryStatus); })}>
      <option value="new">New</option><option value="contacted">Contacted</option><option value="enrolled">Enrolled</option><option value="closed">Closed</option>
    </Select>
  );
}
