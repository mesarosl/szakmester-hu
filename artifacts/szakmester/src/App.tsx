import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "@/components/layout/Layout";
import { Home } from "@/pages/Home";
import { Szakmesterek } from "@/pages/Szakmesterek";
import { RetiredSzakmestereknek } from "@/pages/RetiredSzakmestereknek";
import { Munkaborze } from "@/pages/Munkaborze";
import { Kontakt } from "@/pages/Kontakt";
import { MasterProfile } from "@/pages/MasterProfile";
import { JobDetail } from "@/pages/JobDetail";
import { TippekTrukkok } from "@/pages/TippekTrukkok";
import { MesterségekLeirasa } from "@/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/pages/KategoriaLeiras";
import { SubcategoryDetail } from "@/components/categories/Subcategories";
import { HirdetesFeladasa } from "@/pages/HirdetesFeladasa";
import { MesterekHirdetesei, Webshop } from "@/pages/NewSections";
import { PausedWorkerSearch } from "@/pages/PausedWorkerSearch";
import { Aszf } from "@/pages/Aszf";
import { Adatvedelem } from "@/pages/Adatvedelem";
import { CookieKezeles } from "@/pages/CookieKezeles";
import { Arjegyzek } from "@/pages/Arjegyzek";
import { Impresszum } from "@/pages/Impresszum";
import { Rolunk } from "@/pages/Rolunk";
import { Szabalyzat } from "@/pages/Szabalyzat";
import { MasterOnboardingForm } from "@/components/MasterOnboardingForm";
import { MunkakersoRegisztracio } from "@/pages/MunkakersoRegisztracio";
import { MegrendeloRegisztracio } from "@/pages/MegrendeloRegisztracio";
import { Belepés } from "@/pages/Belepés";
import { AdSenseAutoAds } from "@/components/ads/AdSenseAutoAds";
import { useAnimatedFavicon } from "@/hooks/useAnimatedFavicon";
import { PausedPublicRouter } from "@/PausedPublicRouter";
import { CATEGORY_BASE_PATH, categoryPath } from "@/lib/category-paths";
import { MASTER_BASE_PATH, masterPath } from "@/lib/master-paths";
import { JOB_BASE_PATH, jobPath } from "@/lib/job-paths";

const PUBLIC_CONTENT_PAUSED = true;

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
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path={MASTER_BASE_PATH} component={Szakmesterek} />
        <Route path="/szakmestereknak" component={RetiredSzakmestereknek} />
        <Route path={`${MASTER_BASE_PATH}/:id`} component={MasterProfile} />
        <Route path="/szakmesterek"><Redirect to={MASTER_BASE_PATH + window.location.search} /></Route>
        <Route path="/szakmesterek/:id">{p => <Redirect to={masterPath(p.id)} />}</Route>
        <Route path={JOB_BASE_PATH} component={Munkaborze} />
        <Route path={`${JOB_BASE_PATH}/:id`} component={JobDetail} />
        <Route path="/munkaborze"><Redirect to={JOB_BASE_PATH + window.location.search} /></Route>
        <Route path="/munkaborze/:id">{p => <Redirect to={jobPath(p.id)} />}</Route>
        <Route path="/kontakt" component={() => <Kontakt />} />
        <Route path="/tippek-trukkok/:id" component={TippekTrukkok} />
        <Route path="/tippek-trukkok" component={TippekTrukkok} />
        <Route path={CATEGORY_BASE_PATH} component={MesterségekLeirasa} />
        <Route path={`${CATEGORY_BASE_PATH}/:slug/:subslug`} component={SubcategoryDetail} />
        <Route path={`${CATEGORY_BASE_PATH}/:slug`} component={KategoriaLeiras} />
        <Route path="/mesterségek"><Redirect to={CATEGORY_BASE_PATH} /></Route>
        <Route path="/mesterségek/:slug/:subslug">{p => <Redirect to={categoryPath(p.slug, p.subslug)} />}</Route>
        <Route path="/mesterségek/:slug">{p => <Redirect to={categoryPath(p.slug)} />}</Route>
        <Route path="/hirdetes-feladasa"><HirdetesFeladasa /></Route>
        <Route path="/szakember-hirdetesek" component={MesterekHirdetesei} />
        <Route path="/mesterek-hirdetesei" component={MesterekHirdetesei} />
        <Route path="/webshop" component={Webshop} />
        <Route path="/reklamanyagok"><Redirect to="/kontakt" /></Route>
        <Route path="/allasborze-allashirdetesek-allas-kereses" component={PausedWorkerSearch} />
        <Route path="/munkat-keresok"><Redirect to={"/allasborze-allashirdetesek-allas-kereses" + window.location.search} /></Route>
        <Route path="/aszf" component={Aszf} />
        <Route path="/adatvedelem" component={Adatvedelem} />
        <Route path="/cookie-kezeles" component={CookieKezeles} />
        <Route path="/arjegyzek" component={Arjegyzek} />
        <Route path="/impresszum" component={Impresszum} />
        <Route path="/rolunk" component={() => <Rolunk />} />
        <Route path="/szabalyzat" component={Szabalyzat} />
        <Route path="/regisztracio/mester" component={MasterOnboardingForm} />
        <Route path="/regisztracio/munkas" component={MunkakersoRegisztracio} />
        <Route path="/regisztracio/megrendelo" component={MegrendeloRegisztracio} />
        <Route path="/belepés" component={Belepés} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  useAnimatedFavicon();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {!PUBLIC_CONTENT_PAUSED && <AdSenseAutoAds />}
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          {PUBLIC_CONTENT_PAUSED ? <PausedPublicRouter /> : <Router />}
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
