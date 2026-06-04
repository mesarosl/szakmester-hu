export interface Store {
  id: number;
  name: string;
  county: string;
  city: string;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  whatsapp?: string;
  viber?: string;
  description: string;
  rating?: string;
  hours?: string;
}

export const COUNTIES = [
  "Budapest",
  "Baranya",
  "Bács-Kiskun",
  "Békés",
  "Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád",
  "Fejér",
  "Győr-Moson-Sopron",
  "Hajdú-Bihar",
  "Heves",
  "Jász-Nagykun-Szolnok",
  "Komárom-Esztergom",
  "Nógrád",
  "Pest",
  "Somogy",
  "Szabolcs-Szatmár-Bereg",
  "Tolna",
  "Vas",
  "Veszprém",
  "Zala",
] as const;

export const storesList: Store[] = [
  {
    id: 1,
    name: "Gelato Mio Budapest",
    county: "Budapest",
    city: "Budapest",
    address: "1051 Budapest, Sas utca 12.",
    phone: "+36 1 123 4567",
    email: "info@gelatomio.hu",
    website: "https://gelatomio.hu",
    facebook: "https://facebook.com/gelatomiobudapest",
    instagram: "https://instagram.com/gelatomiobudapest",
    description: "Az igazi olasz életérzés a bazilika árnyékában. Kézműves fagyijaink friss tejből és prémium pisztáciából készülnek.",
    rating: "4.9",
    hours: "H–V: 10:00–21:00",
  },
  {
    id: 2,
    name: "Hűsítő Cseppek",
    county: "Hajdú-Bihar",
    city: "Debrecen",
    address: "4024 Debrecen, Piac utca 45.",
    phone: "+36 52 123 456",
    email: "hello@husitocsepp.hu",
    website: "https://husitocsepp.hu",
    facebook: "https://facebook.com/husitocsepp",
    description: "Családi fagyizónk évtizedek óta várja a debrecenieket. Helyi gyümölcsökből készült sorbetjeink legendásak.",
    rating: "4.8",
    hours: "H–V: 11:00–20:00",
  },
  {
    id: 3,
    name: "Fagyi Kert",
    county: "Baranya",
    city: "Pécs",
    address: "7621 Pécs, Király utca 9.",
    phone: "+36 72 345 678",
    instagram: "https://instagram.com/fagyikert",
    tiktok: "https://tiktok.com/@fagyikert",
    description: "Medgyes-diós és levendulás különlegességek egy gyönyörű, belső udvaros teraszon.",
    rating: "4.7",
    hours: "K–V: 10:30–21:30",
  },
  {
    id: 4,
    name: "Édes Győr",
    county: "Győr-Moson-Sopron",
    city: "Győr",
    address: "9022 Győr, Baross Gábor út 21.",
    phone: "+36 96 234 567",
    email: "edesgyorfagyi@gmail.com",
    whatsapp: "+36301234567",
    facebook: "https://facebook.com/edesgyorfagyi",
    description: "Modern és klasszikus ízek találkozása. Cukormentes és vegán opciók széles választéka.",
    rating: "4.9",
    hours: "H–V: 10:00–22:00",
  },
  {
    id: 5,
    name: "Borsodi Fagylaltműhely",
    county: "Borsod-Abaúj-Zemplén",
    city: "Miskolc",
    address: "3525 Miskolc, Széchenyi István út 40.",
    phone: "+36 46 345 678",
    viber: "+36301234568",
    instagram: "https://instagram.com/borsodifagy",
    description: "Hagyományos receptek alapján készült, krémes csodák a város szívében.",
    rating: "4.6",
    hours: "H–V: 11:00–19:30",
  },
  {
    id: 6,
    name: "Egri Kanál",
    county: "Heves",
    city: "Eger",
    address: "3300 Eger, Dobó István tér 4.",
    phone: "+36 36 123 456",
    email: "egrikanalfagyi@gmail.com",
    website: "https://egrikanalfagyi.hu",
    facebook: "https://facebook.com/egrikanalfagyi",
    instagram: "https://instagram.com/egrikanalfagyi",
    description: "Fagylalt és kávé tökéletes harmóniája. Kóstolja meg az Egri Bikavér ihlette vörösboros málnát!",
    rating: "4.8",
    hours: "H–V: 09:30–20:30",
  },
  {
    id: 7,
    name: "Sopronyi Fagylaltos",
    county: "Győr-Moson-Sopron",
    city: "Sopron",
    address: "9400 Sopron, Fő tér 8.",
    phone: "+36 99 234 567",
    website: "https://sopronifagyi.hu",
    tiktok: "https://tiktok.com/@sopronifagyi",
    description: "Határon átnyúló ízek — osztrák és magyar hagyományok keverednek ebben a barokk városban.",
    rating: "4.7",
    hours: "H–V: 10:00–20:00",
  },
  {
    id: 8,
    name: "Kecskemét Sorbet House",
    county: "Bács-Kiskun",
    city: "Kecskemét",
    address: "6000 Kecskemét, Kossuth tér 3.",
    phone: "+36 76 123 456",
    email: "sorbetkecskemet@gmail.com",
    facebook: "https://facebook.com/sorbetkecskemet",
    whatsapp: "+36301234569",
    description: "Alföldi gyümölcsök — kajszibarack, őszibarack — tündöklő sorbet-formában.",
    rating: "4.8",
    hours: "H–V: 09:00–21:00",
  },
];
