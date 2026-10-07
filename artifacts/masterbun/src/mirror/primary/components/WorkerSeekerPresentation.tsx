import { InformationGuide, type GuideSlide } from "./InformationGuide";
import profile from "../assets/information-hub/worker-profile.svg";
import path from "../assets/information-hub/worker-path.svg";

const slides: GuideSlide[] = [
  { title: "Căutați de lucru? Arătați ce știți să faceți.", image: profile, imageAlt: "Ilustrație a unui profil de persoană în căutarea unui loc de muncă și a aprobării",
    takeaways: ["Publicarea unui anunț de căutare a unui loc de muncă și căutarea unui loc de muncă ar fi gratuite; afișarea publică este suspendată momentan.", "Formularul de înscriere trimite momentan informațiile doar pentru verificare administrativă; nu creează un cont de autentificare."],
    details: ["Afișarea pe site-urile partenere din străinătate este în curs de dezvoltare, iar publicarea lucrărilor este suspendată. Informațiile de mai jos descriu funcționarea planificată, nu oferte de muncă disponibile."] },
  { title: "1. Anunț gratuit, cu date reale", image: profile, imageAlt: "Ilustrația unui profil de persoană în căutarea unui loc de muncă",
    takeaways: ["Contul planificat, căutarea unui loc de muncă și anunțul pentru căutarea unui loc de muncă ar fi gratuite.", "Datele reale de înregistrare nu ar apărea automat în profilul public."],
    details: ["Pentru afișarea publică, ați putea alege între un profil anonim și unul cu numele afișat.", "Puteți folosi prenumele sau un pseudonim, fără numele de familie — de exemplu: Ilona 26."] },
  { title: "2. Protejați-vă datele personale", image: profile, imageAlt: "Ilustrație a unui profil protejat",
    takeaways: ["Nu încărcați un CV și nu includeți date de contact în profilul public.", "Dvs. decideți cu cine partajați direct datele de contact."],
    details: ["Nu includeți numărul de telefon, adresa de e-mail, adresa exactă sau alte date de identificare în prezentare.", "Conform planului, ați putea folosi o fotografie sau una dintre cele 20 de pictograme disponibile în sistem."] },
  { title: "3. Spuneți ce fel de muncă căutați", image: path, imageAlt: "Ilustrație a unui traseu profesional",
    takeaways: ["Indicați separat meseriile anterioare și domeniul în care doriți să lucrați.", "Prezentarea ar rezuma experiența și obiectivul în 200–800 de caractere."],
    details: ["Ați putea alege muncă ocazională, cu normă întreagă sau cu jumătate de normă.", "Puteți indica situația dvs. — de exemplu, student sau pensionar — și dacă doriți să treceți într-un domeniu nou."] },
  { title: "4. Pentru lucru în străinătate, folosiți limba locală", image: path, imageAlt: "Ilustrația unui traseu între țări",
    takeaways: ["Indicați țara vizată; pentru Austria și Germania este necesară o prezentare în limba germană.", "Profilul nu ar putea fi afișat acolo fără un text în limba potrivită."],
    details: ["Pentru fiecare țară vizată, adăugați o prezentare și în limba folosită acolo.", "Prezentarea tradusă ar trebui să aibă 200–800 de caractere și să reflecte cu exactitate varianta în limba română. Afișarea în străinătate este în curs de dezvoltare."] },
  { title: "5. Dvs. decideți cum apare profilul", image: profile, imageAlt: "Ilustrație a unui profil aprobat",
    takeaways: ["Doar un profil autorizat și aprobat de administrator ar putea apărea în listă.", "Lista publică nu afișează date personale de contact."],
    details: ["Ați putea alege afișarea cu numele dvs. sau anonimă.", "Anunțul ar indica țara din care a fost publicat — de exemplu: caută de lucru din România."] },
  { title: "6. Stabiliți detaliile direct cu angajatorul", image: path, imageAlt: "Ilustrația unei conexiuni între două persoane",
    takeaways: ["Stabiliți direct cu angajatorul detaliile muncii și salariul.", "Platforma nu încheie contracte în numele dvs. și nu percepe comision."],
    details: ["Înțelegerea cu angajatorul nu ar avea loc prin Masterbun.ro.", "Căutarea unui loc de muncă ar fi gratuită; platforma nu ar percepe comision și nu ar impune obligații de plată sau contractare.", "Rolul Masterbun.ro ar fi să publice anunțul aprobat, nu să negocieze între părți. Afișarea publică a profilurilor este momentan suspendată."] },
];
export function WorkerSeekerPresentation() {
  return <InformationGuide slides={slides} audience="Căutare de lucru" label="Informații despre profilul persoanei în căutarea unui loc de muncă" marker="data-worker-seeker-presentation" testId="worker-guide" freeHighlights={["Anunț de căutare a unui loc de muncă: 0 lei", "Căutare de lucru: 0 lei"]} />;
}