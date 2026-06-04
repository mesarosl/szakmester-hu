import type { Recipe } from "@/lib/data";

export type FlavorInfo = {
  ingredientEmoji: string;
  gradient: string;
  scoopColor: string;
  scoopColor2?: string;
};

const BASE = "/images/fagylalt_receptek_jegkrem_fagyi";

// All available unique AI images — SEO-optimized filenames
const ALL_RECIPE_IMAGES: string[] = [
  `${BASE}/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/karamellesfagyi_jegkremkaramellebol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/kavesfagyi_espresso_jegkremkavebol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/mentascsokisfagyi_jegkremmentabol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/mogyorosfagyi_jegkremmogyorobol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/kekszeskremfagyi_jegkremkekszebol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/toffeefagyi_vajkaramell_jegkremtoffeebol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/barnavajasfagyi_jegkrembarnavajabol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/fahejjasfagyi_jegkremfahejbol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/vernancssorbet_fagyi_jegkremvernarancsbol_sorbet_hideg_desszert_fagyi.com.png`,
  `${BASE}/malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/mangosfagyi_jegkremmangossorbet_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/passiogyumolcsfagyi_jegkrempassiobol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/citromosfagyi_jegkremcitrombol_sorbet_hideg_desszert_fagyi.com.png`,
  `${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png`,
  `${BASE}/tiramisugelato_olaszfagyi_jegkremtiramisubol_gelato_fagyi.com.png`,
  `${BASE}/stracciatellafagyi_olaszgelato_jegkremstracciatella_gelato_fagyi.com.png`,
  `${BASE}/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.png`,
  `${BASE}/dinnyesgranita_fagyi_jegkremdinnyebol_granita_hideg_desszert_fagyi.com.png`,
  `${BASE}/epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/barackos_fagyi_jegkrembarackbol_szilvabarack_hideg_desszert_fagyi.com.png`,
  `${BASE}/cseresznyesfagyi_jegkremcseresznyebol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/afonyasfagyi_jegkremafonyabol_fagyi_hideg_desszert_fagyi.com.png`,
  `${BASE}/kokuszertagyi_veganjegkrem_kokuszbol_vegan_hideg_desszert_fagyi.com.png`,
  `${BASE}/avokadofagyi_veganjegkrem_avokadobol_vegan_hideg_desszert_fagyi.com.png`,
  `${BASE}/bananicecream_veganjegkrem_bananbol_nicecream_hideg_desszert_fagyi.com.png`,
  `${BASE}/acaifagyi_veganjegkrem_acaibol_superfood_hideg_desszert_fagyi.com.png`,
  `${BASE}/kesudiofagyi_veganjegkrem_kesudiobol_vegan_hideg_desszert_fagyi.com.png`,
  `${BASE}/erdeigyumolcsfagyi_jegkrmerdeibogyo_begyos_hideg_desszert_fagyi.com.png`,
  `${BASE}/szarvasgombasfagyi_premiumjegkrem_szarvasgomba_luxus_desszert_fagyi.com.png`,
  `${BASE}/safranyfagyi_premiumjegkrem_safranyszal_perzsa_luxus_fagyi.com.png`,
  `${BASE}/valrhonafagyi_premiumjegkrem_valrhonacsokolade_luxus_fagyi.com.png`,
  `${BASE}/ubefagyi_lilajegkrem_ubeyam_kulonleges_hideg_desszert_fagyi.com.png`,
  `${BASE}/feketefagyi_aktivszenes_jegkrem_kulonleges_fekete_desszert_fagyi.com.png`,
  `${BASE}/spirulinafagyi_kekjegkrem_spirulina_kulonleges_kek_desszert_fagyi.com.png`,
  `${BASE}/pitayafagyi_sarkanygyumolcs_jegkrem_tropikus_hideg_desszert_fagyi.com.png`,
  `${BASE}/mochifagyi_japanjegkrem_mochi_japan_hideg_desszert_fagyi.com.png`,
  `${BASE}/kurkumasfagyi_aranyjegkrem_kurkuma_superfood_hideg_desszert_fagyi.com.png`,
  `${BASE}/misosfagyi_japankaramell_jegkremmiso_japan_hideg_desszert_fagyi.com.png`,
  `${BASE}/whiskysfagyi_alkoholosjegkrem_whiskykaramell_felnott_desszert_fagyi.com.png`,
  `${BASE}/pezsgossorbet_fagyi_alkoholosjegkrem_pezsgoepersorbet_felnott_fagyi.com.png`,
  `${BASE}/limoncellofagyi_alkoholossorbet_limoncello_olasz_hideg_fagyi.com.png`,
  `${BASE}/rumosfagyi_alkoholosjegkrem_rum_tropikus_hideg_desszert_fagyi.com.png`,
  `${BASE}/csokoladeparfe_fagyi_jegkremcsokoladebol_parfe_hideg_desszert_fagyi.com.png`,
  `${BASE}/malnas_rozsaparfe_fagyi_jegkremmalnabol_parfe_hideg_desszert_fagyi.com.png`,
  `${BASE}/gesztenyesparfe_fagyi_jegkremgesztenyebol_parfe_hideg_desszert_fagyi.com.png`,
  `${BASE}/tiramisuparfe_fagyi_jegkremtiramisubol_kave_parfe_fagyi.com.png`,
  `${BASE}/citromosparfe_fagyi_jegkremcitrombol_parfe_hideg_desszert_fagyi.com.png`,
  `${BASE}/aperolgranita_fagyi_alkoholosgranita_aperol_olasz_hideg_fagyi.com.png`,
  `${BASE}/ketokremsajtosfagyi_ketojegkrem_szenhidrátmentes_keto_desszert_fagyi.com.png`,
  `${BASE}/ketocsokisfagyi_ketojegkrem_ketocsoki_szenhidratmentes_fagyi.com.png`,
  `${BASE}/ketomgyorovajas_fagyi_ketojegkrem_mogyorovaj_keto_fagyi.com.png`,
  `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png`,
  `${BASE}/proteincsokisfagyi_feherjesjegkrem_protein_csoki_sport_fagyi.com.png`,
  `${BASE}/proteinvanilias_fagyi_feherjesjegkrem_protein_vanilia_sport_fagyi.com.png`,
  `${BASE}/dietas_gorogjoghurt_fagyi_jegkremjoghurtbol_dietás_hideg_desszert_fagyi.com.png`,
  `${BASE}/cukorbetegalmas_fagyi_diabetikus_jegkrem_almas_diabet_desszert_fagyi.com.png`,
  `${BASE}/dietascitromos_joghurtfagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
  `${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png`,
  `${BASE}/levendulasmézisfagyi_jegkremlevendulabol_levendula_hideg_desszert_fagyi.com.png`,
  `${BASE}/rozsasfagyi_jegkremrozsabol_rozsavizkardamon_hideg_desszert_fagyi.com.png`,
  `${BASE}/soskaramellfagyi_jegkremsooskaramellebol_salted_caramel_desszert_fagyi.com.png`,
  `${BASE}/fekete_szezamfagyi_japanjegkrem_szezam_japan_hideg_desszert_fagyi.com.png`,
  `${BASE}/matchafagyi_zoldteajegkrem_matcha_japan_hideg_desszert_fagyi.com.png`,
  `${BASE}/licsirosafagyi_jegkremlichibol_licsi_tropikas_hideg_desszert_fagyi.com.png`,
  `${BASE}/diosmezespralinas_fagyi_jegkremDiobol_mez_dio_praline_fagyi.com.png`,
  `${BASE}/pisztaciaFugegelato_fagyi_olasz_jegkrem_pisztacia_fuge_fagyi.com.png`,
  `${BASE}/granatalmasfagyi_jegkremgranatalmabol_sorbet_hideg_desszert_fagyi.com.png`,
  `${BASE}/gyomberescitromosfagyi_jegkremgyomberbol_citrom_sorbet_fagyi.com.png`,
  `${BASE}/szivarvanyosfagyi_gyerekjegkrem_szivarvany_gyerek_hideg_desszert_fagyi.com.png`,
  `${BASE}/csokibananpalcika_fagyi_gyerekjegkrem_csokolade_banan_palcika_fagyi.com.png`,
  `${BASE}/epresSzivfagyi_gyerekjegkrem_epersziv_gyerek_hideg_desszert_fagyi.com.png`,
  `${BASE}/waffletolcser_fagyi_tolcsersjegkrem_waffle_fagylalt_tolcser_fagyi.com.png`,
  `${BASE}/feketetolcser_fagyi_szenes_jegkrem_kulonleges_tolcser_fagyi.com.png`,
  `${BASE}/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.png`,
  `${BASE}/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.png`,
  `${BASE}/bananasplit_fagyi_jegkrem_banan_sundae_hideg_desszert_fagyi.com.png`,
  `${BASE}/oreosundae_fagyi_jegkrem_oreo_keksz_sundae_hideg_desszert_fagyi.com.png`,
  `${BASE}/karamellaspekan_fagyi_jegkrem_karamell_pekan_sundae_fagyi.com.png`,
  `${BASE}/hibiszkuszfagyi_jegkremhibiszkuszbol_sorbet_hideg_desszert_fagyi.com.png`,
  `${BASE}/bodzacitromos_fagyi_jegkrembodzabol_bodza_citrom_sorbet_fagyi.com.png`,
  `${BASE}/zoldalmagyomberfagyi_jegkremalmagyomberbol_sorbet_hideg_desszert_fagyi.com.png`,
  `${BASE}/kavesgranita_fagyi_jegkremkavebol_sziciliai_granita_fagyi.com.png`,
  `${BASE}/citromsbazsalikomgranita_fagyi_jegkrem_citrom_bazsalikom_granita_fagyi.com.png`,
  `${BASE}/tokajikortesfagyi_boros_jegkrem_tokaji_korte_bor_fagyi.com.png`,
  `${BASE}/pisztaciaMezes_gorogfagyi_jegkrempisztaciabol_mez_gorog_fagyi.com.png`,
  `${BASE}/narancsviragos_mezesfagyi_jegkremnarancsviragsbol_mez_fagyi.com.png`,
  `${BASE}/szilvasfahejjasfagyi_jegkremszilvabol_szilva_fahej_hideg_desszert_fagyi.com.png`,
  `${BASE}/meggyesamarettofagyi_jegkremmeggybol_meggy_amaretto_fagyi.com.png`,
  `${BASE}/fuszerskekszes_karamellfagyi_jegkremkekszebol_fahejkeksz_fagyi.com.png`,
  `${BASE}/ananaszkokusz_sorbet_fagyi_jegkrem_ananasz_kokusz_tropikus_fagyi.com.png`,
  `${BASE}/pekandios_karamellfagyi_jegkrempekanbol_pekan_karamell_fagyi.com.png`,
  `${BASE}/feketeribizli_sorbet_fagyi_jegkremribizlibol_ribizli_sorbet_fagyi.com.png`,
  `${BASE}/mandulakremes_gelato_fagyi_olasz_jegkrem_mandula_gelato_fagyi.com.png`,
  `${BASE}/fugesbalzsamos_fagyi_jegkremfugebol_fuge_balzsam_fagyi.com.png`,
  `${BASE}/chilimangos_sorbet_fagyi_jegkremmangobol_csipis_mango_sorbet_fagyi.com.png`,
  `${BASE}/ricottamezes_narancs_fagyi_jegkremricottabol_narancs_fagyi.com.png`,
  `${BASE}/juharszirupdios_fagyi_jegkremjuharbol_juharszirup_dio_fagyi.com.png`,
  `${BASE}/sargadinnyesorbet_fagyi_jegkremsargadinnyebol_sargadinnye_sorbet_fagyi.com.png`,
  // Original flavor images (new names)
  `${BASE}/epres_jegkrem_gyumolcsfagylalt_eperszemu_hideg_desszert_fagyi.com.png`,
  `${BASE}/csokolade_jegkrem_csokifagylalt_etcsokolade_hideg_desszert_fagyi.com.png`,
  `${BASE}/vanilia_jegkrem_vaniliasfagylalt_bourbon_hideg_desszert_fagyi.com.png`,
  `${BASE}/pisztacia_jegkrem_pisztaciasfagylalt_olasz_hideg_desszert_fagyi.com.png`,
  `${BASE}/mango_jegkrem_mangofagylalt_tropikus_hideg_desszert_fagyi.com.png`,
  `${BASE}/citromos_jegkrem_citromfagylalt_frissito_hideg_desszert_fagyi.com.png`,
  `${BASE}/kokusz_jegkrem_kokuszfagylalt_tropikas_hideg_desszert_fagyi.com.png`,
  `${BASE}/mogyoro_jegkrem_mogyorosfagylalt_olasz_hideg_desszert_fagyi.com.png`,
  `${BASE}/kaves_jegkrem_kavesfagylalt_espresso_hideg_desszert_fagyi.com.png`,
  `${BASE}/matcha_jegkrem_matchafagylalt_japan_hideg_desszert_fagyi.com.png`,
  `${BASE}/karamell_jegkrem_karamellfagylalt_sosskaramell_hideg_desszert_fagyi.com.png`,
  `${BASE}/malna_jegkrem_malnasfagylalt_frissito_hideg_desszert_fagyi.com.png`,
  `${BASE}/afonya_jegkrem_afonyasfagylalt_erdei_hideg_desszert_fagyi.com.png`,
  `${BASE}/oszibarack_jegkrem_barackfagylalt_nyer_hideg_desszert_fagyi.com.png`,
  `${BASE}/banan_jegkrem_bananfagylalt_tropikas_hideg_desszert_fagyi.com.png`,
  `${BASE}/cseresznye_jegkrem_cseresznyefagylalt_meggy_hideg_desszert_fagyi.com.png`,
  `${BASE}/levendula_jegkrem_levandulas_fagylalt_provence_hideg_desszert_fagyi.com.png`,
  `${BASE}/dinnye_jegkrem_gorögdinnye_fagylalt_nyari_hideg_desszert_fagyi.com.png`,
  `${BASE}/menta_jegkrem_mentasfagylalt_frissito_hideg_desszert_fagyi.com.png`,
  // Category images (new names)
  `${BASE}/klasszikus_fagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.png`,
  `${BASE}/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.png`,
  `${BASE}/sorbet_gyumolcsfagylalt_jegkrem_huto_hideg_desszert_fagyi.com.png`,
  `${BASE}/parfe_fagyasztottdesszert_jegkrem_elegans_hideg_fagyi.com.png`,
  `${BASE}/granita_sziciliai_jegkrem_jeges_hideg_desszert_fagyi.com.png`,
  `${BASE}/gyumolcsfagylalt_friss_jegkrem_natur_hideg_desszert_fagyi.com.png`,
  `${BASE}/veganfagylalt_novenyialapu_jegkrem_egeszseg_hideg_desszert_fagyi.com.png`,
  `${BASE}/cukormentesfagylalt_jegkrem_eritrit_hideg_desszert_fagyi.com.png`,
  `${BASE}/dietas_fagylalt_jegkrem_keves_kaloria_hideg_desszert_fagyi.com.png`,
  `${BASE}/keto_fagylalt_jegkrem_szenhidratmentes_hideg_desszert_fagyi.com.png`,
  `${BASE}/cukorbeteg_fagylalt_diabetikus_jegkrem_hideg_desszert_fagyi.com.png`,
  `${BASE}/protein_fagylalt_feherjes_jegkrem_sport_hideg_desszert_fagyi.com.png`,
  `${BASE}/gyerek_fagylalt_jegkrem_szines_fun_hideg_desszert_fagyi.com.png`,
  `${BASE}/tolcseres_fagylalt_jegkrem_waffle_hideg_desszert_fagyi.com.png`,
  `${BASE}/sundae_fagylalt_jegkrem_ontettel_hideg_desszert_fagyi.com.png`,
  `${BASE}/premium_fagylalt_luxusjegkrem_gurme_hideg_desszert_fagyi.com.png`,
  `${BASE}/alkoholos_fagylalt_jegkrem_felnott_hideg_desszert_fagyi.com.png`,
  `${BASE}/kulonleges_fagylalt_jegkrem_egzotikus_hideg_desszert_fagyi.com.png`,
];

// Keyword → specific image (most specific wins, checked in order)
const KEYWORD_IMAGES: Array<{ keys: string[]; path: string }> = [
  { keys: ["stracciatella"], path: `${BASE}/stracciatellafagyi_olaszgelato_jegkremstracciatella_gelato_fagyi.com.png` },
  { keys: ["tiramisu"], path: `${BASE}/tiramisugelato_olaszfagyi_jegkremtiramisubol_gelato_fagyi.com.png` },
  { keys: ["matcha", "zöldtea", "green tea", "maccha"], path: `${BASE}/matchafagyi_zoldteajegkrem_matcha_japan_hideg_desszert_fagyi.com.png` },
  { keys: ["espresso", "affogato"], path: `${BASE}/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.png` },
  { keys: ["kávé", "coffee", "kahlua", "kopi"], path: `${BASE}/kavesfagyi_espresso_jegkremkavebol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["miso", "umami"], path: `${BASE}/misosfagyi_japankaramell_jegkremmiso_japan_hideg_desszert_fagyi.com.png` },
  { keys: ["kurkuma", "turmeric", "arany tej", "golden milk"], path: `${BASE}/kurkumasfagyi_aranyjegkrem_kurkuma_superfood_hideg_desszert_fagyi.com.png` },
  { keys: ["mochi", "wagashi", "japán", "japan"], path: `${BASE}/mochifagyi_japanjegkrem_mochi_japan_hideg_desszert_fagyi.com.png` },
  { keys: ["sárkánygyümölcs", "pitaya", "dragon fruit"], path: `${BASE}/pitayafagyi_sarkanygyumolcs_jegkrem_tropikus_hideg_desszert_fagyi.com.png` },
  { keys: ["spirulina", "kék spirulina"], path: `${BASE}/spirulinafagyi_kekjegkrem_spirulina_kulonleges_kek_desszert_fagyi.com.png` },
  { keys: ["szén", "aktív szén", "charcoal", "fekete fagylalt"], path: `${BASE}/feketefagyi_aktivszenes_jegkrem_kulonleges_fekete_desszert_fagyi.com.png` },
  { keys: ["ube", "lila yam", "taro"], path: `${BASE}/ubefagyi_lilajegkrem_ubeyam_kulonleges_hideg_desszert_fagyi.com.png` },
  { keys: ["valrhona", "grand cru", "prémium csoki"], path: `${BASE}/valrhonafagyi_premiumjegkrem_valrhonacsokolade_luxus_fagyi.com.png` },
  { keys: ["sáfrány", "saffron", "zafferano"], path: `${BASE}/safranyfagyi_premiumjegkrem_safranyszal_perzsa_luxus_fagyi.com.png` },
  { keys: ["szarvasgomba", "truffle", "tartufo"], path: `${BASE}/szarvasgombasfagyi_premiumjegkrem_szarvasgomba_luxus_desszert_fagyi.com.png` },
  { keys: ["fekete szezám", "black sesame"], path: `${BASE}/fekete_szezamfagyi_japanjegkrem_szezam_japan_hideg_desszert_fagyi.com.png` },
  { keys: ["szezám", "tahini", "sesame"], path: `${BASE}/fekete_szezamfagyi_japanjegkrem_szezam_japan_hideg_desszert_fagyi.com.png` },
  { keys: ["licsi", "lychee"], path: `${BASE}/licsirosafagyi_jegkremlichibol_licsi_tropikas_hideg_desszert_fagyi.com.png` },
  { keys: ["rózsa", "rose water", "rose"], path: `${BASE}/rozsasfagyi_jegkremrozsabol_rozsavizkardamon_hideg_desszert_fagyi.com.png` },
  { keys: ["kardamom", "cardamom", "persian", "perzsa"], path: `${BASE}/rozsasfagyi_jegkremrozsabol_rozsavizkardamon_hideg_desszert_fagyi.com.png` },
  { keys: ["levendula", "lavender"], path: `${BASE}/levendulasmézisfagyi_jegkremlevendulabol_levendula_hideg_desszert_fagyi.com.png` },
  { keys: ["sós karamell", "salted caramel", "fleur de sel", "maldon"], path: `${BASE}/soskaramellfagyi_jegkremsooskaramellebol_salted_caramel_desszert_fagyi.com.png` },
  { keys: ["karamell", "caramel", "dulce", "tejkaramell", "karamellás"], path: `${BASE}/karamellesfagyi_jegkremkaramellebol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["toffee", "vajkaramell", "butter toffee"], path: `${BASE}/toffeefagyi_vajkaramell_jegkremtoffeebol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["pekándió", "pecan"], path: `${BASE}/pekandios_karamellfagyi_jegkrempekanbol_pekan_karamell_fagyi.com.png` },
  { keys: ["menta csoki", "mentolos csoki", "mint choc", "choc mint"], path: `${BASE}/mentascsokisfagyi_jegkremmentabol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["menta", "mint", "borsmenta"], path: `${BASE}/mentascsokisfagyi_jegkremmentabol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["eper", "szamóca", "strawberry"], path: `${BASE}/epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["málna", "raspberry", "lampone"], path: `${BASE}/malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["meggy", "cseresznye", "cherry", "amarena"], path: `${BASE}/meggyesamarettofagyi_jegkremmeggybol_meggy_amaretto_fagyi.com.png` },
  { keys: ["gránátalma", "pomegranate", "grenadine"], path: `${BASE}/granatalmasfagyi_jegkremgranatalmabol_sorbet_hideg_desszert_fagyi.com.png` },
  { keys: ["hibiszkusz", "hibiscus"], path: `${BASE}/hibiszkuszfagyi_jegkremhibiszkuszbol_sorbet_hideg_desszert_fagyi.com.png` },
  { keys: ["fekete ribizli", "ribizli", "currant", "blackcurrant"], path: `${BASE}/feketeribizli_sorbet_fagyi_jegkremribizlibol_ribizli_sorbet_fagyi.com.png` },
  { keys: ["erdei gyümölcs", "bogyós", "vegyes bogyó", "mixed berry"], path: `${BASE}/erdeigyumolcsfagyi_jegkrmerdeibogyo_begyos_hideg_desszert_fagyi.com.png` },
  { keys: ["áfonya", "blueberry"], path: `${BASE}/afonyasfagyi_jegkremafonyabol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["szeder", "blackberry", "more"], path: `${BASE}/afonyasfagyi_jegkremafonyabol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["őszibarack", "barackos", "sárgabarack", "peach", "pesca"], path: `${BASE}/barackos_fagyi_jegkrembarackbol_szilvabarack_hideg_desszert_fagyi.com.png` },
  { keys: ["mangó", "mango"], path: `${BASE}/mangosfagyi_jegkremmangossorbet_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["passió", "marakuja", "passion fruit"], path: `${BASE}/passiogyumolcsfagyi_jegkrempassiobol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["ananász", "pineapple"], path: `${BASE}/ananaszkokusz_sorbet_fagyi_jegkrem_ananasz_kokusz_tropikus_fagyi.com.png` },
  { keys: ["kókusz", "coconut", "cocco"], path: `${BASE}/kokuszertagyi_veganjegkrem_kokuszbol_vegan_hideg_desszert_fagyi.com.png` },
  { keys: ["avokádó", "avocado"], path: `${BASE}/avokadofagyi_veganjegkrem_avokadobol_vegan_hideg_desszert_fagyi.com.png` },
  { keys: ["banán", "banana", "nicecream"], path: `${BASE}/bananicecream_veganjegkrem_bananbol_nicecream_hideg_desszert_fagyi.com.png` },
  { keys: ["acai", "açaí"], path: `${BASE}/acaifagyi_veganjegkrem_acaibol_superfood_hideg_desszert_fagyi.com.png` },
  { keys: ["kesudió", "cashew"], path: `${BASE}/kesudiofagyi_veganjegkrem_kesudiobol_vegan_hideg_desszert_fagyi.com.png` },
  { keys: ["dinnye", "watermelon", "görögdinnye"], path: `${BASE}/dinnyesgranita_fagyi_jegkremdinnyebol_granita_hideg_desszert_fagyi.com.png` },
  { keys: ["sárgadinnye", "cantaloupe", "melon"], path: `${BASE}/sargadinnyesorbet_fagyi_jegkremsargadinnyebol_sargadinnye_sorbet_fagyi.com.png` },
  { keys: ["citrom", "lemon", "limone", "lime", "bergamot"], path: `${BASE}/citromosfagyi_jegkremcitrombol_sorbet_hideg_desszert_fagyi.com.png` },
  { keys: ["vérnarancs", "blood orange"], path: `${BASE}/vernancssorbet_fagyi_jegkremvernarancsbol_sorbet_hideg_desszert_fagyi.com.png` },
  { keys: ["narancs", "orange", "arancia", "mandarin"], path: `${BASE}/narancsviragos_mezesfagyi_jegkremnarancsviragsbol_mez_fagyi.com.png` },
  { keys: ["bodza", "elderflower"], path: `${BASE}/bodzacitromos_fagyi_jegkrembodzabol_bodza_citrom_sorbet_fagyi.com.png` },
  { keys: ["gyömbér", "ginger", "zenzero"], path: `${BASE}/gyomberescitromosfagyi_jegkremgyomberbol_citrom_sorbet_fagyi.com.png` },
  { keys: ["alma", "apple", "mela"], path: `${BASE}/zoldalmagyomberfagyi_jegkremalmagyomberbol_sorbet_hideg_desszert_fagyi.com.png` },
  { keys: ["körte", "pear", "pera"], path: `${BASE}/tokajikortesfagyi_boros_jegkrem_tokaji_korte_bor_fagyi.com.png` },
  { keys: ["szilva", "plum", "prune"], path: `${BASE}/szilvasfahejjasfagyi_jegkremszilvabol_szilva_fahej_hideg_desszert_fagyi.com.png` },
  { keys: ["füge", "fig", "fico"], path: `${BASE}/fugesbalzsamos_fagyi_jegkremfugebol_fuge_balzsam_fagyi.com.png` },
  { keys: ["dió", "walnut", "dios"], path: `${BASE}/diosmezespralinas_fagyi_jegkremDiobol_mez_dio_praline_fagyi.com.png` },
  { keys: ["mogyoró", "hazelnut", "nocciola"], path: `${BASE}/mogyorosfagyi_jegkremmogyorobol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["pisztácia", "pistachio", "pistacchio"], path: `${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png` },
  { keys: ["mandula", "almond", "amaretto", "marzipan"], path: `${BASE}/mandulakremes_gelato_fagyi_olasz_jegkrem_mandula_gelato_fagyi.com.png` },
  { keys: ["gesztenye", "chestnut", "marron"], path: `${BASE}/gesztenyesparfe_fagyi_jegkremgesztenyebol_parfe_hideg_desszert_fagyi.com.png` },
  { keys: ["méz", "honey", "miele", "mézés"], path: `${BASE}/diosmezespralinas_fagyi_jegkremDiobol_mez_dio_praline_fagyi.com.png` },
  { keys: ["ricotta", "mascarpone"], path: `${BASE}/ricottamezes_narancs_fagyi_jegkremricottabol_narancs_fagyi.com.png` },
  { keys: ["juharszirup", "maple syrup"], path: `${BASE}/juharszirupdios_fagyi_jegkremjuharbol_juharszirup_dio_fagyi.com.png` },
  { keys: ["fahéj", "cinnamon", "cannella"], path: `${BASE}/fahejjasfagyi_jegkremfahejbol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["chili", "csipős", "hot pepper"], path: `${BASE}/chilimangos_sorbet_fagyi_jegkremmangobol_csipis_mango_sorbet_fagyi.com.png` },
  { keys: ["cookies", "keksz", "oreo", "biscuit"], path: `${BASE}/kekszeskremfagyi_jegkremkekszebol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["barnított vaj", "brown butter", "beurre noisette"], path: `${BASE}/barnavajasfagyi_jegkrembarnavajabol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["vanília", "vanilla", "fior di latte"], path: `${BASE}/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["csoki", "csokoládé", "chocolate", "cioccolato", "kakaó"], path: `${BASE}/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.png` },
  { keys: ["whisky", "whiskey", "bourbon", "scotch"], path: `${BASE}/whiskysfagyi_alkoholosjegkrem_whiskykaramell_felnott_desszert_fagyi.com.png` },
  { keys: ["limoncello", "liqueur", "likőr citrom"], path: `${BASE}/limoncellofagyi_alkoholossorbet_limoncello_olasz_hideg_fagyi.com.png` },
  { keys: ["rum", "pálinka", "grappa", "karib", "caribbean"], path: `${BASE}/rumosfagyi_alkoholosjegkrem_rum_tropikus_hideg_desszert_fagyi.com.png` },
  { keys: ["pezsgő", "champagne", "prosecco", "sparkling", "bellini"], path: `${BASE}/pezsgossorbet_fagyi_alkoholosjegkrem_pezsgoepersorbet_felnott_fagyi.com.png` },
  { keys: ["aperol", "campari", "negroni", "aperitif"], path: `${BASE}/aperolgranita_fagyi_alkoholosgranita_aperol_olasz_hideg_fagyi.com.png` },
  { keys: ["parfé málna", "málnás parfé", "raspberry parfait"], path: `${BASE}/malnas_rozsaparfe_fagyi_jegkremmalnabol_parfe_hideg_desszert_fagyi.com.png` },
  { keys: ["parfé csoki", "chocolate parfait", "csokis parfé"], path: `${BASE}/csokoladeparfe_fagyi_jegkremcsokoladebol_parfe_hideg_desszert_fagyi.com.png` },
  { keys: ["citromos parfé", "lemon parfait"], path: `${BASE}/citromosparfe_fagyi_jegkremcitrombol_parfe_hideg_desszert_fagyi.com.png` },
  { keys: ["parfé", "parfait"], path: `${BASE}/gesztenyesparfe_fagyi_jegkremgesztenyebol_parfe_hideg_desszert_fagyi.com.png` },
  { keys: ["kávé granita", "caffè granita"], path: `${BASE}/kavesgranita_fagyi_jegkremkavebol_sziciliai_granita_fagyi.com.png` },
  { keys: ["citromos granita", "lemon granita", "bazsalikom granita"], path: `${BASE}/citromsbazsalikomgranita_fagyi_jegkrem_citrom_bazsalikom_granita_fagyi.com.png` },
  { keys: ["keto csoki", "keto chocolate"], path: `${BASE}/ketocsokisfagyi_ketojegkrem_ketocsoki_szenhidratmentes_fagyi.com.png` },
  { keys: ["keto mogyoró", "keto peanut"], path: `${BASE}/ketomgyorovajas_fagyi_ketojegkrem_mogyorovaj_keto_fagyi.com.png` },
  { keys: ["keto", "ketogén"], path: `${BASE}/ketokremsajtosfagyi_ketojegkrem_szenhidrátmentes_keto_desszert_fagyi.com.png` },
  { keys: ["protein csoki", "chocolate protein"], path: `${BASE}/proteincsokisfagyi_feherjesjegkrem_protein_csoki_sport_fagyi.com.png` },
  { keys: ["protein", "fehérje", "whey", "kazein"], path: `${BASE}/proteinvanilias_fagyi_feherjesjegkrem_protein_vanilia_sport_fagyi.com.png` },
  { keys: ["skyr", "izlandi"], path: `${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png` },
  { keys: ["cukormentes eper", "sugar free strawberry"], path: `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png` },
  { keys: ["diétás", "görög joghurt", "greek yogurt"], path: `${BASE}/dietas_gorogjoghurt_fagyi_jegkremjoghurtbol_dietás_hideg_desszert_fagyi.com.png` },
  { keys: ["cukorbeteg", "diabetikus", "diabetic"], path: `${BASE}/cukorbetegalmas_fagyi_diabetikus_jegkrem_almas_diabet_desszert_fagyi.com.png` },
  { keys: ["cukormentes", "eritrit", "xilitol", "stevia"], path: `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png` },
  { keys: ["szivárvány", "rainbow", "unicorn"], path: `${BASE}/szivarvanyosfagyi_gyerekjegkrem_szivarvany_gyerek_hideg_desszert_fagyi.com.png` },
  { keys: ["pálcika", "popsicle", "jégkrém pálcika"], path: `${BASE}/csokibananpalcika_fagyi_gyerekjegkrem_csokolade_banan_palcika_fagyi.com.png` },
  { keys: ["szív", "heart", "gyerek", "children", "kids"], path: `${BASE}/epresSzivfagyi_gyerekjegkrem_epersziv_gyerek_hideg_desszert_fagyi.com.png` },
  { keys: ["arany tölcsér", "csillogó tölcsér", "gold cone"], path: `${BASE}/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.png` },
  { keys: ["fekete tölcsér", "szén tölcsér", "charcoal cone"], path: `${BASE}/feketetolcser_fagyi_szenes_jegkrem_kulonleges_tolcser_fagyi.com.png` },
  { keys: ["waffle tölcsér", "waffle cone", "gofri tölcsér"], path: `${BASE}/waffletolcser_fagyi_tolcsersjegkrem_waffle_fagylalt_tolcser_fagyi.com.png` },
  { keys: ["tölcsér", "cone", "kúp"], path: `${BASE}/waffletolcser_fagyi_tolcsersjegkrem_waffle_fagylalt_tolcser_fagyi.com.png` },
  { keys: ["banana split"], path: `${BASE}/bananasplit_fagyi_jegkrem_banan_sundae_hideg_desszert_fagyi.com.png` },
  { keys: ["oreo sundae", "kekszes sundae"], path: `${BASE}/oreosundae_fagyi_jegkrem_oreo_keksz_sundae_hideg_desszert_fagyi.com.png` },
  { keys: ["karamellos sundae", "caramel sundae"], path: `${BASE}/karamellaspekan_fagyi_jegkrem_karamell_pekan_sundae_fagyi.com.png` },
  { keys: ["hot fudge", "sundae", "melegcsoki"], path: `${BASE}/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.png` },
  { keys: ["mandulás gelato", "almond gelato"], path: `${BASE}/mandulakremes_gelato_fagyi_olasz_jegkrem_mandula_gelato_fagyi.com.png` },
  { keys: ["pisztácia gelato"], path: `${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png` },
  { keys: ["gelato"], path: `${BASE}/stracciatellafagyi_olaszgelato_jegkremstracciatella_gelato_fagyi.com.png` },
  { keys: ["vegán", "vegan", "növényi"], path: `${BASE}/veganfagylalt_novenyialapu_jegkrem_egeszseg_hideg_desszert_fagyi.com.png` },
  { keys: ["prémium", "luxury", "luxus"], path: `${BASE}/premium_fagylalt_luxusjegkrem_gurme_hideg_desszert_fagyi.com.png` },
];

export function getRecipeImage(recipe: Recipe): string {
  const combined = (recipe.title + " " + recipe.keywords.join(" ") + " " + recipe.description).toLowerCase();

  for (const entry of KEYWORD_IMAGES) {
    if (entry.keys.some((k) => combined.includes(k.toLowerCase()))) {
      return entry.path;
    }
  }

  // Deterministic rotation — offset by category so neighbors differ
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
