import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { InfoStrip } from "./InfoStrip";
import { BannerSlot, MiddleBannerFallback } from "@/components/ads/BannerSlot";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans overflow-x-hidden w-full">
      <Navbar />
      <InfoStrip />
      <BannerSlot slot="top" />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <MiddleBannerFallback />
      <BannerSlot slot="bottom" />
      <Footer />
      <BannerSlot slot="floating" />
    </div>
  );
}
