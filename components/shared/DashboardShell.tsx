"use client";

import { useSidebarOpen, useUIStore } from "@/stores/useUIStore";
import Sidebar from "@/components/shared/Sidebar";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

interface DashboardShellProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const sidebarOpen = useSidebarOpen();
  const { setSidebarOpen, toggleSidebar } = useUIStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
      {/* Full-width sticky navbar — spans the entire top above sidebar and content */}
      <Navbar onMenuToggle={toggleSidebar} />

      {/* Fixed sidebar + scrollable content column */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col lg:pl-60">
        <main className="flex-1 px-4 py-6 sm:px-6">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
