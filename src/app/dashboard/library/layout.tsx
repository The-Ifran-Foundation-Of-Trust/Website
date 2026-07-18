import { LibrarySidebar } from "@/components/dashboard/LibrarySidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";
import { MobileSidebar } from "@/components/dashboard/MobileSidebar";

export default function LibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      <DashboardBackground role="library" />
      
      <MobileSidebar>
        <LibrarySidebar />
      </MobileSidebar>
      
      <main className="flex-1 overflow-y-auto">
        <div className="h-full w-full max-w-[1400px] mx-auto p-4 pt-20 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
