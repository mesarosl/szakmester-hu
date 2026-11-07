import { Redirect, Route, Switch } from "wouter";
import { PausedSiteLayout, PublicContentPaused, RegistrationPaused } from "@/pages/PublicContentPaused";
import { InformationalHome } from "@/pages/InformationalHome";
import { MesterségekLeirasa } from "@/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/pages/KategoriaLeiras";
import { SubcategoryDetail } from "@/components/categories/Subcategories";
import { PausedMasterSearch } from "@/pages/PausedMasterSearch";
import { PausedJobSearch } from "@/pages/PausedJobSearch";
import { PausedWorkerSearch } from "@/pages/PausedWorkerSearch";
import { Kontakt } from "@/pages/Kontakt";
import { Rolunk } from "@/pages/Rolunk";
import { TippekTrukkok } from "@/pages/TippekTrukkok";
import { Arjegyzek } from "@/pages/Arjegyzek";
import { MunkakersoRegisztracio } from "@/pages/MunkakersoRegisztracio";
import { RoleAccountRegistration } from "@/pages/RoleAccountRegistration";
import { Aszf } from "@/pages/Aszf";
import { Adatvedelem } from "@/pages/Adatvedelem";
import { CookieKezeles } from "@/pages/CookieKezeles";
import { Impresszum } from "@/pages/Impresszum";
import { Szabalyzat } from "@/pages/Szabalyzat";
import { MesterekHirdetesei, Webshop } from "@/pages/NewSections";
import { HirdetesFeladasa } from "@/pages/HirdetesFeladasa";
import { CATEGORY_BASE_PATH, categoryPath } from "@/lib/category-paths";
import { MASTER_BASE_PATH, masterPath } from "@/lib/master-paths";
import { JOB_BASE_PATH, jobPath } from "@/lib/job-paths";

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
        <Route path="/allasborze-allashirdetesek-allas-kereses" component={PausedWorkerSearch} />
        <Route path="/munkat-keresok"><Redirect to={"/allasborze-allashirdetesek-allas-kereses" + window.location.search} /></Route>
        <Route path="/szakmesterek"><Redirect to={MASTER_BASE_PATH + (window.location.hash.includes("?") ? window.location.hash.slice(window.location.hash.indexOf("?")) : window.location.search)} /></Route>
        <Route path="/szakmesterek/:id">{p => <Redirect to={masterPath(p.id)} />}</Route>
        <Route path={JOB_BASE_PATH} component={PausedJobSearch} />
        <Route path={`${JOB_BASE_PATH}/:id`} component={PublicContentPaused} />
        <Route path="/munkaborze"><Redirect to={JOB_BASE_PATH + (window.location.hash.includes("?") ? window.location.hash.slice(window.location.hash.indexOf("?")) : window.location.search)} /></Route>
        <Route path="/munkaborze/:id">{p => <Redirect to={jobPath(p.id)} />}</Route>
        <Route path="/szakember-hirdetesek" component={MesterekHirdetesei} />
        <Route path="/mesterek-hirdetesei" component={MesterekHirdetesei} />
         <Route path="/hirdetes-feladasa"><HirdetesFeladasa paused /></Route>
        <Route path="/webshop" component={Webshop} />
        <Route path="/reklamanyagok"><Redirect to="/kontakt" /></Route>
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