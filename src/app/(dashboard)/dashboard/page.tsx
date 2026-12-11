import { requireUser } from "@/lib/auth";
import { AdminDashboard } from "./AdminDashboard";
import { StaffDashboard } from "./StaffDashboard";
import { StudentDashboard } from "./StudentDashboard";

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "admin") return <AdminDashboard />;
  if (user.role === "staff") return <StaffDashboard staffId={user.refId!} name={user.name} />;
  return <StudentDashboard studentId={user.refId!} name={user.name} />;
}
