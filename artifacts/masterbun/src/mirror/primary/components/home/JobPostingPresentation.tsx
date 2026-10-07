import { InformationGuide, type GuideSlide } from "../InformationGuide";
import steps from "../../assets/information-hub/job-steps.svg";
import privacy from "../../assets/information-hub/job-privacy.svg";

const slides: GuideSlide[] = [
  { title: "Publicarea unei lucrări – cum ar funcționa?", image: steps, imageAlt: "Diagramă a procesului în trei pași",
    takeaways: ["Publicarea lucrării și solicitarea de oferte ar fi gratuite pentru client; prețul lucrării se stabilește separat.", "Înregistrarea și publicarea publică a lucrărilor sunt suspendate momentan."],
    details: ["Acest ghid descrie funcționarea planificată. Momentan nu pot fi publicate lucrări, nu se primesc oferte și nu se efectuează plăți pe platformă. Costul zero se referă la publicarea anunțului și solicitarea ofertelor, nu la lucrarea executată."] },
  { title: "1. Publicați lucrarea – gratuit", image: steps, imageAlt: "Imagine ilustrativă a înregistrării unei lucrări",
    takeaways: ["Conform planului, după înregistrare ați selecta o meserie și ați indica localitatea.", "Strada și numărul nu ar fi făcute publice."],
    details: ["Ați putea folosi un nume ales și date de contact prin telefon sau e-mail; ați partaja doar datele de contact pe care le autorizați.", "Publicarea lucrării și solicitarea ofertelor ar fi gratuite; prețul lucrării ar fi convenit ulterior cu meseriașul. Publicarea este suspendată momentan."] },
  { title: "2. Mai întâi ar ajunge la meseriașii locali", image: steps, imageAlt: "Diagramă de proces care ilustrează contactarea meseriașilor locali",
    takeaways: ["Sistemul ar căuta meseriași pe o rază de 60 km, în funcție de meserie și de lucrare.", "Aceștia ar primi o notificare și un link către lucrare în profil și prin e-mail."],
    details: ["Mai întâi, meseriașii vizați ar putea răspunde și trimite oferte.", "Persoana care publică lucrarea ar partaja doar datele de contact autorizate. Sistemul de notificare nu este momentan activ pentru lucrări publice."] },
  { title: "3. Dvs. alegeți dintre oferte", image: steps, imageAlt: "Diagramă ilustrativă a procesului de selecție",
    takeaways: ["Puteți analiza candidaturile; nu sunteți obligat să acceptați o ofertă nepotrivită.", "Stabiliți detaliile și prețul lucrării cu meseriașul ales."],
    details: ["Meseriașii ar putea răspunde la descrierea lucrării. Ați accepta doar oferta care corespunde cerințelor dvs.", "Momentan nu sunt active solicitările sau acceptarea ofertelor în bursa publică de lucru."] },
  { title: "Dacă nu există o ofertă potrivită", image: steps, imageAlt: "Ilustrarea extinderii posibilității de a găsi un meseriaș",
    takeaways: ["După 24 de ore, ați putea solicita manual o vizibilitate mai largă, dar numai dacă nu ați primit o ofertă potrivită.", "După 48 de ore, vizibilitatea s-ar extinde automat doar dacă nu există încă o ofertă potrivită."],
    details: ["După acceptarea unei oferte potrivite, lucrarea nu ar fi afișată unui public mai larg.", "Dacă afișarea s-ar extinde, ar putea răspunde și alți meseriași. Adresa exactă și datele de contact neautorizate nu ar deveni publice nici atunci.", "Această regulă face parte din funcționarea planificată; momentan toate funcțiile bursei de lucru sunt suspendate."] },
  { title: "Datele dvs. rămân sub controlul dvs.", image: privacy, imageAlt: "Ilustrație cu un scut care protejează adresa și datele de contact",
    takeaways: ["Ar fi vizibile descrierea lucrării și localitatea, nu adresa exactă.", "Pentru contact ar putea fi folosit doar numărul de telefon sau e-mailul autorizat."],
    details: ["Ați putea folosi un nume ales și indica dacă doriți să fiți contactat prin telefon sau e-mail.", "Înregistrarea și publicarea publică a lucrărilor sunt suspendate momentan; aceasta este doar o prezentare a funcționării planificate."] },
];
export function JobPostingPresentation() {
  return <InformationGuide slides={slides} audience="Bursa de lucru" label="Cum funcționează bursa de lucru – ghid interactiv" marker="data-munkaborze-presentation" testId="job-guide" freeHighlights={["Publicarea unei lucrări: 0 lei", "Solicitarea ofertelor: 0 lei"]} />;
}