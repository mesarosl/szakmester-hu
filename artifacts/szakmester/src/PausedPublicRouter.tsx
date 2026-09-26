import { Redirect, Route, Switch } from "wouter";
import { PausedSiteLayout, PublicContentPaused, RegistrationPaused } from "@/pages/PublicContentPaused";
import { InformationalHome } from "@/pages/InformationalHome";
import { MesterségekLeirasa } from "@/pages/MesterségekLeirasa";
import { KategoriaLeiras } from "@/pages/KategoriaLeiras";
import { SubcategoryDetail } from "@/components/categories/Subcategories";
import { PausedMasterSearch } from "@/pages/PausedMasterSearch";
import { Kontakt } from "@/pages/Kontakt";
import { Rolunk } from "@/pages/Rolunk";
import { TippekTrukkok } from "@/pages/TippekTrukkok";
import { Arjegyzek } from "@/pages/Arjegyzek";
import { Aszf } from "@/pages/Aszf";
import { Adatvedelem } from "@/pages/Adatvedelem";
import { CookieKezeles } from "@/pages/CookieKezeles";
import { Impresszum } from "@/pages/Impresszum";
import { Szabalyzat } from "@/pages/Szabalyzat";
import { MesterekHirdetesei, Webshop } from "@/pages/NewSections";

function PausedContact() { return <Kontakt paused />; }
function PausedAbout() { return <Rolunk paused />; }

export function PausedPublicRouter() {
  return (
    <PausedSiteLayout>
      <Switch>
        <Route path="/" component={InformationalHome} />
        <Route path="/mesterségek" component={MesterségekLeirasa} />
        <Route path="/mesterségek/:slug/:subslug" component={SubcategoryDetail} />
        <Route path="/mesterségek/:slug" component={KategoriaLeiras} />
        <Route path="/szakmesterek" component={PausedMasterSearch} />
        <Route path="/mesterek-hirdetesei" component={MesterekHirdetesei} />
        <Route path="/webshop" component={Webshop} />
        <Route path="/reklamanyagok"><Redirect to="/kontakt" /></Route>
        <Route path="/regisztracio" component={RegistrationPaused} />
        <Route path="/regisztracio/:role" component={RegistrationPaused} />
        <Route path="/belepés" component={RegistrationPaused} />
        <Route path="/kontakt" component={PausedContact} />
        <Route path="/rolunk" component={PausedAbout} />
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