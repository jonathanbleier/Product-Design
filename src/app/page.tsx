import Sidebar from "@/components/Sidebar";
import MobilePreview from "@/components/MobilePreview";
import ConfigDrawer from "@/components/ConfigDrawer";

export default function Home() {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#F7F7F7]">
      {/* Preview layer — z-10, always viewport center, never shifts */}
      <div className="pointer-events-none absolute bottom-0 left-[388px] right-[350px] top-0 z-10 flex items-center justify-center">
        <div className="pointer-events-auto">
          <MobilePreview />
        </div>
      </div>

      {/* Left sidebar — z-20, anchored to left edge */}
      <div className="absolute left-0 top-0 z-20 h-full w-[388px]">
        <Sidebar />
      </div>

      {/* Right drawer — z-20, anchored to right edge, slides independently */}
      <ConfigDrawer />
    </div>
  );
}
