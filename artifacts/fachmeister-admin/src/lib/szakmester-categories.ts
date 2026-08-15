/* Szakmester kategória lista – admin panel számára */

export interface CatGroupItem {
  id: string;
  label: string;
}

export interface CatGroup {
  id: string;
  label: string;
  items: CatGroupItem[];
}

export const CATEGORY_GROUPS: CatGroup[] = [
  {
    id: "haz",
    label: "Ház & Lakás",
    items: [
      { id: "villanyszerelo",    label: "Villanyszerelő" },
      { id: "vizvezetekszerelo", label: "Vízvezetékszerelő" },
      { id: "gazszerelo",        label: "Gázszerelő-fűtésszerelő" },
      { id: "komuves",           label: "Kőműves" },
      { id: "vakolo",            label: "Vakoló" },
      { id: "gipszkartonos",     label: "Gipszkartonozó" },
      { id: "festo",             label: "Festő-mázolő" },
      { id: "tapetazo",          label: "Tapétázó" },
      { id: "burkolo",           label: "Burkoló-csempéző" },
      { id: "padlos",            label: "Padlós-parkettás" },
      { id: "acs",               label: "Ács-tetőfedő" },
      { id: "tetofedo",          label: "Tetőfedő" },
      { id: "szigetelo",         label: "Szigetelő" },
      { id: "asztalos",          label: "Asztalos" },
      { id: "lakatos",           label: "Lakatos" },
      { id: "riaszto",           label: "Riasztó-kamera telepítő" },
      { id: "klima",             label: "Klíma-hőszivattyú" },
      { id: "napelem",           label: "Napelem telepítő" },
      { id: "napelem-karbantartas", label: "Napelem karbantartás" },
      { id: "medence",           label: "Medenceépítő-szerelő" },
      { id: "kutfuras",          label: "Kútfúrás-vízóra" },
      { id: "beepitebutor",      label: "Beépített bútor készítő" },
      { id: "garazskapu",        label: "Garázskapu-kerítés" },
      { id: "ablakcsere",        label: "Ablakcsere-nyílászáró" },
      { id: "lomtalanitaas",     label: "Lomtalanítás-költöztetés" },
      { id: "fakivagas",         label: "Fa kivágás-favágó" },
      { id: "tuzifa",            label: "Tűzifa szállítás-eladás" },
      { id: "takaritas",         label: "Takarítás-háztartás" },
      { id: "kertesz",           label: "Kertész-tájrendező" },
      { id: "belsoepitesz",      label: "Belsőépítész" },
      { id: "vizszigete",        label: "Vízszigetelés" },
      { id: "keményseprő",       label: "Kéményseprő" },
      { id: "uveges",            label: "Üveges" },
      { id: "badogos",           label: "Bádogos" },
      { id: "tetoterbep",        label: "Tetőtér beépítő" },
      { id: "karpitos",          label: "Kárpitos-bútorápoló" },
      { id: "epuletgepesz",      label: "Épületgépész" },
      { id: "szonyegtisztitas",  label: "Szőnyegtisztítás" },
      { id: "vegytisztitas",     label: "Vegytisztítás-mosoda" },
      { id: "ipari-takaritas",   label: "Ipari takarítás" },
    ],
  },
  {
    id: "auto",
    label: "Autó & Jármű",
    items: [
      { id: "autoszerelo",       label: "Autószerelő" },
      { id: "autofenyezo",       label: "Autófényező-karosszériás" },
      { id: "autokarpitos",      label: "Autókárpitos" },
      { id: "gumiszereolo",      label: "Gumiszerelő" },
      { id: "kezi-automoso",     label: "Kézi autómosoda" },
      { id: "autobonto",         label: "Autóbontó" },
      { id: "autovillamossag",   label: "Autóvillamossági" },
      { id: "autouveq",          label: "Autóüveg csere" },
      { id: "klimatoltes",       label: "Klímatöltés-autóklíma" },
      { id: "futomubeallit",     label: "Futómű beállítás" },
      { id: "vontatо",           label: "Vontatás-autómentő" },
      { id: "diagnosztika",      label: "Diagnosztika" },
      { id: "muszaki",           label: "Műszaki vizsga előkészítő" },
      { id: "teherszereleo",     label: "Teherautó-szerelő" },
    ],
  },
  {
    id: "egyeb",
    label: "Egyéb szakmák",
    items: [
      { id: "informatikus",      label: "Informatikus-webfejlesztő" },
      { id: "fodrasz",           label: "Fodrász" },
      { id: "kozmetikus",        label: "Kozmetikus" },
      { id: "masszor",           label: "Masszőr" },
      { id: "szemuveg",          label: "Szemüveg-kontaktlencse" },
      { id: "allatorvos",        label: "Állatorvos" },
      { id: "esemenyszervező",   label: "Rendezvényszervező" },
      { id: "fuvarozas",         label: "Fuvarozás-szállítás" },
      { id: "koltöztetés",       label: "Költöztetés" },
      { id: "biztonsagi-or",     label: "Biztonsági őr" },
      { id: "tanitó",            label: "Magántanár-oktató" },
      { id: "fotós",             label: "Fotós-videós" },
      { id: "tolmacs",           label: "Tolmács-fordító" },
    ],
  },
];
