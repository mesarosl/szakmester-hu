import type { Recipe } from "@/lib/data";

export type FlavorInfo = {
  ingredientEmoji: string;
  gradient: string;
  scoopColor: string;
  scoopColor2?: string;
};

// All available unique AI images — descriptive filenames
const ALL_RECIPE_IMAGES: string[] = [
  // New descriptive images
  "/images/ai/vanilias_fagylalt_recept_fagyi.com.png",
  "/images/ai/csokis_fagylalt_recept_fagyi.com.png",
  "/images/ai/karamelles_fagylalt_recept_fagyi.com.png",
  "/images/ai/kafeias_fagylalt_recept_fagyi.com.png",
  "/images/ai/mentas_csokis_fagylalt_recept_fagyi.com.png",
  "/images/ai/mogyoros_fagylalt_recept_fagyi.com.png",
  "/images/ai/sutis_kremem_fagylalt_recept_fagyi.com.png",
  "/images/ai/toffee_vajkaramell_fagylalt_recept_fagyi.com.png",
  "/images/ai/barnavajas_fagylalt_recept_fagyi.com.png",
  "/images/ai/fahejjas_fagylalt_recept_fagyi.com.png",
  "/images/ai/vernarancs_sorbet_recept_fagyi.com.png",
  "/images/ai/malnas_sorbet_recept_fagyi.com.png",
  "/images/ai/mangos_sorbet_recept_fagyi.com.png",
  "/images/ai/passios_sorbet_recept_fagyi.com.png",
  "/images/ai/citromos_sorbet_recept_fagyi.com.png",
  "/images/ai/pisztacial_gelato_recept_fagyi.com.png",
  "/images/ai/tiramisus_gelato_recept_fagyi.com.png",
  "/images/ai/stracciatella_gelato_recept_fagyi.com.png",
  "/images/ai/espresso_gelato_recept_fagyi.com.png",
  "/images/ai/gorögdinnyes_granita_recept_fagyi.com.png",
  "/images/ai/epres_fagylalt_recept_fagyi.com.png",
  "/images/ai/barackos_fagylalt_recept_fagyi.com.png",
  "/images/ai/cseresznyés_fagylalt_recept_fagyi.com.png",
  "/images/ai/afonyás_fagylalt_recept_fagyi.com.png",
  "/images/ai/kókuszos_vegan_fagylalt_recept_fagyi.com.png",
  "/images/ai/avokados_vegan_fagylalt_recept_fagyi.com.png",
  "/images/ai/banos_nicecream_vegan_recept_fagyi.com.png",
  "/images/ai/acai_vegan_fagylalt_recept_fagyi.com.png",
  "/images/ai/kesudios_vegan_fagylalt_recept_fagyi.com.png",
  "/images/ai/erdei_gyumolcs_fagylalt_recept_fagyi.com.png",
  "/images/ai/szarvasgombas_premium_fagylalt_recept_fagyi.com.png",
  "/images/ai/safrannyos_premium_fagylalt_recept_fagyi.com.png",
  "/images/ai/valrhona_csoki_premium_fagylalt_recept_fagyi.com.png",
  "/images/ai/ube_lila_kulonleges_fagylalt_recept_fagyi.com.png",
  "/images/ai/fekete_szen_kulonleges_fagylalt_recept_fagyi.com.png",
  "/images/ai/spirulina_kek_kulonleges_fagylalt_recept_fagyi.com.png",
  "/images/ai/pitaya_sarkanygyumolcs_fagylalt_recept_fagyi.com.png",
  "/images/ai/mochi_japan_kulonleges_fagylalt_recept_fagyi.com.png",
  "/images/ai/kurkumas_arany_kulonleges_fagylalt_recept_fagyi.com.png",
  "/images/ai/misos_karamell_kulonleges_fagylalt_recept_fagyi.com.png",
  "/images/ai/whiskys_karamell_alkoholos_fagylalt_recept_fagyi.com.png",
  "/images/ai/pezsgos_epres_alkoholos_sorbet_recept_fagyi.com.png",
  "/images/ai/limoncello_sorbet_alkoholos_recept_fagyi.com.png",
  "/images/ai/rumos_tropusi_alkoholos_fagylalt_recept_fagyi.com.png",
  "/images/ai/csokolade_parfe_recept_fagyi.com.png",
  "/images/ai/malnas_rozsa_parfe_recept_fagyi.com.png",
  "/images/ai/gesztenyés_parfe_recept_fagyi.com.png",
  "/images/ai/tiramisu_parfe_recept_fagyi.com.png",
  "/images/ai/citromos_parfe_recept_fagyi.com.png",
  "/images/ai/aperol_granita_alkoholos_recept_fagyi.com.png",
  "/images/ai/keto_kreemsajtos_fagylalt_recept_fagyi.com.png",
  "/images/ai/keto_csokis_fagylalt_recept_fagyi.com.png",
  "/images/ai/keto_mogyorovajas_fagylalt_recept_fagyi.com.png",
  "/images/ai/cukormentes_epres_fagylalt_recept_fagyi.com.png",
  "/images/ai/protein_csokis_fagylalt_recept_fagyi.com.png",
  "/images/ai/protein_vanilias_fagylalt_recept_fagyi.com.png",
  "/images/ai/dietas_gorög_joghurtos_fagylalt_recept_fagyi.com.png",
  "/images/ai/cukorbeteg_almas_fagylalt_recept_fagyi.com.png",
  "/images/ai/dietas_citromos_joghurt_fagylalt_recept_fagyi.com.png",
  "/images/ai/protein_skyr_fagylalt_recept_fagyi.com.png",
  "/images/ai/levandulas_mézés_fagylalt_recept_fagyi.com.png",
  "/images/ai/rozsa_kardamon_fagylalt_recept_fagyi.com.png",
  "/images/ai/sos_karamell_fagylalt_recept_fagyi.com.png",
  "/images/ai/fekete_szezam_japan_fagylalt_recept_fagyi.com.png",
  "/images/ai/matcha_zoldtea_fagylalt_recept_fagyi.com.png",
  "/images/ai/licsis_rozsa_fagylalt_recept_fagyi.com.png",
  "/images/ai/dios_mézés_pralinés_fagylalt_recept_fagyi.com.png",
  "/images/ai/pisztacia_fuge_gelato_recept_fagyi.com.png",
  "/images/ai/granatalmas_sorbet_recept_fagyi.com.png",
  "/images/ai/gyömbéres_citromos_sorbet_recept_fagyi.com.png",
  "/images/ai/szivarvanyos_gyerek_fagylalt_recept_fagyi.com.png",
  "/images/ai/csoki_banán_pálcika_gyerek_recept_fagyi.com.png",
  "/images/ai/epres_sziv_gyerek_fagylalt_recept_fagyi.com.png",
  "/images/ai/waffle_tolcseres_fagylalt_recept_fagyi.com.png",
  "/images/ai/fekete_szenes_tolcser_recept_fagyi.com.png",
  "/images/ai/arany_csillogo_tolcser_recept_fagyi.com.png",
  "/images/ai/hot_fudge_sundae_recept_fagyi.com.png",
  "/images/ai/banana_split_sundae_recept_fagyi.com.png",
  "/images/ai/oreo_sundae_recept_fagyi.com.png",
  "/images/ai/karamellas_pekandios_sundae_recept_fagyi.com.png",
  "/images/ai/hibiszkuszos_sorbet_recept_fagyi.com.png",
  "/images/ai/bodzas_citromos_sorbet_recept_fagyi.com.png",
  "/images/ai/zoldalma_gyömbér_sorbet_recept_fagyi.com.png",
  "/images/ai/kafes_granita_recept_fagyi.com.png",
  "/images/ai/citromos_bazsalikomos_granita_recept_fagyi.com.png",
  "/images/ai/tokaji_kortes_boros_fagylalt_recept_fagyi.com.png",
  "/images/ai/pisztacia_mézés_görög_fagylalt_recept_fagyi.com.png",
  "/images/ai/narancsviragas_mézés_fagylalt_recept_fagyi.com.png",
  "/images/ai/szilvas_fahéjjas_fagylalt_recept_fagyi.com.png",
  "/images/ai/meggyés_amarettós_fagylalt_recept_fagyi.com.png",
  "/images/ai/fuszeres_kekszes_karamell_fagylalt_recept_fagyi.com.png",
  "/images/ai/ananaszos_kokuszos_sorbet_recept_fagyi.com.png",
  "/images/ai/pekandios_karamell_fagylalt_recept_fagyi.com.png",
  "/images/ai/fekete_ribizlis_sorbet_recept_fagyi.com.png",
  "/images/ai/mandulakremes_gelato_recept_fagyi.com.png",
  "/images/ai/fügés_balzsamos_fagylalt_recept_fagyi.com.png",
  "/images/ai/chilis_mangos_sorbet_recept_fagyi.com.png",
  "/images/ai/ricottas_mézés_narancs_fagylalt_recept_fagyi.com.png",
  "/images/ai/juharszirupos_dios_fagylalt_recept_fagyi.com.png",
  "/images/ai/sargadinnyes_sorbet_recept_fagyi.com.png",
  // Original flavor images
  "/images/ai/eper.png",
  "/images/ai/csoki.png",
  "/images/ai/vanilia.png",
  "/images/ai/pisztacia.png",
  "/images/ai/mango.png",
  "/images/ai/citrom.png",
  "/images/ai/kokusz.png",
  "/images/ai/mogyoro.png",
  "/images/ai/kave.png",
  "/images/ai/matcha.png",
  "/images/ai/karamell.png",
  "/images/ai/malna.png",
  "/images/ai/afonya.png",
  "/images/ai/oszibarack.png",
  "/images/ai/banan.png",
  "/images/ai/cseresznye.png",
  "/images/ai/levendula.png",
  "/images/ai/dinnye.png",
  "/images/ai/menta.png",
  // Category images
  "/images/ai/cat-klasszikus.png",
  "/images/ai/cat-gelato.png",
  "/images/ai/cat-sorbet.png",
  "/images/ai/cat-parfe.png",
  "/images/ai/cat-granita.png",
  "/images/ai/cat-gyumolcs.png",
  "/images/ai/cat-vegan.png",
  "/images/ai/cat-cukormentes.png",
  "/images/ai/cat-dietas.png",
  "/images/ai/cat-keto.png",
  "/images/ai/cat-cukorbeteg.png",
  "/images/ai/cat-protein.png",
  "/images/ai/cat-gyerekeknek.png",
  "/images/ai/cat-tolcseres.png",
  "/images/ai/cat-sundae.png",
  "/images/ai/cat-premium.png",
  "/images/ai/cat-alkoholos.png",
  "/images/ai/cat-kulonleges.png",
];

// Keyword → specific image (most specific wins, checked in order)
const KEYWORD_IMAGES: Array<{ keys: string[]; path: string }> = [
  // Specific flavors — new descriptive images first
  { keys: ["stracciatella"], path: "/images/ai/stracciatella_gelato_recept_fagyi.com.png" },
  { keys: ["tiramisu"], path: "/images/ai/tiramisu_parfe_recept_fagyi.com.png" },
  { keys: ["matcha", "zöldtea", "green tea", "maccha"], path: "/images/ai/matcha_zoldtea_fagylalt_recept_fagyi.com.png" },
  { keys: ["espresso", "affogato"], path: "/images/ai/espresso_gelato_recept_fagyi.com.png" },
  { keys: ["kávé", "coffee", "kahlua", "kopi"], path: "/images/ai/kafeias_fagylalt_recept_fagyi.com.png" },
  { keys: ["miso", "umami"], path: "/images/ai/misos_karamell_kulonleges_fagylalt_recept_fagyi.com.png" },
  { keys: ["kurkuma", "turmeric", "arany tej", "golden milk"], path: "/images/ai/kurkumas_arany_kulonleges_fagylalt_recept_fagyi.com.png" },
  { keys: ["mochi", "wagashi", "japán", "japan"], path: "/images/ai/mochi_japan_kulonleges_fagylalt_recept_fagyi.com.png" },
  { keys: ["sárkánygyümölcs", "pitaya", "dragon fruit"], path: "/images/ai/pitaya_sarkanygyumolcs_fagylalt_recept_fagyi.com.png" },
  { keys: ["spirulina", "kék spirulina"], path: "/images/ai/spirulina_kek_kulonleges_fagylalt_recept_fagyi.com.png" },
  { keys: ["szén", "aktív szén", "charcoal", "fekete fagylalt"], path: "/images/ai/fekete_szen_kulonleges_fagylalt_recept_fagyi.com.png" },
  { keys: ["ube", "lila yam", "taro"], path: "/images/ai/ube_lila_kulonleges_fagylalt_recept_fagyi.com.png" },
  { keys: ["valrhona", "grand cru", "prémium csoki"], path: "/images/ai/valrhona_csoki_premium_fagylalt_recept_fagyi.com.png" },
  { keys: ["sáfrány", "saffron", "zafferano"], path: "/images/ai/safrannyos_premium_fagylalt_recept_fagyi.com.png" },
  { keys: ["szarvasgomba", "truffle", "tartufo"], path: "/images/ai/szarvasgombas_premium_fagylalt_recept_fagyi.com.png" },
  { keys: ["fekete szezám", "black sesame"], path: "/images/ai/fekete_szezam_japan_fagylalt_recept_fagyi.com.png" },
  { keys: ["szezám", "tahini", "sesame"], path: "/images/ai/fekete_szezam_japan_fagylalt_recept_fagyi.com.png" },
  { keys: ["licsi", "lychee"], path: "/images/ai/licsis_rozsa_fagylalt_recept_fagyi.com.png" },
  { keys: ["rózsa", "rose water", "rose"], path: "/images/ai/rozsa_kardamon_fagylalt_recept_fagyi.com.png" },
  { keys: ["kardamom", "cardamom", "persian", "perzsa"], path: "/images/ai/rozsa_kardamon_fagylalt_recept_fagyi.com.png" },
  { keys: ["levendula", "lavender"], path: "/images/ai/levandulas_mézés_fagylalt_recept_fagyi.com.png" },
  { keys: ["sós karamell", "salted caramel", "fleur de sel", "maldon"], path: "/images/ai/sos_karamell_fagylalt_recept_fagyi.com.png" },
  { keys: ["karamell", "caramel", "dulce", "tejkaramell", "karamellás"], path: "/images/ai/karamelles_fagylalt_recept_fagyi.com.png" },
  { keys: ["toffee", "vajkaramell", "butter toffee"], path: "/images/ai/toffee_vajkaramell_fagylalt_recept_fagyi.com.png" },
  { keys: ["pekándió", "pecan"], path: "/images/ai/pekandios_karamell_fagylalt_recept_fagyi.com.png" },
  { keys: ["menta csoki", "mentolos csoki", "mint choc", "choc mint"], path: "/images/ai/mentas_csokis_fagylalt_recept_fagyi.com.png" },
  { keys: ["menta", "mint", "borsmenta"], path: "/images/ai/mentas_csokis_fagylalt_recept_fagyi.com.png" },
  { keys: ["eper", "szamóca", "strawberry"], path: "/images/ai/epres_fagylalt_recept_fagyi.com.png" },
  { keys: ["málna", "raspberry", "lampone"], path: "/images/ai/malnas_sorbet_recept_fagyi.com.png" },
  { keys: ["meggy", "cseresznye", "cherry", "amarena"], path: "/images/ai/meggyés_amarettós_fagylalt_recept_fagyi.com.png" },
  { keys: ["gránátalma", "pomegranate", "grenadine"], path: "/images/ai/granatalmas_sorbet_recept_fagyi.com.png" },
  { keys: ["hibiszkusz", "hibiscus"], path: "/images/ai/hibiszkuszos_sorbet_recept_fagyi.com.png" },
  { keys: ["fekete ribizli", "ribizli", "currant", "blackcurrant"], path: "/images/ai/fekete_ribizlis_sorbet_recept_fagyi.com.png" },
  { keys: ["erdei gyümölcs", "bogyós", "vegyes bogyó", "mixed berry"], path: "/images/ai/erdei_gyumolcs_fagylalt_recept_fagyi.com.png" },
  { keys: ["áfonya", "blueberry"], path: "/images/ai/afonyás_fagylalt_recept_fagyi.com.png" },
  { keys: ["szeder", "blackberry", "more"], path: "/images/ai/afonyás_fagylalt_recept_fagyi.com.png" },
  { keys: ["őszibarack", "barackos", "sárgabarack", "peach", "pesca"], path: "/images/ai/barackos_fagylalt_recept_fagyi.com.png" },
  { keys: ["mangó", "mango"], path: "/images/ai/mangos_sorbet_recept_fagyi.com.png" },
  { keys: ["passió", "marakuja", "passion fruit"], path: "/images/ai/passios_sorbet_recept_fagyi.com.png" },
  { keys: ["ananász", "pineapple"], path: "/images/ai/ananaszos_kokuszos_sorbet_recept_fagyi.com.png" },
  { keys: ["kókusz", "coconut", "cocco"], path: "/images/ai/kókuszos_vegan_fagylalt_recept_fagyi.com.png" },
  { keys: ["avokádó", "avocado"], path: "/images/ai/avokados_vegan_fagylalt_recept_fagyi.com.png" },
  { keys: ["banán", "banana", "nicecream"], path: "/images/ai/banos_nicecream_vegan_recept_fagyi.com.png" },
  { keys: ["acai", "açaí"], path: "/images/ai/acai_vegan_fagylalt_recept_fagyi.com.png" },
  { keys: ["kesudió", "cashew"], path: "/images/ai/kesudios_vegan_fagylalt_recept_fagyi.com.png" },
  { keys: ["dinnye", "watermelon", "görögdinnye"], path: "/images/ai/gorögdinnyes_granita_recept_fagyi.com.png" },
  { keys: ["sárgadinnye", "cantaloupe", "melon"], path: "/images/ai/sargadinnyes_sorbet_recept_fagyi.com.png" },
  { keys: ["citrom", "lemon", "limone", "lime", "bergamot"], path: "/images/ai/citromos_sorbet_recept_fagyi.com.png" },
  { keys: ["vérnarancs", "blood orange"], path: "/images/ai/vernarancs_sorbet_recept_fagyi.com.png" },
  { keys: ["narancs", "orange", "arancia", "mandarin"], path: "/images/ai/narancsviragas_mézés_fagylalt_recept_fagyi.com.png" },
  { keys: ["bodza", "elderflower"], path: "/images/ai/bodzas_citromos_sorbet_recept_fagyi.com.png" },
  { keys: ["gyömbér", "ginger", "zenzero"], path: "/images/ai/gyömbéres_citromos_sorbet_recept_fagyi.com.png" },
  { keys: ["alma", "apple", "mela"], path: "/images/ai/zoldalma_gyömbér_sorbet_recept_fagyi.com.png" },
  { keys: ["körte", "pear", "pera"], path: "/images/ai/tokaji_kortes_boros_fagylalt_recept_fagyi.com.png" },
  { keys: ["szilva", "plum", "prune"], path: "/images/ai/szilvas_fahéjjas_fagylalt_recept_fagyi.com.png" },
  { keys: ["füge", "fig", "fico"], path: "/images/ai/fügés_balzsamos_fagylalt_recept_fagyi.com.png" },
  { keys: ["dió", "walnut", "dios"], path: "/images/ai/dios_mézés_pralinés_fagylalt_recept_fagyi.com.png" },
  { keys: ["mogyoró", "hazelnut", "nocciola"], path: "/images/ai/mogyoros_fagylalt_recept_fagyi.com.png" },
  { keys: ["pisztácia", "pistachio", "pistacchio"], path: "/images/ai/pisztacial_gelato_recept_fagyi.com.png" },
  { keys: ["mandula", "almond", "amaretto", "marzipan"], path: "/images/ai/mandulakremes_gelato_recept_fagyi.com.png" },
  { keys: ["gesztenye", "chestnut", "marron"], path: "/images/ai/gesztenyés_parfe_recept_fagyi.com.png" },
  { keys: ["méz", "honey", "miele", "mézés"], path: "/images/ai/dios_mézés_pralinés_fagylalt_recept_fagyi.com.png" },
  { keys: ["ricotta", "mascarpone"], path: "/images/ai/ricottas_mézés_narancs_fagylalt_recept_fagyi.com.png" },
  { keys: ["juharszirup", "maple syrup"], path: "/images/ai/juharszirupos_dios_fagylalt_recept_fagyi.com.png" },
  { keys: ["fahéj", "cinnamon", "cannella"], path: "/images/ai/fahejjas_fagylalt_recept_fagyi.com.png" },
  { keys: ["chili", "csipős", "hot pepper"], path: "/images/ai/chilis_mangos_sorbet_recept_fagyi.com.png" },
  { keys: ["cookies", "keksz", "oreo", "biscuit"], path: "/images/ai/sutis_kremem_fagylalt_recept_fagyi.com.png" },
  { keys: ["barnított vaj", "brown butter", "beurre noisette"], path: "/images/ai/barnavajas_fagylalt_recept_fagyi.com.png" },
  { keys: ["vanília", "vanilla", "fior di latte"], path: "/images/ai/vanilias_fagylalt_recept_fagyi.com.png" },
  { keys: ["csoki", "csokoládé", "chocolate", "cioccolato", "kakaó"], path: "/images/ai/csokis_fagylalt_recept_fagyi.com.png" },
  // Alcoholic
  { keys: ["whisky", "whiskey", "bourbon", "scotch"], path: "/images/ai/whiskys_karamell_alkoholos_fagylalt_recept_fagyi.com.png" },
  { keys: ["limoncello", "liqueur", "likőr citrom"], path: "/images/ai/limoncello_sorbet_alkoholos_recept_fagyi.com.png" },
  { keys: ["rum", "pálinka", "grappa", "karib", "caribbean"], path: "/images/ai/rumos_tropusi_alkoholos_fagylalt_recept_fagyi.com.png" },
  { keys: ["pezsgő", "champagne", "prosecco", "sparkling", "bellini"], path: "/images/ai/pezsgos_epres_alkoholos_sorbet_recept_fagyi.com.png" },
  { keys: ["aperol", "campari", "negroni", "aperitif"], path: "/images/ai/aperol_granita_alkoholos_recept_fagyi.com.png" },
  // Parfé
  { keys: ["parfé málna", "málnás parfé", "raspberry parfait"], path: "/images/ai/malnas_rozsa_parfe_recept_fagyi.com.png" },
  { keys: ["parfé csoki", "chocolate parfait", "csokis parfé"], path: "/images/ai/csokolade_parfe_recept_fagyi.com.png" },
  { keys: ["citromos parfé", "lemon parfait"], path: "/images/ai/citromos_parfe_recept_fagyi.com.png" },
  { keys: ["parfé", "parfait"], path: "/images/ai/gesztenyés_parfe_recept_fagyi.com.png" },
  // Granita
  { keys: ["kávé granita", "caffè granita"], path: "/images/ai/kafes_granita_recept_fagyi.com.png" },
  { keys: ["citromos granita", "lemon granita", "bazsalikom granita"], path: "/images/ai/citromos_bazsalikomos_granita_recept_fagyi.com.png" },
  // Keto
  { keys: ["keto csoki", "keto chocolate"], path: "/images/ai/keto_csokis_fagylalt_recept_fagyi.com.png" },
  { keys: ["keto mogyoró", "keto peanut"], path: "/images/ai/keto_mogyorovajas_fagylalt_recept_fagyi.com.png" },
  { keys: ["keto", "ketogén"], path: "/images/ai/keto_kreemsajtos_fagylalt_recept_fagyi.com.png" },
  // Protein & diet
  { keys: ["protein csoki", "chocolate protein"], path: "/images/ai/protein_csokis_fagylalt_recept_fagyi.com.png" },
  { keys: ["protein", "fehérje", "whey", "kazein"], path: "/images/ai/protein_vanilias_fagylalt_recept_fagyi.com.png" },
  { keys: ["skyr", "izlandi"], path: "/images/ai/protein_skyr_fagylalt_recept_fagyi.com.png" },
  { keys: ["cukormentes eper", "sugar free strawberry"], path: "/images/ai/cukormentes_epres_fagylalt_recept_fagyi.com.png" },
  { keys: ["diétás", "görög joghurt", "greek yogurt"], path: "/images/ai/dietas_gorög_joghurtos_fagylalt_recept_fagyi.com.png" },
  { keys: ["cukorbeteg", "diabetikus", "diabetic"], path: "/images/ai/cukorbeteg_almas_fagylalt_recept_fagyi.com.png" },
  { keys: ["cukormentes", "eritrit", "xilitol", "stevia"], path: "/images/ai/cukormentes_epres_fagylalt_recept_fagyi.com.png" },
  // Kids
  { keys: ["szivárvány", "rainbow", "unicorn"], path: "/images/ai/szivarvanyos_gyerek_fagylalt_recept_fagyi.com.png" },
  { keys: ["pálcika", "popsicle", "jégkrém pálcika"], path: "/images/ai/csoki_banán_pálcika_gyerek_recept_fagyi.com.png" },
  { keys: ["szív", "heart", "gyerek", "children", "kids"], path: "/images/ai/epres_sziv_gyerek_fagylalt_recept_fagyi.com.png" },
  // Tölcséres
  { keys: ["arany tölcsér", "csillogó tölcsér", "gold cone"], path: "/images/ai/arany_csillogo_tolcser_recept_fagyi.com.png" },
  { keys: ["fekete tölcsér", "szén tölcsér", "charcoal cone"], path: "/images/ai/fekete_szenes_tolcser_recept_fagyi.com.png" },
  { keys: ["waffle tölcsér", "waffle cone", "gofri tölcsér"], path: "/images/ai/waffle_tolcseres_fagylalt_recept_fagyi.com.png" },
  { keys: ["tölcsér", "cone", "kúp"], path: "/images/ai/waffle_tolcseres_fagylalt_recept_fagyi.com.png" },
  // Sundae
  { keys: ["banana split"], path: "/images/ai/banana_split_sundae_recept_fagyi.com.png" },
  { keys: ["oreo sundae", "kekszes sundae"], path: "/images/ai/oreo_sundae_recept_fagyi.com.png" },
  { keys: ["karamellos sundae", "caramel sundae"], path: "/images/ai/karamellas_pekandios_sundae_recept_fagyi.com.png" },
  { keys: ["hot fudge", "sundae", "melegcsoki"], path: "/images/ai/hot_fudge_sundae_recept_fagyi.com.png" },
  // Gelato specific
  { keys: ["mandulás gelato", "almond gelato"], path: "/images/ai/mandulakremes_gelato_recept_fagyi.com.png" },
  { keys: ["pisztácia gelato"], path: "/images/ai/pisztacial_gelato_recept_fagyi.com.png" },
  { keys: ["gelato"], path: "/images/ai/stracciatella_gelato_recept_fagyi.com.png" },
  // Vegán
  { keys: ["vegán", "vegan", "növényi"], path: "/images/ai/kókuszos_vegan_fagylalt_recept_fagyi.com.png" },
  // Prémium
  { keys: ["prémium", "luxury", "luxus"], path: "/images/ai/safrannyos_premium_fagylalt_recept_fagyi.com.png" },
];

export function getRecipeImage(recipe: Recipe): string {
  const combined = (recipe.title + " " + recipe.keywords.join(" ") + " " + recipe.description).toLowerCase();

  // Keyword-based specific match (most specific first)
  for (const entry of KEYWORD_IMAGES) {
    if (entry.keys.some((k) => combined.includes(k.toLowerCase()))) {
      return entry.path;
    }
  }

  // No keyword match: use a deterministic rotation through all images
  // Offset by category so same-category recipes spread across different images
  const categoryOffset: Record<string, number> = {
    "Klasszikus Fagylalt": 0, "Gelato": 13, "Sorbet": 26, "Parfé": 39,
    "Granita": 52, "Gyümölcs": 65, "Vegán": 78, "Cukormentes": 4,
    "Diétás": 17, "Keto": 30, "Cukorbeteg": 43, "Protein": 56,
    "Gyerekeknek": 69, "Tölcséres": 82, "Sundae": 7, "Prémium": 20,
    "Alkoholos": 33, "Különleges": 46,
  };
  const offset = categoryOffset[recipe.category] ?? 0;
  const idx = (recipe.id + offset) % ALL_RECIPE_IMAGES.length;
  return ALL_RECIPE_IMAGES[idx];
}

export function getFlavorInfo(recipe: Recipe): FlavorInfo {
  const combined = (recipe.title + " " + recipe.keywords.join(" ")).toLowerCase();

  if (combined.includes("eper") || combined.includes("szamóca") || combined.includes("strawberry"))
    return { ingredientEmoji: "🍓", gradient: "from-pink-200 via-rose-100 to-pink-50", scoopColor: "#f9a8d4", scoopColor2: "#fecdd3" };
  if (combined.includes("málna") || combined.includes("raspberry") || combined.includes("lampone"))
    return { ingredientEmoji: "🍇", gradient: "from-fuchsia-200 via-pink-100 to-rose-50", scoopColor: "#e879f9", scoopColor2: "#f0abfc" };
  if (combined.includes("csoki") || combined.includes("csokoládé") || combined.includes("chocolate") || combined.includes("cioccolato"))
    return { ingredientEmoji: "🍫", gradient: "from-amber-900/20 via-orange-100 to-amber-50", scoopColor: "#92400e", scoopColor2: "#b45309" };
  if (combined.includes("vanília") || combined.includes("vanilla") || combined.includes("fior di latte"))
    return { ingredientEmoji: "🌿", gradient: "from-yellow-100 via-amber-50 to-yellow-50", scoopColor: "#fef3c7", scoopColor2: "#fde68a" };
  if (combined.includes("pisztácia") || combined.includes("pistachio") || combined.includes("pistacchio"))
    return { ingredientEmoji: "🥜", gradient: "from-green-200 via-emerald-100 to-green-50", scoopColor: "#86efac", scoopColor2: "#4ade80" };
  if (combined.includes("mangó") || combined.includes("mango"))
    return { ingredientEmoji: "🥭", gradient: "from-orange-200 via-amber-100 to-yellow-50", scoopColor: "#fb923c", scoopColor2: "#fdba74" };
  if (combined.includes("citrom") || combined.includes("lemon") || combined.includes("limone") || combined.includes("lime"))
    return { ingredientEmoji: "🍋", gradient: "from-yellow-200 via-lime-100 to-yellow-50", scoopColor: "#fef08a", scoopColor2: "#fde047" };
  if (combined.includes("kókusz") || combined.includes("coconut") || combined.includes("cocco"))
    return { ingredientEmoji: "🥥", gradient: "from-sky-100 via-blue-50 to-cyan-50", scoopColor: "#e0f2fe", scoopColor2: "#bae6fd" };
  if (combined.includes("banán") || combined.includes("banana"))
    return { ingredientEmoji: "🍌", gradient: "from-yellow-200 via-yellow-100 to-amber-50", scoopColor: "#fef08a", scoopColor2: "#fde047" };
  if (combined.includes("ananász") || combined.includes("pineapple") || combined.includes("ananas"))
    return { ingredientEmoji: "🍍", gradient: "from-yellow-300 via-lime-100 to-green-50", scoopColor: "#fde047", scoopColor2: "#a3e635" };
  if (combined.includes("őszibarack") || combined.includes("barackos") || combined.includes("sárgabarack") || combined.includes("peach"))
    return { ingredientEmoji: "🍑", gradient: "from-orange-100 via-amber-50 to-orange-50", scoopColor: "#fed7aa", scoopColor2: "#fdba74" };
  if (combined.includes("alma") || combined.includes("apple"))
    return { ingredientEmoji: "🍎", gradient: "from-red-100 via-rose-50 to-pink-50", scoopColor: "#fca5a5", scoopColor2: "#f87171" };
  if (combined.includes("körte") || combined.includes("pear") || combined.includes("pera"))
    return { ingredientEmoji: "🍐", gradient: "from-lime-200 via-green-100 to-emerald-50", scoopColor: "#bbf7d0", scoopColor2: "#86efac" };
  if (combined.includes("szeder") || combined.includes("blackberry") || combined.includes("more"))
    return { ingredientEmoji: "🫐", gradient: "from-violet-200 via-purple-100 to-indigo-50", scoopColor: "#c4b5fd", scoopColor2: "#a78bfa" };
  if (combined.includes("áfonya") || combined.includes("blueberry"))
    return { ingredientEmoji: "🫐", gradient: "from-blue-200 via-indigo-100 to-blue-50", scoopColor: "#93c5fd", scoopColor2: "#60a5fa" };
  if (combined.includes("ribizli") || combined.includes("currant"))
    return { ingredientEmoji: "🍒", gradient: "from-red-200 via-rose-100 to-pink-50", scoopColor: "#fca5a5", scoopColor2: "#f87171" };
  if (combined.includes("dinnye") || combined.includes("watermelon") || combined.includes("melon"))
    return { ingredientEmoji: "🍉", gradient: "from-red-100 via-green-50 to-emerald-50", scoopColor: "#fca5a5", scoopColor2: "#bbf7d0" };
  if (combined.includes("gesztenye") || combined.includes("chestnut") || combined.includes("marron"))
    return { ingredientEmoji: "🌰", gradient: "from-amber-200 via-orange-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#b45309" };
  if (combined.includes("dió") || combined.includes("walnut") || combined.includes("mogyoró") || combined.includes("hazelnut") || combined.includes("nocciola"))
    return { ingredientEmoji: "🥜", gradient: "from-amber-200 via-yellow-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#fbbf24" };
  if (combined.includes("kávé") || combined.includes("espresso") || combined.includes("coffee") || combined.includes("tiramisu") || combined.includes("kahlua"))
    return { ingredientEmoji: "☕", gradient: "from-amber-900/20 via-stone-100 to-amber-50", scoopColor: "#78350f", scoopColor2: "#92400e" };
  if (combined.includes("matcha") || combined.includes("zöldtea") || combined.includes("green tea"))
    return { ingredientEmoji: "🍵", gradient: "from-green-300 via-emerald-100 to-green-50", scoopColor: "#4ade80", scoopColor2: "#86efac" };
  if (combined.includes("levendula") || combined.includes("lavender"))
    return { ingredientEmoji: "💜", gradient: "from-violet-200 via-purple-100 to-violet-50", scoopColor: "#c4b5fd", scoopColor2: "#ddd6fe" };
  if (combined.includes("rózsa") || combined.includes("rose"))
    return { ingredientEmoji: "🌹", gradient: "from-rose-200 via-pink-100 to-rose-50", scoopColor: "#fda4af", scoopColor2: "#fecdd3" };
  if (combined.includes("méz") || combined.includes("honey") || combined.includes("miele"))
    return { ingredientEmoji: "🍯", gradient: "from-yellow-200 via-amber-100 to-yellow-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("sütőtök") || combined.includes("pumpkin"))
    return { ingredientEmoji: "🎃", gradient: "from-orange-200 via-amber-100 to-orange-50", scoopColor: "#fb923c", scoopColor2: "#fdba74" };
  if (combined.includes("fahéj") || combined.includes("cinnamon") || combined.includes("cannella"))
    return { ingredientEmoji: "🍂", gradient: "from-orange-200 via-amber-100 to-yellow-50", scoopColor: "#d97706", scoopColor2: "#f59e0b" };
  if (combined.includes("passió") || combined.includes("marakuja") || combined.includes("passion"))
    return { ingredientEmoji: "🌺", gradient: "from-orange-200 via-yellow-100 to-amber-50", scoopColor: "#fb923c", scoopColor2: "#fbbf24" };
  if (combined.includes("rum") || combined.includes("whisky") || combined.includes("bourbon") || combined.includes("alkohol") || combined.includes("pálinka") || combined.includes("limoncello"))
    return { ingredientEmoji: "🥃", gradient: "from-amber-200 via-orange-100 to-amber-50", scoopColor: "#b45309", scoopColor2: "#d97706" };
  if (combined.includes("hibiszkusz") || combined.includes("hibiscus"))
    return { ingredientEmoji: "🌸", gradient: "from-rose-200 via-pink-100 to-fuchsia-50", scoopColor: "#fb7185", scoopColor2: "#f43f5e" };
  if (combined.includes("szilva") || combined.includes("plum"))
    return { ingredientEmoji: "🍇", gradient: "from-purple-200 via-violet-100 to-purple-50", scoopColor: "#a855f7", scoopColor2: "#c084fc" };
  if (combined.includes("füge") || combined.includes("fig") || combined.includes("fico"))
    return { ingredientEmoji: "🍈", gradient: "from-purple-100 via-violet-50 to-pink-50", scoopColor: "#d8b4fe", scoopColor2: "#e9d5ff" };
  if (combined.includes("narancs") || combined.includes("orange") || combined.includes("arancia") || combined.includes("mandarin"))
    return { ingredientEmoji: "🍊", gradient: "from-orange-200 via-amber-100 to-orange-50", scoopColor: "#fb923c", scoopColor2: "#fed7aa" };
  if (combined.includes("avokádó") || combined.includes("avocado"))
    return { ingredientEmoji: "🥑", gradient: "from-green-200 via-lime-100 to-emerald-50", scoopColor: "#4ade80", scoopColor2: "#86efac" };
  if (combined.includes("cseresznye") || combined.includes("cherry"))
    return { ingredientEmoji: "🍒", gradient: "from-red-200 via-rose-100 to-pink-50", scoopColor: "#ef4444", scoopColor2: "#f87171" };
  if (combined.includes("meggy"))
    return { ingredientEmoji: "🍒", gradient: "from-red-300 via-red-100 to-rose-50", scoopColor: "#dc2626", scoopColor2: "#ef4444" };
  if (combined.includes("karamell") || combined.includes("caramel") || combined.includes("tejkaramell") || combined.includes("dulce"))
    return { ingredientEmoji: "🍮", gradient: "from-amber-200 via-yellow-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#fbbf24" };
  if (combined.includes("mák") || combined.includes("poppy"))
    return { ingredientEmoji: "🌸", gradient: "from-slate-200 via-gray-100 to-slate-50", scoopColor: "#94a3b8", scoopColor2: "#cbd5e1" };
  if (combined.includes("túró") || combined.includes("ricotta") || combined.includes("mascarpone"))
    return { ingredientEmoji: "🧀", gradient: "from-yellow-100 via-amber-50 to-yellow-50", scoopColor: "#fef9c3", scoopColor2: "#fef3c7" };
  if (combined.includes("sáfrány") || combined.includes("saffron") || combined.includes("zafferano"))
    return { ingredientEmoji: "🌼", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("gyömbér") || combined.includes("ginger") || combined.includes("zenzero"))
    return { ingredientEmoji: "🫚", gradient: "from-amber-100 via-yellow-50 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("szezám") || combined.includes("sesame") || combined.includes("tahini"))
    return { ingredientEmoji: "🌾", gradient: "from-slate-200 via-stone-100 to-gray-50", scoopColor: "#44403c", scoopColor2: "#78716c" };
  if (combined.includes("bodza") || combined.includes("elderflower"))
    return { ingredientEmoji: "🌸", gradient: "from-violet-100 via-purple-50 to-pink-50", scoopColor: "#d8b4fe", scoopColor2: "#e9d5ff" };
  if (combined.includes("protein") || combined.includes("fehérje"))
    return { ingredientEmoji: "💪", gradient: "from-blue-200 via-indigo-100 to-sky-50", scoopColor: "#60a5fa", scoopColor2: "#93c5fd" };
  if (combined.includes("keto"))
    return { ingredientEmoji: "⚡", gradient: "from-green-200 via-teal-100 to-cyan-50", scoopColor: "#2dd4bf", scoopColor2: "#5eead4" };
  if (combined.includes("vegán") || combined.includes("vegan"))
    return { ingredientEmoji: "🌱", gradient: "from-emerald-200 via-green-100 to-teal-50", scoopColor: "#34d399", scoopColor2: "#6ee7b7" };
  if (combined.includes("diétás"))
    return { ingredientEmoji: "🥗", gradient: "from-lime-200 via-green-100 to-emerald-50", scoopColor: "#a3e635", scoopColor2: "#d9f99d" };
  if (combined.includes("cukorbeteg") || combined.includes("cukormentes"))
    return { ingredientEmoji: "💙", gradient: "from-sky-200 via-blue-100 to-cyan-50", scoopColor: "#38bdf8", scoopColor2: "#7dd3fc" };
  if (combined.includes("gyerek") || combined.includes("unicorn") || combined.includes("szivárvány"))
    return { ingredientEmoji: "🦄", gradient: "from-pink-200 via-purple-100 to-blue-50", scoopColor: "#f0abfc", scoopColor2: "#c4b5fd" };
  if (combined.includes("gelato"))
    return { ingredientEmoji: "🇮🇹", gradient: "from-green-100 via-white to-red-100", scoopColor: "#86efac", scoopColor2: "#fca5a5" };
  if (combined.includes("prémium") || combined.includes("luxus") || combined.includes("arany"))
    return { ingredientEmoji: "✨", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#f59e0b" };
  if (combined.includes("sorbet") || combined.includes("granita"))
    return { ingredientEmoji: "🧊", gradient: "from-sky-200 via-blue-100 to-cyan-50", scoopColor: "#7dd3fc", scoopColor2: "#bae6fd" };
  if (combined.includes("sundae") || combined.includes("parfé") || combined.includes("parfait"))
    return { ingredientEmoji: "🍨", gradient: "from-amber-100 via-yellow-50 to-pink-50", scoopColor: "#fde68a", scoopColor2: "#fda4af" };

  return { ingredientEmoji: "🍦", gradient: "from-pink-100 via-amber-50 to-yellow-50", scoopColor: "#fde68a", scoopColor2: "#fecdd3" };
}
