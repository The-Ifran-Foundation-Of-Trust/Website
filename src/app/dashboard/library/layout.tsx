import { LibrarySidebar } from "@/components/dashboard/LibrarySidebar";
import { DecorativeCloud } from "@/components/background/DecorativeCloud";

export default function LibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      <DecorativeCloud />
      
      <LibrarySidebar />
      
      <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10 h-screen custom-scrollbar relative z-10">
        {children}
      </main>
    </div>
  );
}
