import { Switch, Route, Router as WouterRouter } from "wouter";
import { useCountryHashLocation } from "@workspace/country-platform";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAnimatedFavicon } from "@/hooks/useAnimatedFavicon";
import NotFound from "@/pages/not-found";
import { installStaticFetchInterceptor } from "@/lib/static-fetch-interceptor";

installStaticFetchInterceptor();

import { Layout } from "@/components/layout/Layout";
import { Home } from "@/pages/Home";
import { Szakmesterek } from "@/pages/Szakmesterek";
import { Munkaborze } from "@/pages/Munkaborze";
import { Kontakt } from "@/pages/Kontakt";
import { MasterProfile } from "@/pages/MasterProfile";
import { JobDetail } from "@/pages/JobDetail";
import { MesterségekLeirasa } from "@/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/pages/KategoriaLeiras";
import { TippekTrukkok } from "@/pages/TippekTrukkok";
import { HirdetesFeladasa } from "@/pages/HirdetesFeladasa";
import { Reklamanyagok } from "@/pages/Reklamanyagok";
import { MunkatKeresok } from "@/pages/MunkatKeresok";
import { CountryPage } from "@/pages/CountryPage";
import { Aszf } from "@/pages/Aszf";
import { Adatvedelem } from "@/pages/Adatvedelem";
import { CookieKezeles } from "@/pages/CookieKezeles";
import { Arjegyzek } from "@/pages/Arjegyzek";
import { Impresszum } from "@/pages/Impresszum";
import { Rolunk } from "@/pages/Rolunk";
import { Szabalyzat } from "@/pages/Szabalyzat";
import { MesterRegisztracio } from "@/pages/MesterRegisztracio";
import { MunkakersoRegisztracio } from "@/pages/MunkakersoRegisztracio";
import { MegrendeloRegisztracio } from "@/pages/MegrendeloRegisztracio";
import { Belepés } from "@/pages/Belepés";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Static hosting supports both hash URLs written as `/#/path?query` and the
 * Wouter form `/?query#/path`. Normalize the former before child pages read
 * `window.location.search`, while stripping it from the route Wouter matches.
 */
function useStaticHashLocation() {
  const [rawLocation, navigate] = useCountryHashLocation();
  const queryIndex = rawLocation.indexOf("?");
  const route = queryIndex < 0 ? rawLocation : rawLocation.slice(0, queryIndex);

  if (queryIndex >= 0 && typeof window !== "undefined") {
    const url = new URL(window.location.href);
    const params = new URLSearchParams(url.search);
    new URLSearchParams(rawLocation.slice(queryIndex + 1)).forEach((value, key) => {
      params.set(key, value);
    });
    url.search = params.toString();
    url.hash = route || "/";
    window.history.replaceState(window.history.state, "", url);
  }

  const navigatePreservingScript: typeof navigate = (to, options) => {
    const [path, search = ""] = to.split("?");
    const params = new URLSearchParams(search);
    const currentScript = typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("script");
    if (/^\/srbija(?:\/|$)/.test(path) && !params.has("script") && (currentScript === "cyr" || currentScript === "lat")) {
      params.set("script", currentScript);
    }
    const query = params.toString();
    return navigate(query ? `${path}?${query}` : path, options);
  };

  return [route || "/", navigatePreservingScript] as [string, typeof navigate];
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        {/* Croatian routes */}
        <Route path="/majstori" component={Szakmesterek} />
        <Route path="/majstori/:id" component={MasterProfile} />
        <Route path="/burza-rada" component={Munkaborze} />
        <Route path="/burza-rada/:id" component={JobDetail} />
        <Route path="/trazim-posao" component={MunkatKeresok} />
        <Route path="/zanati" component={MesterségekLeirasa} />
        <Route path="/zanati/:slug" component={KategoriaLeiras} />
        <Route path="/kontakt" component={Kontakt} />
        <Route path="/savjeti" component={TippekTrukkok} />
        <Route path="/objavi-oglas" component={HirdetesFeladasa} />
        <Route path="/reklamni-materijali" component={Reklamanyagok} />
        <Route path="/o-nama" component={Rolunk} />
        <Route path="/cjenik" component={Arjegyzek} />
        <Route path="/uvjeti-koristenja" component={Aszf} />
        <Route path="/privatnost" component={Adatvedelem} />
        <Route path="/kolacici" component={CookieKezeles} />
        <Route path="/impresum" component={Impresszum} />
        <Route path="/pravila" component={Szabalyzat} />
        <Route path="/registracija/majstor" component={MesterRegisztracio} />
        <Route path="/registracija/radnik" component={MunkakersoRegisztracio} />
        <Route path="/registracija/narudzba" component={MegrendeloRegisztracio} />
        <Route path="/prijava" component={Belepés} />
        {/* Legacy Hungarian routes */}
        <Route path="/szakmesterek" component={Szakmesterek} />
        <Route path="/szakmesterek/:id" component={MasterProfile} />
        <Route path="/munkaborze" component={Munkaborze} />
        <Route path="/munkaborze/:id" component={JobDetail} />
        <Route path="/munkat-keresok" component={MunkatKeresok} />
        <Route path="/mesterségek" component={MesterségekLeirasa} />
        <Route path="/mesterségek/:slug" component={KategoriaLeiras} />
        <Route path="/tippek-trukkok" component={TippekTrukkok} />
        <Route path="/hirdetes-feladasa" component={HirdetesFeladasa} />
        <Route path="/reklamanyagok" component={Reklamanyagok} />
        <Route path="/rolunk" component={Rolunk} />
        <Route path="/arjegyzek" component={Arjegyzek} />
        <Route path="/aszf" component={Aszf} />
        <Route path="/adatvedelem" component={Adatvedelem} />
        <Route path="/cookie-kezeles" component={CookieKezeles} />
        <Route path="/impresszum" component={Impresszum} />
        <Route path="/szabalyzat" component={Szabalyzat} />
        <Route path="/regisztracio/mester" component={MesterRegisztracio} />
        <Route path="/regisztracio/munkas" component={MunkakersoRegisztracio} />
        <Route path="/regisztracio/megrendelo" component={MegrendeloRegisztracio} />
        <Route path="/belepés" component={Belepés} />
        {/* Local country portals and short country aliases. Keep the root hub untouched. */}
        <Route path="/:country/:section/:slug/:subslug" component={CountryPage} />
        <Route path="/:country/:section/:slug" component={CountryPage} />
        <Route path="/:country/:section" component={CountryPage} />
        <Route path="/:country" component={CountryPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function AppStatic() {
  useAnimatedFavicon();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter hook={useStaticHashLocation}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default AppStatic;
