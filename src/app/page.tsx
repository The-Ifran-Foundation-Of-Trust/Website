import { AuthCard } from "@/components/auth/AuthCard";
import { EducationPatternBackground } from "@/components/background/EducationPatternBackground";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LightPreloader } from "@/components/animations/LightPreloader";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-x-hidden bg-slate-50 dark:bg-[#030712] transition-colors duration-300">
      {/* Short Landing Preloader with TIFT Logo and Buffer Dots */}
      <LightPreloader />

      {/* Top Left Theme Toggle */}
      <div className="absolute top-5 left-5 z-40">
        <ThemeToggle variant="pill" />
      </div>

      {/* Professional Educational Pattern */}
      <EducationPatternBackground />

      <div className="relative z-10 w-full flex justify-center">
        <AuthCard />
      </div>
    </main>
  );
}
