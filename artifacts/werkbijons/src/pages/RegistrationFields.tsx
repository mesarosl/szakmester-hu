import catalog from "@/data/category-catalog.nl.json";

const provinces = ["Drenthe", "Flevoland", "Friesland", "Gelderland", "Groningen", "Limburg", "Noord-Brabant", "Noord-Holland", "Overijssel", "Utrecht", "Zeeland", "Zuid-Holland"];

function LocationFields() {
  return <>
    <div className="nl-form-two"><label>Postcode<input autoComplete="postal-code" /></label><label>Woonplaats<input autoComplete="address-level2" /></label></div>
    <div className="nl-form-two"><label>Provincie<select defaultValue=""><option value="">Kies een provincie</option>{provinces.map((name) => <option key={name}>{name}</option>)}</select></label><label>Straat en huisnummer<input autoComplete="street-address" /></label></div>
  </>;
}

function ProfessionFields() {
  return <div className="nl-form-two">
    <label>Vakgebieden<select multiple size={5} defaultValue={[]} aria-describedby="registration-fields-paused">{catalog.parents.map((item) => <option key={item.id} value={String(item.id)}>{item.name}</option>)}</select></label>
    <label>Vakrichtingen<select multiple size={5} defaultValue={[]} aria-describedby="registration-fields-paused">{catalog.children.map((item) => <option key={item.id} value={String(item.id)}>{item.name}</option>)}</select></label>
  </div>;
}

export function MasterCompanyFields() {
  return <>
    <label>Bedrijfsnaam<input autoComplete="organization" /></label>
    <label>KvK-nummer / btw-identificatienummer<input /></label>
    <label>Telefoonnummer<input type="tel" autoComplete="tel" /></label>
    <LocationFields />
  </>;
}

export function MasterProfileFields() {
  return <>
    <legend>Profiel en vakgebied</legend>
    <label>Openbare profielnaam<input /></label>
    <ProfessionFields />
    <label>Omschrijving van je werkzaamheden<textarea rows={4} /></label>
    <div className="nl-form-two"><label>WhatsApp<input type="tel" /></label><label>Viber<input type="tel" /></label></div>
    <label>Website<input type="url" /></label>
    <div className="nl-form-two">{["Facebook", "Instagram", "TikTok", "YouTube"].map((network) => <label key={network}>{network}<input type="url" /></label>)}</div>
    <div className="nl-form-two"><label>Werktijden op werkdagen<input /></label><label>Werktijden in het weekend<input /></label></div>
  </>;
}

export function ClientContactFields() {
  return <><label>Telefoonnummer<input type="tel" autoComplete="tel" /></label><LocationFields /></>;
}

export function WorkerFields({ stage }: { stage: number }) {
  if (stage === 0) return <>
    <legend>Werkvorm en profielstatus</legend>
    <div className="nl-form-two">{["Voltijd", "Deeltijd", "Incidenteel werk", "Nevenwerkzaamheden"].map((name) => <label className="nl-consent" key={name}><input type="checkbox" />{name}</label>)}</div>
    <label>Profielstatus<select defaultValue=""><option value="">Kies je situatie</option><option>Anders</option><option>Student</option><option>Gepensioneerd</option></select></label>
  </>;
  if (stage === 1) return <>
    <legend>Vakgebieden en werkregio</legend>
    <label className="nl-consent"><input type="checkbox" /> Beschikbaar in Nederland</label>
    <ProfessionFields />
    <label>Provincies waar je wilt werken<select multiple size={5} defaultValue={[]}>{provinces.map((name) => <option key={name}>{name}</option>)}</select></label>
  </>;
  if (stage === 2) return <>
    <legend>Profiel en contact</legend>
    <label>Openbare profielnaam<input autoComplete="nickname" /></label>
    <label>Telefoonnummer<input type="tel" autoComplete="tel" /></label>
    <LocationFields />
    <label>Ervaring<textarea rows={3} /></label>
    <label>Korte introductie<textarea rows={3} /></label>
    <label>Werkgebied<input placeholder="Regio rond je woonplaats" /></label>
  </>;
  return <label className="nl-consent"><input type="checkbox" /> Ik geef toestemming voor een openbaar werkzoekendenprofiel zodra registratie beschikbaar is.</label>;
}