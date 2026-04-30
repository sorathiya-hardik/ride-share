"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  HomeIcon,
  PlusCircleIcon,
  SearchIcon,
  ClockIcon,
  WalletIcon,
  LogOutIcon,
  XIcon,
  UsersIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

const navItems = [
  { label: "Dashboard", href: ROUTES.dashboard, Icon: HomeIcon },
  { label: "Create Ride", href: ROUTES.createRide, Icon: PlusCircleIcon },
  { label: "Find Ride", href: ROUTES.findRide, Icon: SearchIcon },
  { label: "Manage Requests", href: ROUTES.rideRequests, Icon: UsersIcon },
  { label: "Ride History", href: ROUTES.rideHistory, Icon: ClockIcon },
  { label: "Wallet", href: ROUTES.wallet, Icon: WalletIcon },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} />}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 z-50 flex w-60 flex-col bg-white border-r border-[#E5E7EB] transition-transform duration-200 ease-in-out",
          "top-0 h-full lg:top-16 lg:h-[calc(100vh-4rem)] lg:z-20",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Mobile-only close header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB] lg:hidden">
          <span className="text-sm font-semibold text-[#111827]">Menu</span>
          <button
            onClick={onClose}
            className="text-[#6B7280] hover:text-[#111827]"
            aria-label="Close sidebar"
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map(({ label, href, Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#EFF6FF] text-[#2563EB]"
                    : "text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]",
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-5 pt-3">
          <button
            onClick={() => signOut({ callbackUrl: ROUTES.signIn })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#EF4444] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
          >
            <LogOutIcon size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
