import { useState } from "react";
import { ArrowRight, BookOpen, Check, Clock3, FileText, Hammer, MapPin, ShieldCheck, UsersRound, Wrench } from "lucide-react";
import { ClientContactFields, MasterCompanyFields, MasterProfileFields, WorkerFields } from "./RegistrationFields";
import "./DutchParityContent.css";

const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const url = (path: string) => `${base}${path}/`;

type Role = "vakman" | "werkzoekende" | "opdrachtgever";

export function DutchRoleRegistration({ route }: { route: string }) {
  const role: Role = route.endsWith("vakman") ? "vakman" : route.endsWith("werkzoekende") ? "werkzoekende" : "opdrachtgever";
  const worker = role === "werkzoekende";
  const roleName = role === "vakman" ? "Vakmens" : worker ? "Werkzoekende" : "Opdrachtgever";
  const [step, setStep] = useState(0);
  const steps = role === "vakman"
    ? ["Bedrijfsgegevens", "Profiel en vakgebied", "Pakket kiezen", "Controleren"]
    : worker
      ? ["Werkvorm en status", "Vakgebieden en werkregio", "Profiel en contact", "Account en toestemming"]
      : ["Account"];
  const stepDescriptions = role === "vakman"
    ? ["Bedrijfs-, account- en contactgegevens", "Vakgebieden, profielomschrijving en contactkanalen", "Overzicht van vier pakketnamen; voorwaarden en prijzen zijn niet gepubliceerd", "Controleweergave; versturen blijft gepauzeerd"]
    : worker
      ? ["Welke werkvormen en profielstatus bij je passen", "Vakgebieden en regio’s waar je wilt werken", "Profielnaam, ervaring, introductie en contact", "Accountgegevens en toestemming; versturen blijft gepauzeerd"]
      : ["Account- en contactgegevens; versturen blijft gepauzeerd"];
  return <section className="nl-parity nl-registration" aria-labelledby="nl-registration-title">
    <header className="nl-section-head"><div><span>ACCOUNT / {roleName.toUpperCase()}</span><h2 id="nl-registration-title">Registratie in stappen</h2><p>Bekijk de rolgerichte stappen. Registratie en definitief versturen zijn gepauzeerd.</p></div><b><i /> Gepauzeerd</b></header>
    <div className="nl-registration-grid">
      <aside><span className="nl-symbol"><UsersRound size={22} /></span><small>GEKOZEN ROL</small><h3>{worker ? "Ik ben werkzoekende" : role === "vakman" ? "Ik ben vakmens" : "Ik geef een opdracht"}</h3><p>{worker ? "Een profiel voor werkzoekenden brengt vakgebied, ervaring, regio en gewenste werkvorm samen." : role === "vakman" ? "Een vakprofiel brengt vakgebied, contactgegevens en vakervaring samen." : "Een opdrachtgever kan een account gebruiken om een klus voor te bereiden."}</p><b><Clock3 size={15} /> Inschrijving niet beschikbaar</b><a href={url("registratie")}>Andere rol bekijken <ArrowRight size={15} /></a></aside>
      <form onSubmit={(event) => event.preventDefault()} aria-describedby="nl-registration-state">
        <nav className="nl-registration-steps" aria-label="Registratiestappen">
          {steps.map((label, index) => <button type="button" key={label} aria-current={step === index ? "step" : undefined} onClick={() => setStep(index)}><b>0{index + 1}</b><span>{label}</span></button>)}
        </nav>
        <div className="nl-registration-step-copy"><span>STAP 0{step + 1} / 0{steps.length}</span><h3>{steps[step]}</h3><p>{stepDescriptions[step]}</p></div>
        <fieldset disabled>
          {((!worker && step === 0) || (worker && step === 3)) && <>
            <legend>{role === "vakman" ? "Bedrijfs- en accountgegevens" : "Accountgegevens"}</legend>
            <div className="nl-form-two"><label>Voornaam<input autoComplete="given-name" /></label><label>Achternaam<input autoComplete="family-name" /></label></div>
            <label>E-mailadres<input type="email" autoComplete="email" /></label>
            {role === "opdrachtgever" && <label>Organisatie (optioneel)<input autoComplete="organization" /></label>}
            <div className="nl-form-two"><label>Wachtwoord<input type="password" autoComplete="new-password" /></label><label>Wachtwoord herhalen<input type="password" autoComplete="new-password" /></label></div>
          </>}
          {role === "vakman" && step === 0 && <MasterCompanyFields />}
          {role === "vakman" && step === 1 && <MasterProfileFields />}
          {role === "opdrachtgever" && <ClientContactFields />}
          {worker && <WorkerFields stage={step} />}
          {role === "vakman" && step === 2 && <div className="nl-paused-stage"><strong>Pakketkeuze</strong><p>Minimalistisch · Professioneel · Maximalistisch · Gelukspakket</p><small>Geen prijzen of voorwaarden gepubliceerd. Er kan niets worden besteld.</small></div>}
          {step === steps.length - 1 && <div className="nl-paused-stage"><strong>Controle en versturen</strong><p>Deze stap laat de beoogde afronding zien. Er worden geen gegevens verzonden of opgeslagen.</p><button type="submit" disabled>Registratie versturen — gepauzeerd <ArrowRight size={16} /></button></div>}
        </fieldset>
        <div className="nl-registration-controls"><button type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}>Vorige stap</button><button type="button" disabled={step === steps.length - 1} onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))}>Volgende stap <ArrowRight size={15} /></button></div>
        <p id="nl-registration-state" className="nl-state"><ShieldCheck size={16} /> Definitief versturen is gepauzeerd; er worden geen gegevens verzonden of opgeslagen.</p>
        <div role="group" aria-label="Registratiemethoden">
          <button type="button" className="nl-oauth-paused" disabled>E-mail — gepauzeerd</button>
          <button type="button" className="nl-oauth-paused" disabled>Verdergaan met Google — gepauzeerd</button>
          {role !== "vakman" && <button type="button" className="nl-oauth-paused" disabled>Verdergaan met Facebook — gepauzeerd</button>}
        </div>
        <p id="registration-fields-paused" className="nl-no-profile">De velden zijn alleen ter inzage en uitgeschakeld. Er worden geen persoonsgegevens ingevuld of opgeslagen.</p>
        <p className="nl-no-profile">Er is geen openbaar voorbeeldprofiel.</p>
      </form>
    </div>
  </section>;
}

const packages = [
  { tier: "01", name: "Minimalistisch", intent: "Eenvoudige mogelijkheid om jezelf als vakmens voor te stellen.", features: ["Professionele introductie", "Contactgegevens kunnen vermelden"] },
  { tier: "02", name: "Professioneel", intent: "Een uitgebreider profiel om je vak en referenties te tonen.", features: ["Uitgebreidere professionele introductie", "Mogelijkheid om referentiefoto’s te tonen"] },
  { tier: "03", name: "Maximalistisch", intent: "Uitgebreidere mogelijkheden voor de presentatie van vakmanschap.", features: ["Uitgebreide professionele introductie", "Mogelijkheid om aanvullende referentiematerialen te tonen", "Advertentieplaatsing en pakketkoppeling zijn voor Nederland niet bevestigd"] },
  { tier: "04", name: "Gelukspakket", intent: "Afzonderlijke pakketnaam uit de bestaande publieke pakketpresentatie.", features: ["Nederlandse beschikbaarheid en toelating zijn niet bevestigd", "Inhoud en eventuele looptijd zijn voor Nederland niet vastgesteld"] },
];

export function DutchRates() {
  return <section className="nl-parity nl-rates">
    <header className="nl-section-head"><div><span>TARIEVEN / PAKKETINFORMATIE</span><h2>Vier pakketnamen. Geen gepubliceerde Nederlandse tarieven.</h2><p>De vier bestaande pakketnamen blijven zichtbaar. Nederlandse voorwaarden, prijzen, inhoud en beschikbaarheid zijn niet bevestigd.</p></div></header>
    <div className="nl-package-grid">{packages.map((plan) => <article key={plan.tier}><span>{plan.tier} / INFORMATIEVE BESCHRIJVING</span><h3>{plan.name}</h3><p>{plan.intent}</p><strong>Prijs niet gepubliceerd</strong><ul>{plan.features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul><small>Niet te bestellen · Nederlandse voorwaarden niet vastgesteld</small></article>)}</div>
    <p className="nl-state"><ShieldCheck size={16} /> Er zijn geen actieve pakketten, vastgestelde prijzen of aanmeldmogelijkheden voor Nederland.</p>
  </section>;
}

export function DutchAboutSections() {
  return <section className="nl-parity nl-about-extra">
    <div className="nl-about-mission"><span>MISSIE / 01</span><h2>Vakmanschap begrijpelijk maken.</h2><p>WerkBijOns wil Nederlandse huishoudens en vakmensen helpen om dezelfde taal te spreken: wat houdt een beroep in, welke werkzaamheden vallen eronder en welke route past bij iemands vraag? De vakgids is informatief; zij is geen aanbeveling of kwaliteitscontrole van individuele aanbieders.</p></div>
    <div className="nl-about-how"><header><span>HOE HET PLATFORM BEDOELD IS TE WERKEN / 02</span><h2>Een route in drie stappen.</h2></header><div>{[{ title: "Oriënteren", text: "Lees over beroepen en vakrichtingen in de Nederlandse vakgids." }, { title: "Kiezen", text: "Huishoudens, vakmensen en werkzoekenden vinden uitleg die bij hun rol past." }, { title: "Contact leggen", text: "Op termijn zouden openbare profielen en opdrachten contact kunnen ondersteunen; die functies zijn nu gepauzeerd." }].map((step, index) => <article key={step.title}><b>0{index + 1}</b><h3>{step.title}</h3><p>{step.text}</p></article>)}</div></div>
    <div className="nl-about-trades"><span className="nl-symbol"><Hammer size={22} /></span><div><span>VOOR VAKMENSEN / 03</span><h2>Ook voor wie het werk uitvoert.</h2><p>De beoogde marktplaats is bedoeld om vakmensen hun vakgebied en diensten te laten presenteren en om werkopdrachten vindbaar te maken. Profielpublicatie, registratie, opdrachten en advertenties zijn momenteel niet beschikbaar. Er zijn geen actieve aanvragen of plaatsingsvoorwaarden.</p><a href={url("categorieen")}>Bekijk de vakgids <ArrowRight size={16} /></a></div></div>
  </section>;
}

export function AdContactPage() {
  return <DutchInfoPage eyebrow="ADVERTENTIES / CONTACT" title="Contact over een advertentie." intro="Er is nog geen openbaar advertentiecontactkanaal of inzendformulier beschikbaar." sections={[["Plaatsingsvragen", "Advertenties en inzendingen worden momenteel niet aangenomen. We publiceren geen niet-geverifieerd e-mailadres of telefoonnummer."], ["Beoordeling en publicatie", "Een toekomstige publicatie zou afhankelijk zijn van nog niet gepubliceerde regels en beoordeling. Er kan nu geen goedkeuring of plaatsing worden aangevraagd."], ["Geen persoonsgegevens insturen", "Gebruik geen formulier of ander kanaal om contact- of bedrijfsgegevens te sturen. Zodra een geverifieerd kanaal beschikbaar is, wordt dat hier duidelijk vermeld."]]} />;
}

export function CommunityRulesPage() {
  return <DutchInfoPage eyebrow="PRIKBORD / GEMEENSCHAPSREGELS" title="Duidelijke regels voor een toekomstig prikbord." intro="Deze redactionele richtlijnen verduidelijken de beoogde omgangsvormen; ze zijn geen officieel vastgestelde gebruiksvoorwaarden en het prikbord is gepauzeerd." sections={[["Wees feitelijk", "Een toekomstige advertentie hoort de dienst, vraag of activiteit helder te beschrijven. Misleidende claims, verzonnen beoordelingen en onjuiste beschikbaarheid passen niet bij een bruikbaar prikbord."], ["Respecteer anderen", "Geen discriminerende, bedreigende of intimiderende inhoud. Deel geen persoonsgegevens van anderen zonder geldige toestemming."], ["Blijf bij de rubriek", "Werk, teamvorming, verblijf, evenementen en gereedschap hebben elk een eigen rubriek. Een plaatsing hoort relevant te zijn voor de gekozen categorie."], ["Veiligheid en aanbiedingen", "Controleer afspraken en aanbieders zelfstandig. WerkBijOns garandeert geen aanbod, betaling, kwaliteit of uitkomst. Er zijn momenteel geen advertenties of inzendmogelijkheden."], ["Status van deze richtlijnen", "Dit is informatieve inhoud in voorbereiding, geen juridisch document. Definitieve regels en moderatieproces vereisen operatorgoedkeuring en publicatie."]]} />;
}

function DutchInfoPage({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro: string; sections: [string, string][] }) {
  return <section className="nl-parity nl-info-page"><header><span>{eyebrow}</span><h2>{title}</h2><p>{intro}</p></header><div>{sections.map(([heading, text], index) => <article key={heading}><b>0{index + 1}</b><div><h3>{heading}</h3><p>{text}</p></div></article>)}</div></section>;
}

export function TyreArticleArchive() {
  return <section className="nl-parity nl-article-archive"><header><span>KENNIS / AUTO EN ONDERHOUD</span><h2>Praktische uitleg over werk en vakgebieden.</h2><p>Zelfstandige Nederlandstalige informatie; geen offerte, prijsindicatie of vervanging van voertuigdocumentatie.</p></header><a href={url("tips/wielen-wisselen")}><span><Wrench size={22} /></span><div><small>ONDERHOUD / 6 MINUTEN LEZEN</small><h3>Zelf wielen wisselen: voorbereiding, werkwijze en controle</h3><p>Een nuchtere checklist voor het veilig verwisselen van complete wielen, met aandacht voor krikpunten, wielbouten en nacontrole.</p><b>Artikel lezen <ArrowRight size={16} /></b></div></a></section>;
}

export function TyreChangeArticle() {
  return <article className="nl-parity nl-tyre-article">
    <header><a href={url("tips")}>Tips en informatie</a><span>WERKBIJONS / AUTO EN ONDERHOUD</span><h1>Zelf wielen wisselen: voorbereiding, werkwijze en controle</h1><p>Een praktische algemene uitleg voor het wisselen van complete wielsets. De handleiding van je auto en de voorschriften van de fabrikant gaan altijd voor.</p><small><BookOpen size={15} /> Onderhoud · circa 6 minuten</small></header>
    <div className="nl-article-prose">
      <p>Bij een seizoenswissel worden vaak complete wielen vervangen; banden van de velg halen is een andere klus en vraagt om passende apparatuur. Controleer eerst of de set geschikt is voor jouw auto, welke draairichting geldt en of de banden geen zichtbare beschadiging, bulten of ongebruikelijke slijtage hebben. Twijfel je, laat de set dan beoordelen door een vakmens.</p>
      <h3>Leg alles vooraf klaar</h3><p>Werk op een vlakke, stevige ondergrond en zet de auto veilig stil volgens de gebruikershandleiding. Gebruik de voorgeschreven krikpunten en een geschikte krik. Houd de juiste wielbout- of moersleutel, eventueel een momentsleutel, wielblokken en de voertuighandleiding bij de hand. Gebruik nooit een krik op een zachte, schuine of instabiele ondergrond.</p>
      <h3>Verwissel één wiel volgens de voertuigvoorschriften</h3><ol><li>Controleer de locatie van het krikpunt en blokkeer de wielen die op de grond blijven.</li><li>Maak wielbouten licht los terwijl het wiel nog op de grond staat; draai ze niet volledig uit.</li><li>Breng de auto op het aangegeven punt omhoog en verwijder het wiel. Houd handen en lichaam uit de ruimte onder een auto die alleen op een krik rust.</li><li>Plaats het passende wiel recht op de naaf en draai de bevestigingen eerst met de hand aan.</li><li>Laat de auto zakken zoals de handleiding voorschrijft en draai de bouten kruislings aan met het voorgeschreven aanhaalmoment.</li></ol>
      <h3>Controleer na montage</h3><p>Controleer de bandenspanning volgens de voertuigsticker of handleiding; gebruik niet automatisch de maximale druk op de bandwang. Controleer ook de draairichtingsmarkering en of de banden links/rechts of voor/achter volgens de fabrikant moeten worden geplaatst. Een set met TPMS-sensoren kan een reset of inleerprocedure vereisen.</p>
      <p>Controleer na de eerste korte rit opnieuw of er iets ongewoons klinkt of trilt en laat de wielbevestiging na de door de fabrikant aangegeven afstand opnieuw controleren. Volg daarbij de instructies van het voertuig en de velgfabrikant. Bewaar de gedemonteerde set droog, koel en uit direct zonlicht, en noteer waar elk wiel vandaan kwam als dat voor de volgende wissel relevant is.</p>
      <aside><ShieldCheck size={19} /><p><b>Veiligheid eerst.</b> Dit artikel is algemene informatie, geen modelspecifieke werkinstructie. Als je niet zeker weet hoe je veilig moet heffen of welk aanhaalmoment geldt, stop dan en raadpleeg de handleiding of een gekwalificeerde banden- of autotechnicus.</p></aside>
      <footer><MapPin size={17} /> WerkBijOns toont momenteel geen garages, bandenbedrijven, aanbiedingen of prijzen. Dit artikel is redactionele informatie, geen verwijzing naar een specifieke aanbieder.</footer>
    </div>
  </article>;
}