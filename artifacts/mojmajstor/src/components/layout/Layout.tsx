import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { InfoStrip } from "./InfoStrip";
import { useLocation } from "wouter";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isCountryPage = /^\/(slovenija|hrvatska|srbija|bosna|makedonija|crna-gora|si|hr|rs|ba|me|mk)(\/|$)/i.test(location);
  if (isCountryPage) return <>{children}</>;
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
