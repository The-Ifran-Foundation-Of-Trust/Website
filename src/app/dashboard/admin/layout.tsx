import { AdminSidebar } from "@/components/dashboard/AdminSidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";
import { MobileSidebar } from "@/components/dashboard/MobileSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-emerald-100 selection:text-emerald-900">
      {/* Subtle Background decor */}
      <DashboardBackground role="admin" />
      
      <MobileSidebar>
        <AdminSidebar />
      </MobileSidebar>
      
      <main className="flex-1 overflow-y-auto">
        <div className="h-full w-full max-w-[1400px] mx-auto p-4 pt-20 md:p-8 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
