import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "@/components/layout/Layout";
import { Home } from "@/pages/Home";
import { Fachleute } from "@/pages/Fachleute";
import { Jobborse } from "@/pages/Jobborse";
import { Kontakt } from "@/pages/Kontakt";
import { MasterProfile } from "@/pages/MasterProfile";
import { JobDetail } from "@/pages/JobDetail";
import { TippsTricks } from "@/pages/TippsTricks";
import { BerufeUebersicht } from "@/pages/BerufeUebersicht";
import { BerufeDetail } from "@/pages/BerufeDetail";
import { InseratAufgeben } from "@/pages/InseratAufgeben";
import { Werbematerialien } from "@/pages/Werbematerialien";
import { Arbeitssuchende } from "@/pages/Arbeitssuchende";
import { Agb } from "@/pages/Agb";
import { Datenschutz } from "@/pages/Datenschutz";
import { CookieRichtlinien } from "@/pages/CookieRichtlinien";
import { Preise } from "@/pages/Preise";
import { Impressum } from "@/pages/Impressum";
import { UberUns } from "@/pages/UberUns";
import { Richtlinien } from "@/pages/Richtlinien";
import { HandwerkerRegistrierung } from "@/pages/HandwerkerRegistrierung";
import { ArbeiterRegistrierung } from "@/pages/ArbeiterRegistrierung";
import { AuftraggeberRegistrierung } from "@/pages/AuftraggeberRegistrierung";
import { Anmelden } from "@/pages/Anmelden";
import { Germany } from "@/pages/CountryHomeAdapter";
import { AustriaSourceHome } from "@/components/austria-source-home/AustriaSourceHome";
import { CountryPrelaunchPage } from "@/pages/CountryPrelaunchPage";
import { CountryPublicPages } from "@/pages/CountryPublicPages";
import { CountryAccountPage } from "@/pages/CountryAccountPage";
import {
  AtSourceAboutPage,
  AtSourceCategoryPage,
  AtSourceContactPage,
  AtSourceCustomerJobsPage,
  AtSourceMasterAdsPage,
  AtSourceMasterSearchPage,
  AtSourceShopPage,
  AtSourceTipsPage,
  AtSourceWorkerSearchPage,
} from "@/pages/AtSourcePublicPages";
import { FachAdmin } from "@/pages/FachAdmin";
import { AdSenseAutoAds } from "@/components/ads/AdSenseAutoAds";
import { useAnimatedFavicon } from "@/hooks/useAnimatedFavicon";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    }
  }
});

function Router() {
  return (
    <Switch>
      {/* Admin — Layout nélkül (nincs site header/nav) */}
      <Route path="/admin" component={FachAdmin} />
      {/* Minden más route Layout-tal */}
      <Route>
        <Layout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/meister" component={Fachleute} />
             <Route path="/fachleute" component={Fachleute} />
            <Route path="/meister/:id" component={MasterProfile} />
            <Route path="/jobborse" component={Jobborse} />
            <Route path="/jobborse/:id" component={JobDetail} />
            <Route path="/kontakt" component={Kontakt} />
            <Route path="/tipps-tricks" component={TippsTricks} />
            <Route path="/berufe" component={BerufeUebersicht} />
            <Route path="/berufe/:slug" component={BerufeDetail} />
            <Route path="/inserat-aufgeben" component={InseratAufgeben} />
            <Route path="/werbematerialien" component={Werbematerialien} />
            <Route path="/arbeitssuchende" component={Arbeitssuchende} />
            <Route path="/agb" component={Agb} />
            <Route path="/datenschutz" component={Datenschutz} />
            <Route path="/cookie-richtlinien" component={CookieRichtlinien} />
            <Route path="/preise" component={Preise} />
            <Route path="/impressum" component={Impressum} />
            <Route path="/uber-uns" component={UberUns} />
            <Route path="/richtlinien" component={Richtlinien} />
            <Route path="/registrierung/handwerker" component={HandwerkerRegistrierung} />
            <Route path="/registrierung/arbeiter" component={ArbeiterRegistrierung} />
            <Route path="/registrierung/auftraggeber" component={AuftraggeberRegistrierung} />
            <Route path="/anmelden" component={Anmelden} />
            {/* Austrian public source mirror entry; other AT routes remain country-scoped. DE is unchanged. */}
            <Route path="/at" component={AustriaSourceHome} />
            <Route path="/de" component={Germany} />
            <Route path="/at/konto"><CountryAccountPage country="at" /></Route>
            <Route path="/de/konto"><CountryAccountPage country="de" /></Route>
            <Route path="/at/gewerke/:slug" component={AtSourceCategoryPage} />
            <Route path="/at/gewerke" component={AtSourceCategoryPage} />
            <Route path="/at/fachbetriebssuche" component={AtSourceMasterSearchPage} />
            <Route path="/at/auftraege" component={AtSourceCustomerJobsPage} />
            <Route path="/at/arbeitssuchende" component={AtSourceWorkerSearchPage} />
            <Route path="/at/tipps-tricks" component={AtSourceTipsPage} />
            <Route path="/at/ueber-uns" component={AtSourceAboutPage} />
            <Route path="/at/kontakt" component={AtSourceContactPage} />
            <Route path="/at/meisteranzeigen" component={AtSourceMasterAdsPage} />
            <Route path="/at/webshop" component={AtSourceShopPage} />
            <Route path="/at/impressum" component={Impressum} />
            <Route path="/at/datenschutz" component={Datenschutz} />
            <Route path="/at/agb" component={Agb} />
            <Route path="/at/cookie-richtlinien" component={CookieRichtlinien} />
            <Route path="/de/meisteranzeigen"><CountryPrelaunchPage page="meisteranzeigen" /></Route>
            <Route path="/de/webshop"><CountryPrelaunchPage page="webshop" /></Route>
            <Route path="/at/:section/:slug/:subslug" component={CountryPublicPages} />
            <Route path="/de/:section/:slug/:subslug" component={CountryPublicPages} />
            <Route path="/at/:section/:slug" component={CountryPublicPages} />
            <Route path="/de/:section/:slug" component={CountryPublicPages} />
            <Route path="/at/:section" component={CountryPublicPages} />
            <Route path="/de/:section" component={CountryPublicPages} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  useAnimatedFavicon();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AdSenseAutoAds />
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
