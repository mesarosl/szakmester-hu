import { useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { InfoStrip } from "./InfoStrip";
import { AtSourceLayout } from "./AtSourceShell";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  useEffect(() => {
    const locale = location.startsWith("/at") ? "de-AT" : location.startsWith("/de") ? "de-DE" : "de";
    document.documentElement.lang = locale;
  }, [location]);
  if (location === "/at" || location.startsWith("/at/")) {
    return <AtSourceLayout>{children}</AtSourceLayout>;
  }
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background font-sans overflow-x-hidden w-full">
      <Navbar />
      <InfoStrip />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}
