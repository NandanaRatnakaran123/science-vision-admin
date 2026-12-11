"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/config/nav";

export function Sidebar({ items, name, roleLabel }: { items: NavItem[]; name: string; roleLabel: string }) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  return (
    <>
      <aside className="no-print hidden w-64 shrink-0 flex-col bg-gradient-to-b from-cyan-900 to-cyan-800 text-white md:flex">
        <div className="px-6 py-6">
          <p className="text-xl font-bold">{name}</p>
          <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-cyan-200">{roleLabel} portal</p>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1 px-3 pb-6">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-cyan-100 hover:bg-white/10", active(item.href) && "bg-white text-cyan-900 hover:bg-white")}
            >
              <Icon name={item.icon} className="size-[18px]" />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <nav aria-label="Main" className="no-print flex gap-2 overflow-x-auto bg-cyan-900 px-3 py-2 md:hidden">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className={cn("shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-cyan-100", active(item.href) && "bg-white text-cyan-900")}>
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
