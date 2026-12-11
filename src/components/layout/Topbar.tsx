import type { SessionUser } from "@/types";
import { ROLE_LABEL } from "@/config/nav";
import { LogoutButton } from "./LogoutButton";

export function Topbar({ user }: { user: SessionUser }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-brand/10 bg-white px-6 py-3">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-cyan-700 to-rose-500 text-sm font-bold text-white">{user.name.charAt(0)}</span>
        <div className="leading-tight">
          <p className="text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-slate-500">{ROLE_LABEL[user.role]}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <LogoutButton />
      </div>
    </header>
  );
}
