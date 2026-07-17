import { AuthCard } from "@/components/auth/AuthCard";
import { GalaxyBackground } from "@/components/background/GalaxyBackground";
import { TopRightAbstract } from "@/components/background/TopRightAbstract";
import { Preloader } from "@/components/animations/Preloader";
import { BorderFlames } from "@/components/animations/BorderFlames";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-[#020024]">
      {/* Cinematic Starting Animation */}
      <Preloader />
      
      {/* Border Flames Effect */}
      <BorderFlames />

      {/* 3D Galaxy Purple Background with Nebula */}
      <GalaxyBackground />

      {/* Background blobs (abstract shape cloud) */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Abstract shape cloud from top right (Desktop only) */}
        <TopRightAbstract />
      </div>

      {/* Auth Card */}
      <div className="relative z-10 w-full flex justify-center">
        <AuthCard />
      </div>
    </main>
  );
}
