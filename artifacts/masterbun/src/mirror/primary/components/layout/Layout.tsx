import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { InfoStrip } from "./InfoStrip";
import { BannerSlot, BannerOutsideListings, MiddleBannerFallback } from "@/mirror/primary/components/ads/BannerSlot";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans overflow-x-hidden w-full">
      <Navbar />
      <InfoStrip />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <BannerOutsideListings slot="top" />
      <MiddleBannerFallback />
      <BannerOutsideListings slot="bottom" />
      <Footer />
      <BannerSlot slot="floating" />
    </div>
  );
}
