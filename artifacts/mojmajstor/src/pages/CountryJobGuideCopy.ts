import type { CountryHomeCopy } from "@workspace/country-platform";
import type { CountryHomeLocale } from "./CountryHomeCopy";

type Pair = [string, string];
const texts: Record<CountryHomeLocale, Pair[]> = {
  si: [
    ["Kako bi potekala objava dela?", "To je predstavitev načrtovanega postopka. Registracije, objave in ponudbe so trenutno ustavljene."],
    ["Opišite nalogo", "Izberite storitev in kraj ter opišite delo. Natančen naslov ostane zaseben; oddaja je trenutno ustavljena."],
    ["Najprej lokalni mojstri", "Ustrezni mojstri bi prejeli obvestilo glede na storitev in območje dela. Javno obveščanje trenutno ni aktivno."],
    ["Odločitev je vaša", "Primerjajte prijave ter se z izbranim mojstrom dogovorite o podrobnostih in ceni dela."],
    ["Po potrebi širši doseg", "Poznejša razširitev je predvidena le brez sprejete ustrezne ponudbe. Ta postopek še ni javno omogočen."],
    ["Vaši podatki ostanejo pod nadzorom", "Delili bi le odobrene kontaktne podatke. Natančen naslov ostane zaseben; to ni aktiven obrazec."],
  ],
  hr: [
    ["Kako bi funkcionirala objava posla?", "Ovo je prikaz planiranog postupka. Registracije, objave i ponude trenutačno su pauzirane."],
    ["Opišite zadatak", "Odaberite uslugu i mjesto te opišite posao. Točna adresa ostaje privatna; slanje je trenutačno pauzirano."],
    ["Prvo lokalni majstori", "Odgovarajući majstori dobili bi obavijest prema usluzi i području rada. Javne obavijesti trenutačno nisu aktivne."],
    ["Vi odlučujete o ponudi", "Usporedite prijave pa s odabranim majstorom dogovorite detalje i cijenu rada."],
    ["Širi doseg ako je potreban", "Kasnije proširenje predviđeno je samo bez prihvaćene odgovarajuće ponude. Postupak još nije javno omogućen."],
    ["Podaci ostaju pod vašom kontrolom", "Dijelili bi se samo odobreni kontaktni podaci. Točna adresa ostaje privatna; ovo nije aktivan obrazac."],
  ],
  ba: [
    ["Kako bi funkcionisala objava posla?", "Ovo je prikaz planiranog postupka. Registracije, objave i ponude trenutno su pauzirane."],
    ["Opišite zadatak", "Odaberite uslugu i mjesto te opišite posao. Tačna adresa ostaje privatna; slanje je trenutno pauzirano."],
    ["Prvo lokalni majstori", "Odgovarajući majstori dobili bi obavijest prema usluzi i području rada. Javne obavijesti trenutno nisu aktivne."],
    ["Vi odlučujete o ponudi", "Uporedite prijave pa s odabranim majstorom dogovorite detalje i cijenu rada."],
    ["Širi doseg ako je potreban", "Kasnije proširenje predviđeno je samo bez prihvaćene odgovarajuće ponude. Postupak još nije javno omogućen."],
    ["Podaci ostaju pod vašom kontrolom", "Dijelili bi se samo odobreni kontaktni podaci. Tačna adresa ostaje privatna; ovo nije aktivan obrazac."],
  ],
  me: [
    ["Kako bi funkcionisala objava posla?", "Ovo je prikaz planiranog postupka. Registracije, objave i ponude trenutno su pauzirane."],
    ["Opišite zadatak", "Odaberite uslugu i mjesto te opišite posao. Tačna adresa ostaje privatna; slanje je trenutno pauzirano."],
    ["Prvo lokalni majstori", "Odgovarajući majstori dobili bi obavještenje prema usluzi i području rada. Javno obavještavanje trenutno nije aktivno."],
    ["Vi odlučujete o ponudi", "Uporedite prijave pa sa izabranim majstorom dogovorite detalje i cijenu rada."],
    ["Širi doseg ako je potreban", "Kasnije proširenje predviđeno je samo bez prihvaćene odgovarajuće ponude. Postupak još nije javno omogućen."],
    ["Podaci ostaju pod vašom kontrolom", "Dijelili bi se samo odobreni kontaktni podaci. Tačna adresa ostaje privatna; ovo nije aktivan obrazac."],
  ],
  mk: [
    ["Како би функционирало објавувањето работа?", "Ова е приказ на планираната постапка. Регистрациите, објавите и понудите се привремено паузирани."],
    ["Опишете ја задачата", "Изберете услуга и место и опишете ја работата. Точната адреса останува приватна; испраќањето е паузирано."],
    ["Прво локалните мајстори", "Соодветните мајстори би добиле известување според услугата и подрачјето. Јавните известувања не се активни."],
    ["Вие одлучувате за понудата", "Споредете ги пријавите и договорете ги деталите и цената со избраниот мајстор."],
    ["Поширок опфат ако е потребен", "Подоцнежно проширување е предвидено само без прифатена соодветна понуда. Постапката сè уште не е овозможена."],
    ["Податоците се под ваша контрола", "Би се споделувале само одобрените контакти. Точната адреса останува приватна; ова не е активен образец."],
  ],
  "rs-lat": [
    ["Kako bi funkcionisala objava posla?", "Ovo je prikaz planiranog postupka. Registracije, objave i ponude trenutno su pauzirane."],
    ["Opišite zadatak", "Izaberite uslugu i mesto pa opišite posao. Tačna adresa ostaje privatna; slanje je trenutno pauzirano."],
    ["Prvo lokalni majstori", "Odgovarajući majstori dobili bi obaveštenje prema usluzi i području rada. Javna obaveštenja trenutno nisu aktivna."],
    ["Vi odlučujete o ponudi", "Uporedite prijave pa sa izabranim majstorom dogovorite detalje i cenu rada."],
    ["Širi domet ako je potreban", "Kasnije proširenje predviđeno je samo bez prihvaćene odgovarajuće ponude. Postupak još nije javno omogućen."],
    ["Podaci ostaju pod vašom kontrolom", "Delili bi se samo odobreni kontaktni podaci. Tačna adresa ostaje privatna; ovo nije aktivan obrazac."],
  ],
  "rs-cyr": [
    ["Како би функционисала објава посла?", "Ово је приказ планираног поступка. Регистрације, објаве и понуде тренутно су паузиране."],
    ["Опишите задатак", "Изаберите услугу и место па опишите посао. Тачна адреса остаје приватна; слање је тренутно паузирано."],
    ["Прво локални мајстори", "Одговарајући мајстори добили би обавештење према услузи и подручју рада. Јавна обавештења тренутно нису активна."],
    ["Ви одлучујете о понуди", "Упоредите пријаве па са изабраним мајстором договорите детаље и цену рада."],
    ["Шири домет ако је потребан", "Касније проширење предвиђено је само без прихваћене одговарајуће понуде. Поступак још није јавно омогућен."],
    ["Подаци остају под вашом контролом", "Делили би се само одобрени контактни подаци. Тачна адреса остаје приватна; ово није активан образац."],
  ],
};
export const jobGuideSteps = Object.fromEntries(
  Object.entries(texts).map(([locale, steps]) => [
    locale,
    steps.map(([title, description]) => ({ title, description })),
  ]),
) as Record<CountryHomeLocale, CountryHomeCopy["workflowSteps"]>;

export const jobGuideLabels: Record<CountryHomeLocale, { title: string; previous: string; next: string }> = {
  si: { title: "Kako bi delovala delovna borza?", previous: "Prejšnji korak", next: "Naslednji korak" },
  hr: { title: "Kako bi funkcionirala burza rada?", previous: "Prethodni korak", next: "Sljedeći korak" },
  ba: { title: "Kako bi funkcionisala berza rada?", previous: "Prethodni korak", next: "Sljedeći korak" },
  me: { title: "Kako bi funkcionisala berza rada?", previous: "Prethodni korak", next: "Sljedeći korak" },
  mk: { title: "Како би функционирала берзата на труд?", previous: "Претходен чекор", next: "Следен чекор" },
  "rs-lat": { title: "Kako bi funkcionisala berza rada?", previous: "Prethodni korak", next: "Sledeći korak" },
  "rs-cyr": { title: "Како би функционисала берза рада?", previous: "Претходни корак", next: "Следећи корак" },
};