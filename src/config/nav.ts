import type { Role } from "@/types";

export interface NavItem { label: string; href: string; icon: string }

const dashboard = { label: "Dashboard", href: "/dashboard", icon: "home" };
const announcements = { label: "Announcements", href: "/announcements", icon: "megaphone" };

export const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  admin: [
    dashboard,
    { label: "Students", href: "/students", icon: "users" },
    { label: "Staff", href: "/staff", icon: "briefcase" },
    { label: "Batches", href: "/batches", icon: "layers" },
    { label: "Attendance", href: "/attendance", icon: "check" },
    { label: "Payments", href: "/payments", icon: "wallet" },
    { label: "Exams", href: "/exams", icon: "file" },
    { label: "Activities", href: "/activities", icon: "pulse" },
    { label: "Enquiries", href: "/enquiries", icon: "inbox" },
    announcements,
    { label: "Masters", href: "/masters", icon: "grid" },
    { label: "Settings", href: "/settings", icon: "gear" },
  ],
  staff: [
    dashboard,
    { label: "My Batches", href: "/batches", icon: "layers" },
    { label: "Attendance", href: "/attendance", icon: "check" },
    { label: "Students", href: "/students", icon: "users" },
    { label: "Exams", href: "/exams", icon: "file" },
    { label: "Timetable", href: "/timetable", icon: "calendar" },
    { label: "Activities", href: "/activities", icon: "pulse" },
    announcements,
  ],
  student: [
    dashboard,
    { label: "Attendance", href: "/attendance", icon: "check" },
    { label: "Payments", href: "/payments", icon: "wallet" },
    { label: "Exams & Results", href: "/exams", icon: "file" },
    { label: "Timetable", href: "/timetable", icon: "calendar" },
    { label: "Activities", href: "/activities", icon: "pulse" },
    announcements,
  ],
};

export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", staff: "Staff", student: "Student" };
