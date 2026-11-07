import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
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
import { RetiredSzakmestereknek } from "@/pages/RetiredSzakmestereknek";
import { Munkaborze } from "@/pages/Munkaborze";
import { Kontakt } from "@/pages/Kontakt";
import { MasterProfile } from "@/pages/MasterProfile";
import { JobDetail } from "@/pages/JobDetail";
import { MesterségekLeirasa } from "@/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/pages/KategoriaLeiras";
import { SubcategoryDetail } from "@/components/categories/Subcategories";
import { TippekTrukkok } from "@/pages/TippekTrukkok";
import { HirdetesFeladasa } from "@/pages/HirdetesFeladasa";
import { MesterekHirdetesei, Webshop } from "@/pages/NewSections";
import { MunkatKeresok } from "@/pages/MunkatKeresok";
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
import { PausedPublicRouter } from "@/PausedPublicRouter";
import { CATEGORY_BASE_PATH, categoryPath } from "@/lib/category-paths";
import { MASTER_BASE_PATH, masterPath } from "@/lib/master-paths";
import { JOB_BASE_PATH, jobPath } from "@/lib/job-paths";

// The Loopia public site stays empty until the new category-bound content is approved.
const PUBLIC_CONTENT_PAUSED = true;

// A kategória-, szakember- és munkabörzeoldalak tiszta URL-t használnak.
// A többi oldal és a korábban megosztott #/ linkek továbbra is működnek.
const isCleanPath = (path: string) => {
  const pathname = path.split(/[?#]/, 1)[0];
  return pathname === CATEGORY_BASE_PATH || pathname.startsWith(`${CATEGORY_BASE_PATH}/`)
    || pathname === MASTER_BASE_PATH || pathname.startsWith(`${MASTER_BASE_PATH}/`)
    || pathname === JOB_BASE_PATH || pathname.startsWith(`${JOB_BASE_PATH}/`);
};

function useHashPathLocation() {
  const [hashLocation, hashNavigate] = useHashLocation();
  const cleanPath = isCleanPath(window.location.pathname);
  const navigate: typeof hashNavigate = (to, options) => {
    if (isCleanPath(to)) {
      window.location.assign(to);
    } else if (cleanPath) {
      window.location.assign("/#" + to);
    } else {
      hashNavigate(to, options);
    }
  };
  const location = cleanPath
    ? decodeURI(window.location.pathname)
    : hashLocation.split("?")[0];
  return [location, navigate] as ReturnType<typeof useHashLocation>;
}
useHashPathLocation.hrefs = (href: string) =>
  isCleanPath(href) ? href : "/#" + href;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path={MASTER_BASE_PATH} component={Szakmesterek} />
        <Route path="/szakmestereknak" component={RetiredSzakmestereknek} />
        <Route path={`${MASTER_BASE_PATH}/:id`} component={MasterProfile} />
        <Route path="/szakmesterek"><Redirect to={MASTER_BASE_PATH + (window.location.hash.includes("?") ? window.location.hash.slice(window.location.hash.indexOf("?")) : window.location.search)} /></Route>
        <Route path="/szakmesterek/:id">{p => <Redirect to={masterPath(p.id)} />}</Route>
        <Route path={JOB_BASE_PATH} component={Munkaborze} />
        <Route path={`${JOB_BASE_PATH}/:id`} component={JobDetail} />
        <Route path="/munkaborze"><Redirect to={JOB_BASE_PATH + (window.location.hash.includes("?") ? window.location.hash.slice(window.location.hash.indexOf("?")) : window.location.search)} /></Route>
        <Route path="/munkaborze/:id">{p => <Redirect to={jobPath(p.id)} />}</Route>
        <Route path="/kontakt" component={() => <Kontakt />} />
        <Route path="/tippek-trukkok/:id" component={TippekTrukkok} />
        <Route path="/tippek-trukkok" component={TippekTrukkok} />
        <Route path="/hirdetes-feladasa"><HirdetesFeladasa /></Route>
        <Route path="/szakember-hirdetesek" component={MesterekHirdetesei} />
        <Route path="/mesterek-hirdetesei" component={MesterekHirdetesei} />
        <Route path="/webshop" component={Webshop} />
        <Route path="/reklamanyagok"><Redirect to="/kontakt" /></Route>
        <Route path="/allasborze-allashirdetesek-allas-kereses" component={MunkatKeresok} />
        <Route path="/munkat-keresok" component={MunkatKeresok} />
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
        <Route path={CATEGORY_BASE_PATH} component={MesterségekLeirasa} />
        <Route path={`${CATEGORY_BASE_PATH}/:slug/:subslug`} component={SubcategoryDetail} />
        <Route path={`${CATEGORY_BASE_PATH}/:slug`} component={KategoriaLeiras} />
        <Route path="/mesterségek"><Redirect to={CATEGORY_BASE_PATH} /></Route>
        <Route path="/mesterségek/:slug/:subslug">{p => <Redirect to={categoryPath(p.slug, p.subslug)} />}</Route>
        <Route path="/mesterségek/:slug">{p => <Redirect to={categoryPath(p.slug)} />}</Route>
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
        <WouterRouter hook={useHashPathLocation}>
          {PUBLIC_CONTENT_PAUSED ? <PausedPublicRouter /> : <Router />}
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default AppStatic;
