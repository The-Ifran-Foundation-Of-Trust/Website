import { AuthCard } from "@/components/auth/AuthCard";
import { GalaxyBackground } from "@/components/background/GalaxyBackground";
import { TopRightAbstract } from "@/components/background/TopRightAbstract";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-[#020024]">
      {/* 3D Galaxy Purple Background */}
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
