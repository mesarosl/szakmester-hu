import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { MirrorLiveEffects } from "./MirrorLiveEffects";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/mirror/primary/components/ui/toaster";
import { TooltipProvider } from "@/mirror/primary/components/ui/tooltip";
import { useAnimatedFavicon } from "@/mirror/primary/hooks/useAnimatedFavicon";
import NotFound from "@/mirror/primary/pages/not-found";
import { installStaticFetchInterceptor } from "@/mirror/primary/lib/static-fetch-interceptor";

installStaticFetchInterceptor();

import { Layout } from "@/mirror/primary/components/layout/Layout";
import { Home } from "@/mirror/primary/pages/Home";
import { Szakmesterek } from "@/mirror/primary/pages/Szakmesterek";
import { RetiredSzakmestereknek } from "@/mirror/primary/pages/RetiredSzakmestereknek";
import { Munkaborze } from "@/mirror/primary/pages/Munkaborze";
import { Kontakt } from "@/mirror/primary/pages/Kontakt";
import { MasterProfile } from "@/mirror/primary/pages/MasterProfile";
import { JobDetail } from "@/mirror/primary/pages/JobDetail";
import { MesterségekLeirasa } from "@/mirror/primary/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/mirror/primary/pages/KategoriaLeiras";
import { SubcategoryDetail } from "@/mirror/primary/components/categories/Subcategories";
import { TippekTrukkok } from "@/mirror/primary/pages/TippekTrukkok";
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
import { PausedPublicRouter } from "@/mirror/primary/PausedPublicRouter";
import { AdvertisingPaused } from "@/mirror/primary/pages/PublicContentPaused";
import { CATEGORY_BASE_PATH, categoryPath, sourceCategoryPath } from "@/mirror/primary/lib/category-paths";
import { MASTER_BASE_PATH, masterPath } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH, jobPath } from "@/mirror/primary/lib/job-paths";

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

const nativePathAliases: Record<string, string> = {
  "/bursa-de-lucrari": JOB_BASE_PATH,
  "/mesteri": MASTER_BASE_PATH,
  "/caut-loc-de-munca": "/munkat-keresok",
  "/persoane-in-cautarea-unui-loc-de-munca": "/munkat-keresok",
  "/despre-noi": "/rolunk",
  "/contact": "/kontakt",
  "/sfaturi": "/tippek-trukkok",
  "/pachete": "/arjegyzek",
  "/magazin": "/webshop",
  "/termeni-si-conditii": "/aszf",
  "/confidentialitate": "/adatvedelem",
  "/cookie-uri": "/cookie-kezeles",
  "/informatii-legale": "/impresszum",
  "/reguli-publicare": "/szabalyzat",
  "/anunturi-meseriasi": "/mesterek-hirdetesei",
  "/anunturi-de-la-mesteri": "/mesterek-hirdetesei",
  "/adauga-anunt": "/hirdetes-feladasa",
  "/publicitate": "/reklamanyagok",
  "/autentificare": "/belepés",
  "/inregistrare/meserias": "/regisztracio/mester",
  "/inregistrare/lucrator": "/regisztracio/munkas",
  "/inregistrare/client": "/regisztracio/megrendelo",
};

const preferredNativePaths: Record<string, string> = {
  "/munkat-keresok": "/persoane-in-cautarea-unui-loc-de-munca",
  "/tippek-trukkok": "/sfaturi",
  "/hirdetes-feladasa": "/adauga-anunt",
  "/mesterek-hirdetesei": "/anunturi-de-la-mesteri",
};

function splitPathAndSuffix(path: string): [string, string] {
  const index = path.search(/[?#]/);
  return index < 0 ? [path, ""] : [path.slice(0, index), path.slice(index)];
}

function nativeHrefPath(href: string): string | null {
  const [path, suffix] = splitPathAndSuffix(href);
  const normalized = path.replace(/\/+$/, "") || "/";

  if (normalized === "/" || normalized === CATEGORY_BASE_PATH) return `${normalized}${suffix}`;
  const alreadyNative = Object.keys(nativePathAliases)
    .sort((a, b) => b.length - a.length)
    .find((alias) => normalized === alias || normalized.startsWith(`${alias}/`));
  if (alreadyNative) return `${normalized}${suffix}`;

  const categoryPathMatch = normalized.startsWith(`${CATEGORY_BASE_PATH}/`)
    ? categoryPath(normalized.slice(CATEGORY_BASE_PATH.length + 1).split("/")[0],
      normalized.slice(CATEGORY_BASE_PATH.length + 1).split("/")[1])
    : null;
  if (categoryPathMatch) return `${categoryPathMatch}${suffix}`;

  for (const [route, nativePath] of Object.entries(preferredNativePaths)) {
    if (normalized === route || normalized.startsWith(`${route}/`)) {
      return `${nativePath}${normalized.slice(route.length)}${suffix}`;
    }
  }

  const aliases = Object.entries(nativePathAliases).sort((a, b) => b[1].length - a[1].length);
  for (const [nativePath, route] of aliases) {
    if (normalized === route || normalized.startsWith(`${route}/`)) {
      return `${nativePath}${normalized.slice(route.length)}${suffix}`;
    }
  }
  return null;
}

function resolveNativePath(path: string) {
  const normalized = path.replace(/\/+$/, "") || "/";
  if (nativePathAliases[normalized]) return nativePathAliases[normalized];
  if (normalized.startsWith(`${CATEGORY_BASE_PATH}/`)) return sourceCategoryPath(normalized);
  if (normalized.startsWith("/sfaturi/")) return `/tippek-trukkok/${normalized.slice("/sfaturi/".length)}`;
  if (normalized.startsWith("/inregistrare/")) {
    const role = normalized.slice("/inregistrare/".length);
    const roles: Record<string, string> = { meserias: "mester", lucrator: "munkas", client: "megrendelo" };
    return `/regisztracio/${roles[role] ?? role}`;
  }
  return null;
}

function useHashPathLocation() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const pathname = window.location.pathname.slice(base.length) || "/";
  const [hashLocation, hashNavigate] = useHashLocation();
  const cleanPath = isCleanPath(pathname);
  const navigate: typeof hashNavigate = (to, options) => {
    const publicPath = nativeHrefPath(to);
    if (publicPath) {
      window.location.assign(base + publicPath);
    } else if (isCleanPath(to)) {
      window.location.assign(base + to);
    } else if (cleanPath) {
      window.location.assign(base + "/#" + to);
    } else {
      hashNavigate(to, options);
    }
  };
  const nativePath = decodeURI(pathname);
  const resolvedNativePath = resolveNativePath(nativePath);
  const location = cleanPath
    ? resolvedNativePath ?? decodeURI(pathname)
    : !window.location.hash && resolvedNativePath
      ? resolvedNativePath
      : resolveNativePath(hashLocation.split("?")[0]) ?? (window.location.hash ? hashLocation.split("?")[0] : nativePath);
  return [location, navigate] as ReturnType<typeof useHashLocation>;
}
useHashPathLocation.hrefs = (href: string) =>
  import.meta.env.BASE_URL.replace(/\/$/, "") + (nativeHrefPath(href) ?? (isCleanPath(href) ? href : "/#" + href));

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
        <Route path="/mesterek-hirdetesei" component={MesterekHirdetesei} />
        <Route path="/webshop" component={Webshop} />
        <Route path="/reklamanyagok" component={AdvertisingPaused} />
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
          <MirrorLiveEffects />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default AppStatic;
