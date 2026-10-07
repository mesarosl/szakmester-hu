import { Redirect, Route, Switch } from "wouter";
import { AdvertisingPaused, PausedSiteLayout, PublicContentPaused, RegistrationPaused } from "@/mirror/primary/pages/PublicContentPaused";
import { InformationalHome } from "@/mirror/primary/pages/InformationalHome";
import { MesterségekLeirasa } from "@/mirror/primary/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/mirror/primary/pages/KategoriaLeiras";
import { SubcategoryDetail } from "@/mirror/primary/components/categories/Subcategories";
import { PausedMasterSearch } from "@/mirror/primary/pages/PausedMasterSearch";
import { PausedJobSearch } from "@/mirror/primary/pages/PausedJobSearch";
import { PausedWorkerSearch } from "@/mirror/primary/pages/PausedWorkerSearch";
import { Kontakt } from "@/mirror/primary/pages/Kontakt";
import { Rolunk } from "@/mirror/primary/pages/Rolunk";
import { TippekTrukkok } from "@/mirror/primary/pages/TippekTrukkok";
import { Arjegyzek } from "@/mirror/primary/pages/Arjegyzek";
import { MunkakersoRegisztracio } from "@/mirror/primary/pages/MunkakersoRegisztracio";
import { RoleAccountRegistration } from "@/mirror/primary/pages/RoleAccountRegistration";
import { Aszf } from "@/mirror/primary/pages/Aszf";
import { Adatvedelem } from "@/mirror/primary/pages/Adatvedelem";
import { CookieKezeles } from "@/mirror/primary/pages/CookieKezeles";
import { Impresszum } from "@/mirror/primary/pages/Impresszum";
import { Szabalyzat } from "@/mirror/primary/pages/Szabalyzat";
import { MesterekHirdetesei, Webshop } from "@/mirror/primary/pages/NewSections";
import { HirdetesFeladasa } from "@/mirror/primary/pages/HirdetesFeladasa";
import { CATEGORY_BASE_PATH, categoryPath } from "@/mirror/primary/lib/category-paths";
import { MASTER_BASE_PATH, masterPath } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH, jobPath } from "@/mirror/primary/lib/job-paths";

function PausedContact() { return <Kontakt paused />; }
function PausedAbout() { return <Rolunk paused />; }

export function PausedPublicRouter() {
  return (
    <PausedSiteLayout>
      <Switch>
        <Route path="/" component={InformationalHome} />
        <Route path={CATEGORY_BASE_PATH} component={MesterségekLeirasa} />
        <Route path={`${CATEGORY_BASE_PATH}/:slug/:subslug`} component={SubcategoryDetail} />
        <Route path={`${CATEGORY_BASE_PATH}/:slug`} component={KategoriaLeiras} />
        <Route path="/mesterségek"><Redirect to={CATEGORY_BASE_PATH} /></Route>
        <Route path="/mesterségek/:slug/:subslug">{p => <Redirect to={categoryPath(p.slug, p.subslug)} />}</Route>
        <Route path="/mesterségek/:slug">{p => <Redirect to={categoryPath(p.slug)} />}</Route>
        <Route path={MASTER_BASE_PATH} component={PausedMasterSearch} />
        <Route path="/munkat-keresok" component={PausedWorkerSearch} />
        <Route path="/szakmesterek"><Redirect to={MASTER_BASE_PATH + (window.location.hash.includes("?") ? window.location.hash.slice(window.location.hash.indexOf("?")) : window.location.search)} /></Route>
        <Route path="/szakmesterek/:id">{p => <Redirect to={masterPath(p.id)} />}</Route>
        <Route path={JOB_BASE_PATH} component={PausedJobSearch} />
        <Route path={`${JOB_BASE_PATH}/:id`} component={PublicContentPaused} />
        <Route path="/munkaborze"><Redirect to={JOB_BASE_PATH + (window.location.hash.includes("?") ? window.location.hash.slice(window.location.hash.indexOf("?")) : window.location.search)} /></Route>
        <Route path="/munkaborze/:id">{p => <Redirect to={jobPath(p.id)} />}</Route>
        <Route path="/mesterek-hirdetesei" component={MesterekHirdetesei} />
         <Route path="/hirdetes-feladasa"><HirdetesFeladasa paused /></Route>
        <Route path="/webshop" component={Webshop} />
        <Route path="/reklamanyagok" component={AdvertisingPaused} />
        <Route path="/publicitate" component={AdvertisingPaused} />
        <Route path="/regisztracio/mester"><RoleAccountRegistration role="master" /></Route>
        <Route path="/regisztracio/munkas" component={MunkakersoRegisztracio} />
        <Route path="/regisztracio/megrendelo"><RoleAccountRegistration role="megrendelo" /></Route>
        <Route path="/regisztracio" component={RegistrationPaused} />
        <Route path="/regisztracio/:role" component={RegistrationPaused} />
        <Route path="/belepés" component={RegistrationPaused} />
        <Route path="/kontakt" component={PausedContact} />
        <Route path="/rolunk" component={PausedAbout} />
        <Route path="/tippek-trukkok/:id" component={TippekTrukkok} />
        <Route path="/tippek-trukkok" component={TippekTrukkok} />
        <Route path="/arjegyzek" component={Arjegyzek} />
        <Route path="/aszf" component={Aszf} />
        <Route path="/adatvedelem" component={Adatvedelem} />
        <Route path="/cookie-kezeles" component={CookieKezeles} />
        <Route path="/impresszum" component={Impresszum} />
        <Route path="/szabalyzat" component={Szabalyzat} />
        <Route component={PublicContentPaused} />
      </Switch>
    </PausedSiteLayout>
  );
}