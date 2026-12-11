import { z } from "zod";

export const loginSchema = z.object({
  role: z.enum(["admin", "staff", "student"]),
  email: z.string().email(),
  password: z.string().min(6),
});

export const studentSchema = z.object({
  name: z.string().trim().min(2, "Enter the student's name"),
  grade: z.string().trim().min(1, "Enter the class"),
  batchId: z.string().min(1, "Choose a batch"),
  guardian: z.string().trim().min(2, "Enter the guardian's name"),
  phone: z.string().trim().min(8, "Enter a phone number"),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  body: z.string().trim().min(5, "Enter the message"),
  audience: z.enum(["all", "students", "staff"]),
});

export const paymentSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.coerce.number().int().positive("Enter an amount"),
  method: z.enum(["Cash", "UPI", "Card", "Bank transfer"]),
});

export const examSchema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  batchId: z.string().min(1, "Choose a batch"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  maxMarks: z.coerce.number().int().positive("Enter max marks"),
});

export const activitySchema = z.object({
  type: z.enum(["class", "exam", "event", "notice"]),
  title: z.string().trim().min(3, "Enter a title"),
  detail: z.string().trim().min(3, "Add a short description"),
});

export const studentStatusSchema = z.enum(["active", "inactive"]);

export const studentUpdateSchema = studentSchema.extend({
  id: z.string().min(1),
  status: studentStatusSchema,
});

const optionalText = z.string().trim().max(200).optional().transform((v) => v || undefined);

export const masterListSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a name for the list").max(60),
  description: optionalText,
});

export const masterItemSchema = z.object({
  listId: z.string().min(1),
  id: z.string().optional(),
  name: z.string().trim().min(1, "Enter a name").max(80),
  note: optionalText,
});

export const staffStatusSchema = z.enum(["active", "on-leave"]);

export const staffSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter the teacher's name"),
  subject: z.string().trim().min(2, "Enter a subject"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().min(8, "Enter a phone number"),
  status: staffStatusSchema.default("active"),
});

const time = z.string().regex(/^\d{2}:\d{2}$/, "Choose a time");
export const batchSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(2, "Enter a batch name"),
    courseSlug: z.string().min(1, "Choose a course"),
    days: z.array(z.coerce.number().int().min(0).max(6)).min(1, "Pick at least one day"),
    start: time,
    end: time,
    room: z.string().trim().min(1, "Enter a room"),
    staffId: z.string().min(1, "Choose a tutor"),
    monthlyFee: z.coerce.number().int().positive("Enter the monthly fee"),
  })
  .refine((b) => b.end > b.start, { path: ["end"], message: "End time must be after the start time" });
