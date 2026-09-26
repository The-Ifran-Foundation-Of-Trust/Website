import { TiftCenterLoader } from "@/components/ui/TiftCenterLoader";

export default function Loading() {
  return (
    <div className="w-full min-h-[60vh] flex items-center justify-center p-8">
      <TiftCenterLoader size="lg" />
    </div>
  );
}
