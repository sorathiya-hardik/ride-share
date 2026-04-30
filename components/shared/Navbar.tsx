"use client";

import { usePathname } from "next/navigation";
import { BellIcon, MenuIcon, IndianRupeeIcon, BellOffIcon, BikeIcon } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useNotificationStore, useUnreadCount } from "@/stores/useNotificationStore";
import { useWalletBalance, useUser } from "@/stores/useAuthStore";
import { formatNumber } from "@/lib/format";
import { ROUTES } from "@/lib/constants";

interface NavbarProps {
  onMenuToggle: () => void;
}

function getPageTitle(path: string): string {
  if (path === ROUTES.dashboard) return "Dashboard";
  if (path === ROUTES.createRide) return "Create Ride";
  if (path.startsWith(ROUTES.findRideRequests)) return "My Requests";
  if (path.startsWith(ROUTES.findRide)) return "Find Ride";
  if (path.startsWith(ROUTES.rideRequests)) return "Manage Requests";
  if (path.startsWith(ROUTES.rideHistory)) return "Ride History";
  if (path.startsWith(ROUTES.wallet)) return "Wallet";
  return "BikeShare";
}

export default function Navbar({ onMenuToggle }: NavbarProps) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  const user = useUser();
  const walletBalance = useWalletBalance();
  const unreadCount = useUnreadCount();
  const { notifications, markAllRead, markRead } = useNotificationStore();
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-white px-4 shadow-sm">
      {/* Hamburger (mobile/tablet) */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden text-[#4B5563] hover:text-[#111827] shrink-0"
        aria-label="Open menu"
      >
        <MenuIcon size={22} />
      </button>

      {/* Logo — always in navbar; sidebar has no logo */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0">
          <BikeIcon className="w-5 h-5 text-white" />
        </div>
        <span className="hidden sm:block text-[18px] font-bold text-[#111827]">BikeShare</span>
      </div>

      {/* Vertical divider + current page title — desktop */}
      <div className="hidden lg:flex items-center gap-4">
        <div className="h-6 w-px bg-[#E5E7EB]" />
        <h1 className="text-lg font-semibold text-[#111827]">{pageTitle}</h1>
      </div>

      {/* Current page title — mobile */}
      <h1 className="lg:hidden flex-1 text-base font-semibold text-[#111827] truncate">
        {pageTitle}
      </h1>

      {/* Spacer — desktop only */}
      <div className="hidden lg:flex flex-1" />

      {/* Wallet balance chip */}
      <div className="flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 text-sm font-medium text-[#2563EB]">
        <IndianRupeeIcon size={14} />
        <span suppressHydrationWarning>
          {formatNumber(walletBalance, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      </div>

      {/* Notification bell */}
      <DropdownMenu>
        <DropdownMenuTrigger
          className="relative text-[#4B5563] hover:text-[#111827] p-1"
          aria-label="Notifications"
        >
          <BellIcon size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF4444] text-[10px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel className="flex items-center justify-between">
            Notifications
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-[#2563EB] hover:underline font-normal"
              >
                Mark all read
              </button>
            )}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <BellOffIcon size={48} className="text-[#9CA3AF]" />
              <div>
                <p className="font-semibold text-[#111827]">All caught up!</p>
                <p className="text-sm text-[#6B7280]">No new notifications</p>
              </div>
            </div>
          ) : (
            notifications.slice(0, 5).map((n) => (
              <DropdownMenuItem
                key={n.id}
                onClick={() => markRead(n.id)}
                className="flex flex-col items-start gap-0.5 py-2"
              >
                <span className={n.isRead ? "text-[#6B7280]" : "font-medium"}>{n.message}</span>
                {!n.isRead && (
                  <Badge variant="secondary" className="text-[10px] h-4">
                    New
                  </Badge>
                )}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Avatar */}
      <Avatar className="h-8 w-8">
        <AvatarFallback className="bg-[#2563EB] text-white text-xs font-semibold">
          {initials}
        </AvatarFallback>
      </Avatar>
    </header>
  );
}
