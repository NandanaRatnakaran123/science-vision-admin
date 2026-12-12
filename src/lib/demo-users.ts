import type { Role } from "@/types";

/**
 * DEMO ACCOUNTS ONLY. Login rules are still to be decided; replace this file with a real
 * user table (hashed passwords) when they are. `refId` links to the Staff / Student record.
 */
export interface DemoUser { id: string; name: string; email: string; password: string; role: Role; refId?: string }

export const DEMO_USERS: DemoUser[] = [
  { id: "u-admin", name: "Centre Admin", email: "fullstacksolutions@gmail.com", password: "admin123", role: "admin" },
  { id: "u-staff", name: "Asha Menon", email: "asha@sciencevision.test", password: "staff123", role: "staff", refId: "st1" },
  { id: "u-student", name: "Anil Kumar", email: "anil@example.com", password: "student123", role: "student", refId: "s1" },
];
