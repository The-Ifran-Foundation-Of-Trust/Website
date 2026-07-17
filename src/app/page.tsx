import { AuthCard } from "@/components/auth/AuthCard";
import { EducationPatternBackground } from "@/components/background/EducationPatternBackground";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-[#0a0f1c]">
      {/* Professional Educational WhatsApp-style Pattern */}
      <EducationPatternBackground />

      <div className="relative z-10 w-full flex justify-center">
        <AuthCard />
      </div>
    </main>
  );
}
