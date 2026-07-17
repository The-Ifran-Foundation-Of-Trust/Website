import { LibrarySidebar } from "@/components/dashboard/LibrarySidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";

export default function LibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      <DashboardBackground role="library" />
      
      <LibrarySidebar />
      
      <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
