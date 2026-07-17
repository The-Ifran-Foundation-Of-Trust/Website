import { DecorativeCloud } from "@/components/background/DecorativeCloud";

export default function LibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#FAFAFA] overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      <DecorativeCloud />
      
      {/* Placeholder Sidebar */}
      <aside className="w-64 bg-white/70 backdrop-blur-xl border-r border-gray-100 p-6 flex flex-col z-20 shadow-glass hidden md:flex">
        <h2 className="text-xl font-bold text-gray-800 mb-8">Library Portal</h2>
        <nav className="space-y-2 flex-1">
          <div className="px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-medium">Dashboard</div>
          <div className="px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-xl cursor-pointer">My Books</div>
          <div className="px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-xl cursor-pointer">Search</div>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
