import { InformationGuide, type GuideSlide } from "./InformationGuide";

const art = (name: string) => `${import.meta.env.BASE_URL}images/master-guide/${name}.svg`;
const slides: GuideSlide[] = [
  {
    title: "Prezentarea dvs. începe aici.",
    image: art("profil"), imageAlt: "Ilustrația unui profil de meseriaș",
    takeaways: ["Înregistrările noi sunt suspendate momentan.", "Alegerea unui pachet nu activează un profil sau un serviciu."],
    details: ["Prezentați ce meserie practicați, unde lucrați și cum vă pot găsi viitorii clienți.", "Acest ghid prezintă opțiunile planificate. Un profil sau un serviciu ar deveni disponibil numai după aprobarea administratorului și reluarea serviciului."],
  },
  {
    title: "1. Un profil, mai multe specializări",
    image: art("profil"), imageAlt: "Ilustrația unui profil de meseriaș",
    takeaways: ["Vă prezentați afacerea și activitatea într-un singur profil.", "Ați putea selecta mai multe categorii și subcategorii de meserii."],
    details: ["În formularul de înregistrare ați putea introduce datele afacerii și prezentarea dvs.", "Ați putea selecta mai multe categorii și subcategorii pentru a vă descrie mai precis activitatea.", "Ați putea adăuga site-ul și datele de contact din rețelele sociale.", "Gestionarea mai multor afaceri dintr-un singur cont este o opțiune planificată, momentan indisponibilă."],
  },
  {
    title: "2. Fiți vizibil acolo unde lucrați",
    image: art("terulet"), imageAlt: "Hartă ilustrativă a zonei de lucru",
    takeaways: ["Ați putea indica județul sau zona în care doriți să lucrați.", "Afișarea în străinătate și vizibilitatea locală rapidă sunt doar planuri."],
    details: ["Afișarea într-o altă țară ar putea necesita o prezentare în limba locală și aprobare; momentan nu este activă.", "Afișarea locală planificată pe o rază de 60 km și primele apariții în 24–48 de ore nu au fost încă implementate."],
  },
  {
    title: "3. Trei pachete, cu valabilitate de 12 luni",
    image: art("csomagok"), imageAlt: "Ilustrația a trei pachete și a unui calendar",
    takeaways: ["Minimalista, Profi și Maximalista sunt trei pachete plătite planificate, fiecare pentru 12 luni.", "Prețurile și beneficiile nu au fost încă aprobate."],
    details: ["Prețurile exacte și beneficiile fiecărui pachet nu au fost încă aprobate; aceasta nu este o ofertă finală.", "Pachetul Szerencsés existent este o opțiune separată, nu face parte din aceste trei pachete și nu este eliminat prin această prezentare."],
  },
  {
    title: "4. Alte posibilități de prezentare",
    image: art("lehetosegek"), imageAlt: "Ilustrație a unui catalog de produse",
    takeaways: ["Au fost luate în considerare un catalog pentru produsele proprii și anunțuri pentru găsirea de angajați.", "Acestea sunt planuri, nu un magazin online funcțional sau un serviciu de publicitate disponibil."],
    details: ["În funcție de pachet, ar putea fi creat ulterior un catalog profesional pentru produsele proprii, fără comision. Aceasta este o opțiune planificată, nu un magazin online funcțional.", "Conform planului, ați putea publica anunțuri pentru găsirea de angajați și în alte orașe; persoana care răspunde nu ar trebui neapărat să fie înregistrată.", "Condițiile exacte și disponibilitatea în funcție de pachet vor fi stabilite ulterior."],
  },
  {
    title: "5. Stabiliți detaliile direct cu clientul",
    image: art("egyeztetes"), imageAlt: "Ilustrație a unei discuții directe",
    takeaways: ["Clientul v-ar putea contacta direct; dvs. ați conveni detaliile și prețul lucrării.", "Afișarea profilului nu garantează solicitări sau lucrări."],
    details: ["Clienții v-ar putea contacta direct, chiar și fără să se înregistreze.", "Ați stabili împreună lucrarea, prețul și condițiile. Masterbun.ro nu intermediază contractul dintre părți.", "Afișarea profilului nu garantează solicitări sau lucrări și nu promite un volum mare de trafic."],
  },
  {
    title: "6. Mai întâi evaluarea, apoi afișarea",
    image: art("jovahagyas"), imageAlt: "Ilustrație a procesului de aprobare",
    takeaways: ["Înregistrarea și primirea de solicitări noi sunt suspendate momentan.", "Selectarea unui pachet nu reprezintă o comandă și nu activează niciun serviciu."],
    details: ["Când înscrierile vor fi din nou disponibile, datele trimise vor fi verificate de un administrator.", "Un profil public sau un serviciu separat ar deveni disponibil numai după aprobare și reluarea serviciului."],
  },
];
export function MasterRegistrationPresentation() {
  return <InformationGuide slides={slides} audience="Pentru meseriași" label="Informații despre înregistrarea meseriașilor" marker="data-master-registration-presentation" testId="master-guide" />;
}