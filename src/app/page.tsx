import { AuthCard } from "@/components/auth/AuthCard";
import { FloatingBlob } from "@/components/background/FloatingBlob";
import { DecorativeCloud } from "@/components/background/DecorativeCloud";
import { TopRightAbstract } from "@/components/background/TopRightAbstract";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-[#fafafa]">
      {/* Background blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Abstract shape cloud from top right (Desktop only) */}
        <TopRightAbstract />

        {/* Massive top-left emerald blob */}
        <FloatingBlob
          className="bg-emerald-300 -top-48 -left-48 w-[700px] h-[700px] md:w-[900px] md:h-[900px] opacity-30"
          delay={0}
          duration={25}
        />
        {/* Smaller bottom-right lime blob */}
        <FloatingBlob
          className="bg-lime-200 -bottom-32 -right-32 w-[500px] h-[500px] md:w-[700px] md:h-[700px] opacity-20"
          delay={3}
          duration={30}
        />
        
        {/* PC-Only Moving Green Cloud from Top-Left to Mid */}
        <DecorativeCloud />
      </div>

      {/* Auth Card */}
      <div className="relative z-10 w-full flex justify-center">
        <AuthCard />
      </div>
    </main>
  );
}
