import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/mirror/primary/components/ui/toaster";
import { TooltipProvider } from "@/mirror/primary/components/ui/tooltip";
import NotFound from "@/mirror/primary/pages/not-found";

import { Layout } from "@/mirror/primary/components/layout/Layout";
import { Home } from "@/mirror/primary/pages/Home";
import { Szakmesterek } from "@/mirror/primary/pages/Szakmesterek";
import { RetiredSzakmestereknek } from "@/mirror/primary/pages/RetiredSzakmestereknek";
import { Munkaborze } from "@/mirror/primary/pages/Munkaborze";
import { Kontakt } from "@/mirror/primary/pages/Kontakt";
import { MasterProfile } from "@/mirror/primary/pages/MasterProfile";
import { JobDetail } from "@/mirror/primary/pages/JobDetail";
import { TippekTrukkok } from "@/mirror/primary/pages/TippekTrukkok";
import { MesterségekLeirasa } from "@/mirror/primary/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/mirror/primary/pages/KategoriaLeiras";
import { SubcategoryDetail } from "@/mirror/primary/components/categories/Subcategories";
import { HirdetesFeladasa } from "@/mirror/primary/pages/HirdetesFeladasa";
import { MesterekHirdetesei, Webshop } from "@/mirror/primary/pages/NewSections";
import { MunkatKeresok } from "@/mirror/primary/pages/MunkatKeresok";
import { Aszf } from "@/mirror/primary/pages/Aszf";
import { Adatvedelem } from "@/mirror/primary/pages/Adatvedelem";
import { CookieKezeles } from "@/mirror/primary/pages/CookieKezeles";
import { Arjegyzek } from "@/mirror/primary/pages/Arjegyzek";
import { Impresszum } from "@/mirror/primary/pages/Impresszum";
import { Rolunk } from "@/mirror/primary/pages/Rolunk";
import { Szabalyzat } from "@/mirror/primary/pages/Szabalyzat";
import { MesterRegisztracio } from "@/mirror/primary/pages/MesterRegisztracio";
import { MunkakersoRegisztracio } from "@/mirror/primary/pages/MunkakersoRegisztracio";
import { MegrendeloRegisztracio } from "@/mirror/primary/pages/MegrendeloRegisztracio";
import { Belepés } from "@/mirror/primary/pages/Belepés";
import { AdSenseAutoAds } from "@/mirror/primary/components/ads/AdSenseAutoAds";
import { useAnimatedFavicon } from "@/mirror/primary/hooks/useAnimatedFavicon";
import { PausedPublicRouter } from "@/mirror/primary/PausedPublicRouter";
import { CATEGORY_BASE_PATH, categoryPath } from "@/mirror/primary/lib/category-paths";
import { MASTER_BASE_PATH, masterPath } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH, jobPath } from "@/mirror/primary/lib/job-paths";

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
        <Route path="/mesterek-hirdetesei" component={MesterekHirdetesei} />
        <Route path="/webshop" component={Webshop} />
        <Route path="/reklamanyagok"><Redirect to="/kontakt" /></Route>
        <Route path="/munkat-keresok" component={MunkatKeresok} />
        <Route path="/aszf" component={Aszf} />
        <Route path="/adatvedelem" component={Adatvedelem} />
        <Route path="/cookie-kezeles" component={CookieKezeles} />
        <Route path="/arjegyzek" component={Arjegyzek} />
        <Route path="/impresszum" component={Impresszum} />
        <Route path="/rolunk" component={() => <Rolunk />} />
        <Route path="/szabalyzat" component={Szabalyzat} />
        <Route path="/regisztracio/mester" component={MesterRegisztracio} />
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
