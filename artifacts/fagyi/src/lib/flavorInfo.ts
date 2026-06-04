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
  `${BASE}/ketokremsajtosfagyi_ketojegkrem_szenhidratmentes_keto_desszert_fagyi.com.png`,
  `${BASE}/ketocsokisfagyi_ketojegkrem_ketocsoki_szenhidratmentes_fagyi.com.png`,
  `${BASE}/ketomgyorovajas_fagyi_ketojegkrem_mogyorovaj_keto_fagyi.com.png`,
  `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png`,
  `${BASE}/proteincsokisfagyi_feherjesjegkrem_protein_csoki_sport_fagyi.com.png`,
  `${BASE}/proteinvanilias_fagyi_feherjesjegkrem_protein_vanilia_sport_fagyi.com.png`,
  `${BASE}/dietas_gorogjoghurt_fagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
  `${BASE}/cukorbetegalmas_fagyi_diabetikus_jegkrem_almas_diabet_desszert_fagyi.com.png`,
  `${BASE}/dietascitromos_joghurtfagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
  `${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png`,
  `${BASE}/levendulasmezisfagyi_jegkremlevendulabol_levendula_hideg_desszert_fagyi.com.png`,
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
  // Variant images — same flavor, different visual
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
  `${BASE}/dinnye_jegkrem_gorogdinnye_fagylalt_nyari_hideg_desszert_fagyi.com.png`,
  `${BASE}/menta_jegkrem_mentasfagylalt_frissito_hideg_desszert_fagyi.com.png`,
  // Category images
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
  // Extra iz variants
  `${BASE}/eperiz_fagylalt_jegkrem_friss_eper_hideg_desszert_fagyi.com.png`,
  `${BASE}/csokoladeiz_fagylalt_jegkrem_etcsokolade_hideg_desszert_fagyi.com.png`,
  `${BASE}/vaniliaiz_fagylalt_jegkrem_bourbon_hideg_desszert_fagyi.com.png`,
  `${BASE}/pisztaciaiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.png`,
  `${BASE}/mangoiz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.png`,
  `${BASE}/citromiz_fagylalt_jegkrem_citrusos_frissito_hideg_desszert_fagyi.com.png`,
  `${BASE}/kokusziz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.png`,
  `${BASE}/karamelliz_fagylalt_jegkrem_karamellos_hideg_desszert_fagyi.com.png`,
  `${BASE}/malnaiz_fagylalt_jegkrem_bogyos_hideg_desszert_fagyi.com.png`,
  `${BASE}/tiramisu_jegkrem_olasz_klasszikus_fagylalt_hideg_desszert_fagyi.com.png`,
  `${BASE}/tiramisuiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.png`,
  `${BASE}/matchaiz_fagylalt_jegkrem_japan_zoldtea_hideg_desszert_fagyi.com.png`,
  // Kids / Gyerekeknek images
  `${BASE}/szivarvanypalcika_gyerekjegkrem_szines_nyaloka_gyerek_fagyi.com.png`,
  `${BASE}/unikornisfagyi_gyerekjegkrem_unikornis_szines_gyerek_fagyi.com.png`,
  `${BASE}/cukorfatyfagyi_gyerekjegkrem_kek_cukorka_gyerek_fagyi.com.png`,
  `${BASE}/mackospalcika_gyerekjegkrem_macko_csoki_gyerek_fagyi.com.png`,
  `${BASE}/limescsorbet_gyerekjegkrem_lime_szines_topping_gyerek_fagyi.com.png`,
  `${BASE}/dinnyepalcika_gyerekjegkrem_gordinnye_palcika_gyerek_fagyi.com.png`,
  `${BASE}/jegkremszendvics_gyerekjegkrem_szines_keksz_gyerek_fagyi.com.png`,
  `${BASE}/mosolygoseper_gyerekjegkrem_arculatos_eper_gyerek_fagyi.com.png`,
  `${BASE}/ragerifagyi_gyerekjegkrem_ragcsalos_szines_gyerek_fagyi.com.png`,
  `${BASE}/minipohar_gyerekjegkrem_mini_poharak_szines_gyerek_fagyi.com.png`,
];

// Each keyword group has a pool of images; recipe.id % pool.length picks the variant.
// Multiple images per group ensure different recipes with the same flavor get different images.
const KEYWORD_POOLS: Array<{ keys: string[]; paths: string[] }> = [
  // Unique/rare flavors — single image is fine
  { keys: ["stracciatella"], paths: [`${BASE}/stracciatellafagyi_olaszgelato_jegkremstracciatella_gelato_fagyi.com.png`] },
  { keys: ["miso", "umami"], paths: [`${BASE}/misosfagyi_japankaramell_jegkremmiso_japan_hideg_desszert_fagyi.com.png`] },
  { keys: ["kurkuma", "turmeric", "golden milk"], paths: [`${BASE}/kurkumasfagyi_aranyjegkrem_kurkuma_superfood_hideg_desszert_fagyi.com.png`] },
  { keys: ["sarkanygyumolcs", "pitaya", "dragon fruit"], paths: [`${BASE}/pitayafagyi_sarkanygyumolcs_jegkrem_tropikus_hideg_desszert_fagyi.com.png`] },
  { keys: ["spirulina"], paths: [`${BASE}/spirulinafagyi_kekjegkrem_spirulina_kulonleges_kek_desszert_fagyi.com.png`] },
  { keys: ["aktiv szen", "charcoal", "fekete fagylalt"], paths: [`${BASE}/feketefagyi_aktivszenes_jegkrem_kulonleges_fekete_desszert_fagyi.com.png`] },
  { keys: ["ube", "lila yam", "taro"], paths: [`${BASE}/ubefagyi_lilajegkrem_ubeyam_kulonleges_hideg_desszert_fagyi.com.png`] },
  { keys: ["valrhona", "grand cru"], paths: [`${BASE}/valrhonafagyi_premiumjegkrem_valrhonacsokolade_luxus_fagyi.com.png`] },
  { keys: ["safrany", "saffron", "zafferano"], paths: [`${BASE}/safranyfagyi_premiumjegkrem_safranyszal_perzsa_luxus_fagyi.com.png`] },
  { keys: ["szarvasgomba", "truffle", "tartufo"], paths: [`${BASE}/szarvasgombasfagyi_premiumjegkrem_szarvasgomba_luxus_desszert_fagyi.com.png`] },
  { keys: ["fekete szezam", "black sesame", "szezam", "tahini", "sesame"], paths: [`${BASE}/fekete_szezamfagyi_japanjegkrem_szezam_japan_hideg_desszert_fagyi.com.png`] },
  { keys: ["licsi", "lychee"], paths: [`${BASE}/licsirosafagyi_jegkremlichibol_licsi_tropikas_hideg_desszert_fagyi.com.png`] },
  { keys: ["granatalma", "pomegranate", "grenadine"], paths: [`${BASE}/granatalmasfagyi_jegkremgranatalmabol_sorbet_hideg_desszert_fagyi.com.png`] },
  { keys: ["hibiszkusz", "hibiscus"], paths: [`${BASE}/hibiszkuszfagyi_jegkremhibiszkuszbol_sorbet_hideg_desszert_fagyi.com.png`] },
  { keys: ["fekete ribizli", "ribizli", "currant", "blackcurrant"], paths: [`${BASE}/feketeribizli_sorbet_fagyi_jegkremribizlibol_ribizli_sorbet_fagyi.com.png`] },
  { keys: ["passio", "marakuja", "passion fruit"], paths: [`${BASE}/passiogyumolcsfagyi_jegkrempassiobol_fagyi_hideg_desszert_fagyi.com.png`] },
  { keys: ["avokado", "avocado"], paths: [`${BASE}/avokadofagyi_veganjegkrem_avokadobol_vegan_hideg_desszert_fagyi.com.png`] },
  { keys: ["acai", "acai"], paths: [`${BASE}/acaifagyi_veganjegkrem_acaibol_superfood_hideg_desszert_fagyi.com.png`] },
  { keys: ["kesudio", "cashew"], paths: [`${BASE}/kesudiofagyi_veganjegkrem_kesudiobol_vegan_hideg_desszert_fagyi.com.png`] },
  { keys: ["sargadinnye", "cantaloupe"], paths: [`${BASE}/sargadinnyesorbet_fagyi_jegkremsargadinnyebol_sargadinnye_sorbet_fagyi.com.png`] },
  { keys: ["vernarancs", "blood orange"], paths: [`${BASE}/vernancssorbet_fagyi_jegkremvernarancsbol_sorbet_hideg_desszert_fagyi.com.png`] },
  { keys: ["bodza", "elderflower"], paths: [`${BASE}/bodzacitromos_fagyi_jegkrembodzabol_bodza_citrom_sorbet_fagyi.com.png`] },
  { keys: ["gyomber", "ginger", "zenzero"], paths: [`${BASE}/gyomberescitromosfagyi_jegkremgyomberbol_citrom_sorbet_fagyi.com.png`] },
  { keys: ["korte", "pear", "pera"], paths: [`${BASE}/tokajikortesfagyi_boros_jegkrem_tokaji_korte_bor_fagyi.com.png`] },
  { keys: ["fuge", "fig", "fico"], paths: [`${BASE}/fugesbalzsamos_fagyi_jegkremfugebol_fuge_balzsam_fagyi.com.png`] },
  { keys: ["gesztenye", "chestnut", "marron"], paths: [`${BASE}/gesztenyesparfe_fagyi_jegkremgesztenyebol_parfe_hideg_desszert_fagyi.com.png`] },
  { keys: ["ricotta", "mascarpone"], paths: [`${BASE}/ricottamezes_narancs_fagyi_jegkremricottabol_narancs_fagyi.com.png`] },
  { keys: ["juharszirup", "maple syrup"], paths: [`${BASE}/juharszirupdios_fagyi_jegkremjuharbol_juharszirup_dio_fagyi.com.png`] },
  { keys: ["pekan", "pecan"], paths: [`${BASE}/pekandios_karamellfagyi_jegkrempekanbol_pekan_karamell_fagyi.com.png`] },
  { keys: ["barnitott vaj", "brown butter", "beurre noisette"], paths: [`${BASE}/barnavajasfagyi_jegkrembarnavajabol_fagyi_hideg_desszert_fagyi.com.png`] },
  { keys: ["chili", "csipős", "hot pepper"], paths: [`${BASE}/chilimangos_sorbet_fagyi_jegkremmangobol_csipis_mango_sorbet_fagyi.com.png`] },
  { keys: ["banana split"], paths: [`${BASE}/bananasplit_fagyi_jegkrem_banan_sundae_hideg_desszert_fagyi.com.png`] },
  { keys: ["rozsa", "rose water", "rose", "kardamom", "cardamom", "perzsa"], paths: [`${BASE}/rozsasfagyi_jegkremrozsabol_rozsavizkardamon_hideg_desszert_fagyi.com.png`] },
  { keys: ["skyr", "izlandi"], paths: [`${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png`] },
  { keys: ["szivarvany", "rainbow", "unicorn"], paths: [`${BASE}/szivarvanyosfagyi_gyerekjegkrem_szivarvany_gyerek_hideg_desszert_fagyi.com.png`] },
  { keys: ["palcika", "popsicle"], paths: [`${BASE}/csokibananpalcika_fagyi_gyerekjegkrem_csokolade_banan_palcika_fagyi.com.png`] },
  { keys: ["limoncello", "liqueur"], paths: [`${BASE}/limoncellofagyi_alkoholossorbet_limoncello_olasz_hideg_fagyi.com.png`] },
  { keys: ["pezsgő", "champagne", "prosecco", "sparkling", "bellini"], paths: [`${BASE}/pezsgossorbet_fagyi_alkoholosjegkrem_pezsgoepersorbet_felnott_fagyi.com.png`] },
  { keys: ["aperol", "campari", "negroni", "aperitif"], paths: [`${BASE}/aperolgranita_fagyi_alkoholosgranita_aperol_olasz_hideg_fagyi.com.png`] },
  { keys: ["narancs", "orange", "arancia", "mandarin"], paths: [`${BASE}/narancsviragos_mezesfagyi_jegkremnarancsviragsbol_mez_fagyi.com.png`] },
  // Pools for common flavors — each recipe gets a DIFFERENT image from the pool
  { keys: ["tiramisu"], paths: [
    `${BASE}/tiramisugelato_olaszfagyi_jegkremtiramisubol_gelato_fagyi.com.png`,
    `${BASE}/tiramisu_jegkrem_olasz_klasszikus_fagylalt_hideg_desszert_fagyi.com.png`,
    `${BASE}/tiramisuiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.png`,
    `${BASE}/tiramisuparfe_fagyi_jegkremtiramisubol_kave_parfe_fagyi.com.png`,
  ]},
  { keys: ["matcha", "zoldtea", "green tea", "maccha"], paths: [
    `${BASE}/matchafagyi_zoldteajegkrem_matcha_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/matcha_jegkrem_matchafagylalt_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/matchaiz_fagylalt_jegkrem_japan_zoldtea_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["espresso", "affogato"], paths: [
    `${BASE}/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.png`,
    `${BASE}/kavesgranita_fagyi_jegkremkavebol_sziciliai_granita_fagyi.com.png`,
  ]},
  { keys: ["kave", "coffee", "kahlua", "kopi"], paths: [
    `${BASE}/kavesfagyi_espresso_jegkremkavebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/kaves_jegkrem_kavesfagylalt_espresso_hideg_desszert_fagyi.com.png`,
    `${BASE}/kavesgranita_fagyi_jegkremkavebol_sziciliai_granita_fagyi.com.png`,
    `${BASE}/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.png`,
  ]},
  { keys: ["mochi", "wagashi", "japan"], paths: [
    `${BASE}/mochifagyi_japanjegkrem_mochi_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/fekete_szezamfagyi_japanjegkrem_szezam_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/misosfagyi_japankaramell_jegkremmiso_japan_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["levendula", "lavender"], paths: [
    `${BASE}/levendulasmezisfagyi_jegkremlevendulabol_levendula_hideg_desszert_fagyi.com.png`,
    `${BASE}/levendula_jegkrem_levandulas_fagylalt_provence_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["sos karamell", "salted caramel", "fleur de sel", "maldon"], paths: [
    `${BASE}/soskaramellfagyi_jegkremsooskaramellebol_salted_caramel_desszert_fagyi.com.png`,
    `${BASE}/karamell_jegkrem_karamellfagylalt_sosskaramell_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["toffee", "vajkaramell", "butter toffee"], paths: [
    `${BASE}/toffeefagyi_vajkaramell_jegkremtoffeebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/fuszerskekszes_karamellfagyi_jegkremkekszebol_fahejkeksz_fagyi.com.png`,
  ]},
  { keys: ["karamell", "caramel", "dulce", "tejkaramell", "karamellas"], paths: [
    `${BASE}/karamellesfagyi_jegkremkaramellebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/karamell_jegkrem_karamellfagylalt_sosskaramell_hideg_desszert_fagyi.com.png`,
    `${BASE}/karamelliz_fagylalt_jegkrem_karamellos_hideg_desszert_fagyi.com.png`,
    `${BASE}/soskaramellfagyi_jegkremsooskaramellebol_salted_caramel_desszert_fagyi.com.png`,
    `${BASE}/toffeefagyi_vajkaramell_jegkremtoffeebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/pekandios_karamellfagyi_jegkrempekanbol_pekan_karamell_fagyi.com.png`,
    `${BASE}/fuszerskekszes_karamellfagyi_jegkremkekszebol_fahejkeksz_fagyi.com.png`,
  ]},
  { keys: ["menta", "mint", "borsmenta"], paths: [
    `${BASE}/mentascsokisfagyi_jegkremmentabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/menta_jegkrem_mentasfagylalt_frissito_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["eper", "szamoca", "strawberry"], paths: [
    `${BASE}/epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/epres_jegkrem_gyumolcsfagylalt_eperszemu_hideg_desszert_fagyi.com.png`,
    `${BASE}/eperiz_fagylalt_jegkrem_friss_eper_hideg_desszert_fagyi.com.png`,
    `${BASE}/epresSzivfagyi_gyerekjegkrem_epersziv_gyerek_hideg_desszert_fagyi.com.png`,
    `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["malna", "raspberry", "lampone"], paths: [
    `${BASE}/malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/malna_jegkrem_malnasfagylalt_frissito_hideg_desszert_fagyi.com.png`,
    `${BASE}/malnaiz_fagylalt_jegkrem_bogyos_hideg_desszert_fagyi.com.png`,
    `${BASE}/malnas_rozsaparfe_fagyi_jegkremmalnabol_parfe_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["meggy", "cseresznye", "cherry", "amarena", "amaretto"], paths: [
    `${BASE}/meggyesamarettofagyi_jegkremmeggybol_meggy_amaretto_fagyi.com.png`,
    `${BASE}/cseresznyesfagyi_jegkremcseresznyebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/cseresznye_jegkrem_cseresznyefagylalt_meggy_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["erdei gyumolcs", "bogyo", "vegyes bogyo", "mixed berry", "afonya", "blueberry", "szeder", "blackberry"], paths: [
    `${BASE}/erdeigyumolcsfagyi_jegkrmerdeibogyo_begyos_hideg_desszert_fagyi.com.png`,
    `${BASE}/afonyasfagyi_jegkremafonyabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/afonya_jegkrem_afonyasfagylalt_erdei_hideg_desszert_fagyi.com.png`,
    `${BASE}/feketeribizli_sorbet_fagyi_jegkremribizlibol_ribizli_sorbet_fagyi.com.png`,
  ]},
  { keys: ["oszibarack", "barackos", "sargabarack", "peach", "pesca"], paths: [
    `${BASE}/barackos_fagyi_jegkrembarackbol_szilvabarack_hideg_desszert_fagyi.com.png`,
    `${BASE}/oszibarack_jegkrem_barackfagylalt_nyer_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["mango"], paths: [
    `${BASE}/mangosfagyi_jegkremmangossorbet_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/mango_jegkrem_mangofagylalt_tropikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/mangoiz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/chilimangos_sorbet_fagyi_jegkremmangobol_csipis_mango_sorbet_fagyi.com.png`,
  ]},
  { keys: ["ananasz", "pineapple"], paths: [
    `${BASE}/ananaszkokusz_sorbet_fagyi_jegkrem_ananasz_kokusz_tropikus_fagyi.com.png`,
    `${BASE}/mangosfagyi_jegkremmangossorbet_fagyi_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["kokusz", "coconut", "cocco"], paths: [
    `${BASE}/kokuszertagyi_veganjegkrem_kokuszbol_vegan_hideg_desszert_fagyi.com.png`,
    `${BASE}/kokusz_jegkrem_kokuszfagylalt_tropikas_hideg_desszert_fagyi.com.png`,
    `${BASE}/kokusziz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/ananaszkokusz_sorbet_fagyi_jegkrem_ananasz_kokusz_tropikus_fagyi.com.png`,
  ]},
  { keys: ["banan", "banana", "nicecream"], paths: [
    `${BASE}/bananicecream_veganjegkrem_bananbol_nicecream_hideg_desszert_fagyi.com.png`,
    `${BASE}/banan_jegkrem_bananfagylalt_tropikas_hideg_desszert_fagyi.com.png`,
    `${BASE}/bananasplit_fagyi_jegkrem_banan_sundae_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["dinnye", "watermelon", "gorogdinnye"], paths: [
    `${BASE}/dinnyesgranita_fagyi_jegkremdinnyebol_granita_hideg_desszert_fagyi.com.png`,
    `${BASE}/dinnye_jegkrem_gorogdinnye_fagylalt_nyari_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["citrom", "lemon", "limone", "lime", "bergamot", "grapefruit", "grepfrut"], paths: [
    `${BASE}/citromosfagyi_jegkremcitrombol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/citromos_jegkrem_citromfagylalt_frissito_hideg_desszert_fagyi.com.png`,
    `${BASE}/citromiz_fagylalt_jegkrem_citrusos_frissito_hideg_desszert_fagyi.com.png`,
    `${BASE}/citromosparfe_fagyi_jegkremcitrombol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/citromsbazsalikomgranita_fagyi_jegkrem_citrom_bazsalikom_granita_fagyi.com.png`,
    `${BASE}/bodzacitromos_fagyi_jegkrembodzabol_bodza_citrom_sorbet_fagyi.com.png`,
    `${BASE}/vernancssorbet_fagyi_jegkremvernarancsbol_sorbet_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["alma", "apple", "mela"], paths: [
    `${BASE}/zoldalmagyomberfagyi_jegkremalmagyomberbol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/cukorbetegalmas_fagyi_diabetikus_jegkrem_almas_diabet_desszert_fagyi.com.png`,
  ]},
  { keys: ["szilva", "plum", "prune"], paths: [
    `${BASE}/szilvasfahejjasfagyi_jegkremszilvabol_szilva_fahej_hideg_desszert_fagyi.com.png`,
    `${BASE}/barackos_fagyi_jegkrembarackbol_szilvabarack_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["dio", "walnut", "mez", "honey", "miele"], paths: [
    `${BASE}/diosmezespralinas_fagyi_jegkremDiobol_mez_dio_praline_fagyi.com.png`,
    `${BASE}/narancsviragos_mezesfagyi_jegkremnarancsviragsbol_mez_fagyi.com.png`,
    `${BASE}/juharszirupdios_fagyi_jegkremjuharbol_juharszirup_dio_fagyi.com.png`,
    `${BASE}/pisztaciaMezes_gorogfagyi_jegkrempisztaciabol_mez_gorog_fagyi.com.png`,
  ]},
  { keys: ["mogyoro", "hazelnut", "nocciola"], paths: [
    `${BASE}/mogyorosfagyi_jegkremmogyorobol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/mogyoro_jegkrem_mogyorosfagylalt_olasz_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["pisztacia", "pistachio", "pistacchio"], paths: [
    `${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png`,
    `${BASE}/pisztacia_jegkrem_pisztaciasfagylalt_olasz_hideg_desszert_fagyi.com.png`,
    `${BASE}/pisztaciaiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.png`,
    `${BASE}/pisztaciaFugegelato_fagyi_olasz_jegkrem_pisztacia_fuge_fagyi.com.png`,
    `${BASE}/pisztaciaMezes_gorogfagyi_jegkrempisztaciabol_mez_gorog_fagyi.com.png`,
  ]},
  { keys: ["mandula", "almond", "marzipan"], paths: [
    `${BASE}/mandulakremes_gelato_fagyi_olasz_jegkrem_mandula_gelato_fagyi.com.png`,
    `${BASE}/pisztaciaFugegelato_fagyi_olasz_jegkrem_pisztacia_fuge_fagyi.com.png`,
    `${BASE}/diosmezespralinas_fagyi_jegkremDiobol_mez_dio_praline_fagyi.com.png`,
  ]},
  { keys: ["fahej", "cinnamon", "cannella"], paths: [
    `${BASE}/fahejjasfagyi_jegkremfahejbol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/szilvasfahejjasfagyi_jegkremszilvabol_szilva_fahej_hideg_desszert_fagyi.com.png`,
    `${BASE}/fuszerskekszes_karamellfagyi_jegkremkekszebol_fahejkeksz_fagyi.com.png`,
  ]},
  { keys: ["cookies", "keksz", "oreo", "biscuit"], paths: [
    `${BASE}/kekszeskremfagyi_jegkremkekszebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/fuszerskekszes_karamellfagyi_jegkremkekszebol_fahejkeksz_fagyi.com.png`,
    `${BASE}/oreosundae_fagyi_jegkrem_oreo_keksz_sundae_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["whisky", "whiskey", "scotch"], paths: [
    `${BASE}/whiskysfagyi_alkoholosjegkrem_whiskykaramell_felnott_desszert_fagyi.com.png`,
    `${BASE}/alkoholos_fagylalt_jegkrem_felnott_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["rum", "palinka", "grappa", "karib", "caribbean"], paths: [
    `${BASE}/rumosfagyi_alkoholosjegkrem_rum_tropikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/alkoholos_fagylalt_jegkrem_felnott_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["citromos parfe", "lemon parfait"], paths: [`${BASE}/citromosparfe_fagyi_jegkremcitrombol_parfe_hideg_desszert_fagyi.com.png`] },
  { keys: ["parfe malna", "malnas parfe", "raspberry parfait"], paths: [`${BASE}/malnas_rozsaparfe_fagyi_jegkremmalnabol_parfe_hideg_desszert_fagyi.com.png`] },
  { keys: ["parfe csoki", "chocolate parfait", "csokis parfe"], paths: [`${BASE}/csokoladeparfe_fagyi_jegkremcsokoladebol_parfe_hideg_desszert_fagyi.com.png`] },
  { keys: ["parfe", "parfait"], paths: [
    `${BASE}/gesztenyesparfe_fagyi_jegkremgesztenyebol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/citromosparfe_fagyi_jegkremcitrombol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/tiramisuparfe_fagyi_jegkremtiramisubol_kave_parfe_fagyi.com.png`,
    `${BASE}/malnas_rozsaparfe_fagyi_jegkremmalnabol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/csokoladeparfe_fagyi_jegkremcsokoladebol_parfe_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["kave granita", "caffe granita"], paths: [`${BASE}/kavesgranita_fagyi_jegkremkavebol_sziciliai_granita_fagyi.com.png`] },
  { keys: ["citromos granita", "lemon granita", "bazsalikom granita"], paths: [`${BASE}/citromsbazsalikomgranita_fagyi_jegkrem_citrom_bazsalikom_granita_fagyi.com.png`] },
  { keys: ["keto csoki", "keto chocolate"], paths: [`${BASE}/ketocsokisfagyi_ketojegkrem_ketocsoki_szenhidratmentes_fagyi.com.png`] },
  { keys: ["keto mogyoro", "keto peanut"], paths: [`${BASE}/ketomgyorovajas_fagyi_ketojegkrem_mogyorovaj_keto_fagyi.com.png`] },
  { keys: ["keto", "ketogen"], paths: [
    `${BASE}/ketokremsajtosfagyi_ketojegkrem_szenhidratmentes_keto_desszert_fagyi.com.png`,
    `${BASE}/ketocsokisfagyi_ketojegkrem_ketocsoki_szenhidratmentes_fagyi.com.png`,
    `${BASE}/ketomgyorovajas_fagyi_ketojegkrem_mogyorovaj_keto_fagyi.com.png`,
    `${BASE}/keto_fagylalt_jegkrem_szenhidratmentes_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["protein csoki", "chocolate protein"], paths: [`${BASE}/proteincsokisfagyi_feherjesjegkrem_protein_csoki_sport_fagyi.com.png`] },
  { keys: ["protein", "feherje", "whey", "kazein"], paths: [
    `${BASE}/proteinvanilias_fagyi_feherjesjegkrem_protein_vanilia_sport_fagyi.com.png`,
    `${BASE}/proteincsokisfagyi_feherjesjegkrem_protein_csoki_sport_fagyi.com.png`,
    `${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png`,
    `${BASE}/protein_fagylalt_feherjes_jegkrem_sport_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["cukormentes eper", "sugar free strawberry"], paths: [`${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png`] },
  { keys: ["cukorbeteg", "diabetikus", "diabetic"], paths: [
    `${BASE}/cukorbetegalmas_fagyi_diabetikus_jegkrem_almas_diabet_desszert_fagyi.com.png`,
    `${BASE}/cukorbeteg_fagylalt_diabetikus_jegkrem_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["cukormentes", "eritrit", "xilitol", "stevia"], paths: [
    `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png`,
    `${BASE}/cukormentesfagylalt_jegkrem_eritrit_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["dietas", "gorog joghurt", "greek yogurt", "joghurt"], paths: [
    `${BASE}/dietas_gorogjoghurt_fagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietascitromos_joghurtfagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietas_fagylalt_jegkrem_keves_kaloria_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["sziv", "heart", "gyerek", "children", "kids"], paths: [
    `${BASE}/epresSzivfagyi_gyerekjegkrem_epersziv_gyerek_hideg_desszert_fagyi.com.png`,
    `${BASE}/szivarvanyosfagyi_gyerekjegkrem_szivarvany_gyerek_hideg_desszert_fagyi.com.png`,
    `${BASE}/gyerek_fagylalt_jegkrem_szines_fun_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["arany tolcser", "gold cone"], paths: [`${BASE}/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.png`] },
  { keys: ["fekete tolcser", "charcoal cone"], paths: [`${BASE}/feketetolcser_fagyi_szenes_jegkrem_kulonleges_tolcser_fagyi.com.png`] },
  { keys: ["waffle tolcser", "waffle cone", "gofri tolcser", "tolcser", "cone", "kup"], paths: [
    `${BASE}/waffletolcser_fagyi_tolcsersjegkrem_waffle_fagylalt_tolcser_fagyi.com.png`,
    `${BASE}/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.png`,
    `${BASE}/feketetolcser_fagyi_szenes_jegkrem_kulonleges_tolcser_fagyi.com.png`,
    `${BASE}/tolcseres_fagylalt_jegkrem_waffle_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["oreo sundae", "kekszes sundae"], paths: [`${BASE}/oreosundae_fagyi_jegkrem_oreo_keksz_sundae_hideg_desszert_fagyi.com.png`] },
  { keys: ["karamellos sundae", "caramel sundae"], paths: [`${BASE}/karamellaspekan_fagyi_jegkrem_karamell_pekan_sundae_fagyi.com.png`] },
  { keys: ["hot fudge", "sundae", "melegcsoki"], paths: [
    `${BASE}/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.png`,
    `${BASE}/oreosundae_fagyi_jegkrem_oreo_keksz_sundae_hideg_desszert_fagyi.com.png`,
    `${BASE}/karamellaspekan_fagyi_jegkrem_karamell_pekan_sundae_fagyi.com.png`,
    `${BASE}/bananasplit_fagyi_jegkrem_banan_sundae_hideg_desszert_fagyi.com.png`,
    `${BASE}/sundae_fagylalt_jegkrem_ontettel_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["mandulas gelato", "almond gelato"], paths: [`${BASE}/mandulakremes_gelato_fagyi_olasz_jegkrem_mandula_gelato_fagyi.com.png`] },
  { keys: ["pisztacia gelato"], paths: [`${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png`] },
  { keys: ["gelato"], paths: [
    `${BASE}/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.png`,
    `${BASE}/stracciatellafagyi_olaszgelato_jegkremstracciatella_gelato_fagyi.com.png`,
    `${BASE}/mandulakremes_gelato_fagyi_olasz_jegkrem_mandula_gelato_fagyi.com.png`,
    `${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png`,
    `${BASE}/tiramisugelato_olaszfagyi_jegkremtiramisubol_gelato_fagyi.com.png`,
    `${BASE}/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.png`,
  ]},
  { keys: ["vegan", "novenyialapu"], paths: [
    `${BASE}/veganfagylalt_novenyialapu_jegkrem_egeszseg_hideg_desszert_fagyi.com.png`,
    `${BASE}/kokuszertagyi_veganjegkrem_kokuszbol_vegan_hideg_desszert_fagyi.com.png`,
    `${BASE}/avokadofagyi_veganjegkrem_avokadobol_vegan_hideg_desszert_fagyi.com.png`,
    `${BASE}/bananicecream_veganjegkrem_bananbol_nicecream_hideg_desszert_fagyi.com.png`,
    `${BASE}/acaifagyi_veganjegkrem_acaibol_superfood_hideg_desszert_fagyi.com.png`,
    `${BASE}/kesudiofagyi_veganjegkrem_kesudiobol_vegan_hideg_desszert_fagyi.com.png`,
  ]},
  { keys: ["vanilla", "fior di latte", "vanilia"], paths: [
    `${BASE}/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/vanilia_jegkrem_vaniliasfagylalt_bourbon_hideg_desszert_fagyi.com.png`,
    `${BASE}/vaniliaiz_fagylalt_jegkrem_bourbon_hideg_desszert_fagyi.com.png`,
    `${BASE}/klasszikus_fagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.png`,
    `${BASE}/proteinvanilias_fagyi_feherjesjegkrem_protein_vanilia_sport_fagyi.com.png`,
  ]},
  { keys: ["csoki", "csokolade", "chocolate", "cioccolato", "kakao"], paths: [
    `${BASE}/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/csokolade_jegkrem_csokifagylalt_etcsokolade_hideg_desszert_fagyi.com.png`,
    `${BASE}/csokoladeiz_fagylalt_jegkrem_etcsokolade_hideg_desszert_fagyi.com.png`,
    `${BASE}/csokoladeparfe_fagyi_jegkremcsokoladebol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/valrhonafagyi_premiumjegkrem_valrhonacsokolade_luxus_fagyi.com.png`,
  ]},
  { keys: ["premium", "luxury", "luxus"], paths: [
    `${BASE}/premium_fagylalt_luxusjegkrem_gurme_hideg_desszert_fagyi.com.png`,
    `${BASE}/valrhonafagyi_premiumjegkrem_valrhonacsokolade_luxus_fagyi.com.png`,
    `${BASE}/safranyfagyi_premiumjegkrem_safranyszal_perzsa_luxus_fagyi.com.png`,
    `${BASE}/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.png`,
  ]},
];

// Category-first image pools — checked BEFORE keyword matching.
// Each category gets its own thematic images so the grid always looks varied.
const CATEGORY_POOLS: Record<string, string[]> = {
  "Gyerekeknek": [
    `${BASE}/gyerek_fagylalt_jegkrem_szines_fun_hideg_desszert_fagyi.com.png`,
    `${BASE}/szivarvanypalcika_gyerekjegkrem_szines_nyaloka_gyerek_fagyi.com.png`,
    `${BASE}/unikornisfagyi_gyerekjegkrem_unikornis_szines_gyerek_fagyi.com.png`,
    `${BASE}/cukorfatyfagyi_gyerekjegkrem_kek_cukorka_gyerek_fagyi.com.png`,
    `${BASE}/mackospalcika_gyerekjegkrem_macko_csoki_gyerek_fagyi.com.png`,
    `${BASE}/limescsorbet_gyerekjegkrem_lime_szines_topping_gyerek_fagyi.com.png`,
    `${BASE}/dinnyepalcika_gyerekjegkrem_gordinnye_palcika_gyerek_fagyi.com.png`,
    `${BASE}/jegkremszendvics_gyerekjegkrem_szines_keksz_gyerek_fagyi.com.png`,
    `${BASE}/mosolygoseper_gyerekjegkrem_arculatos_eper_gyerek_fagyi.com.png`,
    `${BASE}/ragerifagyi_gyerekjegkrem_ragcsalos_szines_gyerek_fagyi.com.png`,
    `${BASE}/minipohar_gyerekjegkrem_mini_poharak_szines_gyerek_fagyi.com.png`,
    `${BASE}/csokibananpalcika_fagyi_gyerekjegkrem_csokolade_banan_palcika_fagyi.com.png`,
    `${BASE}/epresSzivfagyi_gyerekjegkrem_epersziv_gyerek_hideg_desszert_fagyi.com.png`,
    `${BASE}/szivarvanyosfagyi_gyerekjegkrem_szivarvany_gyerek_hideg_desszert_fagyi.com.png`,
  ],
  "Gelato": [
    `${BASE}/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.png`,
    `${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png`,
    `${BASE}/stracciatellafagyi_olaszgelato_jegkremstracciatella_gelato_fagyi.com.png`,
    `${BASE}/tiramisugelato_olaszfagyi_jegkremtiramisubol_gelato_fagyi.com.png`,
    `${BASE}/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.png`,
    `${BASE}/mandulakremes_gelato_fagyi_olasz_jegkrem_mandula_gelato_fagyi.com.png`,
    `${BASE}/pisztaciaFugegelato_fagyi_olasz_jegkrem_pisztacia_fuge_fagyi.com.png`,
    `${BASE}/pisztaciaMezes_gorogfagyi_jegkrempisztaciabol_mez_gorog_fagyi.com.png`,
    `${BASE}/pisztacia_jegkrem_pisztaciasfagylalt_olasz_hideg_desszert_fagyi.com.png`,
    `${BASE}/pisztaciaiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.png`,
  ],
  "Sorbet": [
    `${BASE}/sorbet_gyumolcsfagylalt_jegkrem_huto_hideg_desszert_fagyi.com.png`,
    `${BASE}/malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/citromosfagyi_jegkremcitrombol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/mangosfagyi_jegkremmangossorbet_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/feketeribizli_sorbet_fagyi_jegkremribizlibol_ribizli_sorbet_fagyi.com.png`,
    `${BASE}/ananaszkokusz_sorbet_fagyi_jegkrem_ananasz_kokusz_tropikus_fagyi.com.png`,
    `${BASE}/sargadinnyesorbet_fagyi_jegkremsargadinnyebol_sargadinnye_sorbet_fagyi.com.png`,
    `${BASE}/vernancssorbet_fagyi_jegkremvernarancsbol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/bodzacitromos_fagyi_jegkrembodzabol_bodza_citrom_sorbet_fagyi.com.png`,
    `${BASE}/hibiszkuszfagyi_jegkremhibiszkuszbol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/granatalmasfagyi_jegkremgranatalmabol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/chilimangos_sorbet_fagyi_jegkremmangobol_csipis_mango_sorbet_fagyi.com.png`,
    `${BASE}/pezsgossorbet_fagyi_alkoholosjegkrem_pezsgoepersorbet_felnott_fagyi.com.png`,
    `${BASE}/limoncellofagyi_alkoholossorbet_limoncello_olasz_hideg_fagyi.com.png`,
  ],
  "Parfé": [
    `${BASE}/parfe_fagyasztottdesszert_jegkrem_elegans_hideg_fagyi.com.png`,
    `${BASE}/csokoladeparfe_fagyi_jegkremcsokoladebol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/malnas_rozsaparfe_fagyi_jegkremmalnabol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/gesztenyesparfe_fagyi_jegkremgesztenyebol_parfe_hideg_desszert_fagyi.com.png`,
    `${BASE}/tiramisuparfe_fagyi_jegkremtiramisubol_kave_parfe_fagyi.com.png`,
    `${BASE}/citromosparfe_fagyi_jegkremcitrombol_parfe_hideg_desszert_fagyi.com.png`,
  ],
  "Granita": [
    `${BASE}/granita_sziciliai_jegkrem_jeges_hideg_desszert_fagyi.com.png`,
    `${BASE}/kavesgranita_fagyi_jegkremkavebol_sziciliai_granita_fagyi.com.png`,
    `${BASE}/citromsbazsalikomgranita_fagyi_jegkrem_citrom_bazsalikom_granita_fagyi.com.png`,
    `${BASE}/dinnyesgranita_fagyi_jegkremdinnyebol_granita_hideg_desszert_fagyi.com.png`,
    `${BASE}/aperolgranita_fagyi_alkoholosgranita_aperol_olasz_hideg_fagyi.com.png`,
  ],
  "Gyümölcs": [
    `${BASE}/gyumolcsfagylalt_friss_jegkrem_natur_hideg_desszert_fagyi.com.png`,
    `${BASE}/epresfagyi_jegkremeperbol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/mangosfagyi_jegkremmangossorbet_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/barackos_fagyi_jegkrembarackbol_szilvabarack_hideg_desszert_fagyi.com.png`,
    `${BASE}/afonyasfagyi_jegkremafonyabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/cseresznyesfagyi_jegkremcseresznyebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/banan_jegkrem_bananfagylalt_tropikas_hideg_desszert_fagyi.com.png`,
    `${BASE}/passiogyumolcsfagyi_jegkrempassiobol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/pitayafagyi_sarkanygyumolcs_jegkrem_tropikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/dinnye_jegkrem_gorogdinnye_fagylalt_nyari_hideg_desszert_fagyi.com.png`,
    `${BASE}/granatalmasfagyi_jegkremgranatalmabol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/licsirosafagyi_jegkremlichibol_licsi_tropikas_hideg_desszert_fagyi.com.png`,
    `${BASE}/erdeigyumolcsfagyi_jegkrmerdeibogyo_begyos_hideg_desszert_fagyi.com.png`,
    `${BASE}/szilvasfahejjasfagyi_jegkremszilvabol_szilva_fahej_hideg_desszert_fagyi.com.png`,
  ],
  "Vegán": [
    `${BASE}/veganfagylalt_novenyialapu_jegkrem_egeszseg_hideg_desszert_fagyi.com.png`,
    `${BASE}/kokuszertagyi_veganjegkrem_kokuszbol_vegan_hideg_desszert_fagyi.com.png`,
    `${BASE}/avokadofagyi_veganjegkrem_avokadobol_vegan_hideg_desszert_fagyi.com.png`,
    `${BASE}/bananicecream_veganjegkrem_bananbol_nicecream_hideg_desszert_fagyi.com.png`,
    `${BASE}/acaifagyi_veganjegkrem_acaibol_superfood_hideg_desszert_fagyi.com.png`,
    `${BASE}/kesudiofagyi_veganjegkrem_kesudiobol_vegan_hideg_desszert_fagyi.com.png`,
    `${BASE}/mangosfagyi_jegkremmangossorbet_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/sorbet_gyumolcsfagylalt_jegkrem_huto_hideg_desszert_fagyi.com.png`,
  ],
  "Cukormentes": [
    `${BASE}/cukormentesfagylalt_jegkrem_eritrit_hideg_desszert_fagyi.com.png`,
    `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietas_gorogjoghurt_fagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietascitromos_joghurtfagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietas_fagylalt_jegkrem_keves_kaloria_hideg_desszert_fagyi.com.png`,
    `${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png`,
  ],
  "Diétás": [
    `${BASE}/dietas_fagylalt_jegkrem_keves_kaloria_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietas_gorogjoghurt_fagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietascitromos_joghurtfagyi_jegkremjoghurtbol_dietas_hideg_desszert_fagyi.com.png`,
    `${BASE}/cukormentesfagylalt_jegkrem_eritrit_hideg_desszert_fagyi.com.png`,
    `${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png`,
    `${BASE}/zoldalmagyomberfagyi_jegkremalmagyomberbol_sorbet_hideg_desszert_fagyi.com.png`,
  ],
  "Keto": [
    `${BASE}/keto_fagylalt_jegkrem_szenhidratmentes_hideg_desszert_fagyi.com.png`,
    `${BASE}/ketocsokisfagyi_ketojegkrem_ketocsoki_szenhidratmentes_fagyi.com.png`,
    `${BASE}/ketokremsajtosfagyi_ketojegkrem_szenhidratmentes_keto_desszert_fagyi.com.png`,
    `${BASE}/ketomgyorovajas_fagyi_ketojegkrem_mogyorovaj_keto_fagyi.com.png`,
  ],
  "Cukorbeteg": [
    `${BASE}/cukorbeteg_fagylalt_diabetikus_jegkrem_hideg_desszert_fagyi.com.png`,
    `${BASE}/cukorbetegalmas_fagyi_diabetikus_jegkrem_almas_diabet_desszert_fagyi.com.png`,
    `${BASE}/cukormentesfagylalt_jegkrem_eritrit_hideg_desszert_fagyi.com.png`,
    `${BASE}/cukormentesepresfagyi_jegkremberitol_cukormentes_hideg_desszert_fagyi.com.png`,
    `${BASE}/dietas_fagylalt_jegkrem_keves_kaloria_hideg_desszert_fagyi.com.png`,
    `${BASE}/zoldalmagyomberfagyi_jegkremalmagyomberbol_sorbet_hideg_desszert_fagyi.com.png`,
  ],
  "Protein": [
    `${BASE}/protein_fagylalt_feherjes_jegkrem_sport_hideg_desszert_fagyi.com.png`,
    `${BASE}/proteincsokisfagyi_feherjesjegkrem_protein_csoki_sport_fagyi.com.png`,
    `${BASE}/proteinvanilias_fagyi_feherjesjegkrem_protein_vanilia_sport_fagyi.com.png`,
    `${BASE}/skyrtfagyi_izlandijegkrem_skyr_feherje_sport_hideg_desszert_fagyi.com.png`,
  ],
  "Tölcséres": [
    `${BASE}/tolcseres_fagylalt_jegkrem_waffle_hideg_desszert_fagyi.com.png`,
    `${BASE}/waffletolcser_fagyi_tolcsersjegkrem_waffle_fagylalt_tolcser_fagyi.com.png`,
    `${BASE}/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.png`,
    `${BASE}/feketetolcser_fagyi_szenes_jegkrem_kulonleges_tolcser_fagyi.com.png`,
    `${BASE}/pisztaciagelato_olaszfagyi_jegkrempisztaciabol_gelato_fagyi.com.png`,
    `${BASE}/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/klasszikus_fagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.png`,
  ],
  "Sundae": [
    `${BASE}/sundae_fagylalt_jegkrem_ontettel_hideg_desszert_fagyi.com.png`,
    `${BASE}/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.png`,
    `${BASE}/bananasplit_fagyi_jegkrem_banan_sundae_hideg_desszert_fagyi.com.png`,
    `${BASE}/oreosundae_fagyi_jegkrem_oreo_keksz_sundae_hideg_desszert_fagyi.com.png`,
    `${BASE}/karamellaspekan_fagyi_jegkrem_karamell_pekan_sundae_fagyi.com.png`,
  ],
  "Prémium": [
    `${BASE}/premium_fagylalt_luxusjegkrem_gurme_hideg_desszert_fagyi.com.png`,
    `${BASE}/safranyfagyi_premiumjegkrem_safranyszal_perzsa_luxus_fagyi.com.png`,
    `${BASE}/szarvasgombasfagyi_premiumjegkrem_szarvasgomba_luxus_desszert_fagyi.com.png`,
    `${BASE}/valrhonafagyi_premiumjegkrem_valrhonacsokolade_luxus_fagyi.com.png`,
    `${BASE}/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.png`,
    `${BASE}/pekandios_karamellfagyi_jegkrempekanbol_pekan_karamell_fagyi.com.png`,
    `${BASE}/diosmezespralinas_fagyi_jegkremDiobol_mez_dio_praline_fagyi.com.png`,
    `${BASE}/ricottamezes_narancs_fagyi_jegkremricottabol_narancs_fagyi.com.png`,
  ],
  "Alkoholos": [
    `${BASE}/alkoholos_fagylalt_jegkrem_felnott_hideg_desszert_fagyi.com.png`,
    `${BASE}/whiskysfagyi_alkoholosjegkrem_whiskykaramell_felnott_desszert_fagyi.com.png`,
    `${BASE}/pezsgossorbet_fagyi_alkoholosjegkrem_pezsgoepersorbet_felnott_fagyi.com.png`,
    `${BASE}/limoncellofagyi_alkoholossorbet_limoncello_olasz_hideg_fagyi.com.png`,
    `${BASE}/rumosfagyi_alkoholosjegkrem_rum_tropikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/aperolgranita_fagyi_alkoholosgranita_aperol_olasz_hideg_fagyi.com.png`,
    `${BASE}/meggyesamarettofagyi_jegkremmeggybol_meggy_amaretto_fagyi.com.png`,
    `${BASE}/tokajikortesfagyi_boros_jegkrem_tokaji_korte_bor_fagyi.com.png`,
  ],
  "Különleges": [
    `${BASE}/kulonleges_fagylalt_jegkrem_egzotikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/feketefagyi_aktivszenes_jegkrem_kulonleges_fekete_desszert_fagyi.com.png`,
    `${BASE}/fekete_szezamfagyi_japanjegkrem_szezam_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/ubefagyi_lilajegkrem_ubeyam_kulonleges_hideg_desszert_fagyi.com.png`,
    `${BASE}/spirulinafagyi_kekjegkrem_spirulina_kulonleges_kek_desszert_fagyi.com.png`,
    `${BASE}/kurkumasfagyi_aranyjegkrem_kurkuma_superfood_hideg_desszert_fagyi.com.png`,
    `${BASE}/mochifagyi_japanjegkrem_mochi_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/misosfagyi_japankaramell_jegkremmiso_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/pitayafagyi_sarkanygyumolcs_jegkrem_tropikus_hideg_desszert_fagyi.com.png`,
    `${BASE}/hibiszkuszfagyi_jegkremhibiszkuszbol_sorbet_hideg_desszert_fagyi.com.png`,
    `${BASE}/licsirosafagyi_jegkremlichibol_licsi_tropikas_hideg_desszert_fagyi.com.png`,
    `${BASE}/rozsasfagyi_jegkremrozsabol_rozsavizkardamon_hideg_desszert_fagyi.com.png`,
    `${BASE}/levendulasmezisfagyi_jegkremlevendulabol_levendula_hideg_desszert_fagyi.com.png`,
    `${BASE}/narancsviragos_mezesfagyi_jegkremnarancsviragsbol_mez_fagyi.com.png`,
    `${BASE}/matchafagyi_zoldteajegkrem_matcha_japan_hideg_desszert_fagyi.com.png`,
    `${BASE}/szarvasgombasfagyi_premiumjegkrem_szarvasgomba_luxus_desszert_fagyi.com.png`,
    `${BASE}/fugesbalzsamos_fagyi_jegkremfugebol_fuge_balzsam_fagyi.com.png`,
    `${BASE}/ricottamezes_narancs_fagyi_jegkremricottabol_narancs_fagyi.com.png`,
  ],
  "Klasszikus Fagylalt": [
    `${BASE}/klasszikus_fagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.png`,
    `${BASE}/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/vanilia_jegkrem_vaniliasfagylalt_bourbon_hideg_desszert_fagyi.com.png`,
    `${BASE}/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/csokolade_jegkrem_csokifagylalt_etcsokolade_hideg_desszert_fagyi.com.png`,
    `${BASE}/karamellesfagyi_jegkremkaramellebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/karamell_jegkrem_karamellfagylalt_sosskaramell_hideg_desszert_fagyi.com.png`,
    `${BASE}/mentascsokisfagyi_jegkremmentabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/menta_jegkrem_mentasfagylalt_frissito_hideg_desszert_fagyi.com.png`,
    `${BASE}/mogyorosfagyi_jegkremmogyorobol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/mogyoro_jegkrem_mogyorosfagylalt_olasz_hideg_desszert_fagyi.com.png`,
    `${BASE}/kekszeskremfagyi_jegkremkekszebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/fahejjasfagyi_jegkremfahejbol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/soskaramellfagyi_jegkremsooskaramellebol_salted_caramel_desszert_fagyi.com.png`,
    `${BASE}/toffeefagyi_vajkaramell_jegkremtoffeebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/barnavajasfagyi_jegkrembarnavajabol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/kaves_jegkrem_kavesfagylalt_espresso_hideg_desszert_fagyi.com.png`,
    `${BASE}/kavesfagyi_espresso_jegkremkavebol_fagyi_hideg_desszert_fagyi.com.png`,
    `${BASE}/tiramisu_jegkrem_olasz_klasszikus_fagylalt_hideg_desszert_fagyi.com.png`,
  ],
};

// Per-recipe image overrides — wins over category pools and keyword matching.
// Use when the pool assignment would produce a clearly wrong image for a specific recipe.
const RECIPE_OVERRIDES: Record<number, string> = {
  3: `${BASE}/csokisparfe_surucsoki_jegkremparfe_belgacsokolade_hideg_desszert_fagyi.com.png`,
};

export function getRecipeImage(recipe: Recipe): string {
  // 0. Recipe-specific override — highest priority, used to fix individual mismatches.
  if (RECIPE_OVERRIDES[recipe.id]) {
    return RECIPE_OVERRIDES[recipe.id];
  }

  // 1. Category-first: each category has its own thematic pool.
  //    This guarantees that e.g. all Gyerekeknek recipes use only kids images.
  const catPool = CATEGORY_POOLS[recipe.category];
  if (catPool && catPool.length > 0) {
    return catPool[recipe.id % catPool.length];
  }

  // 2. Keyword matching: normalize + remove Hungarian accents for robust matching
  const norm = (s: string) => s.toLowerCase()
    .replace(/á/g, "a").replace(/é/g, "e").replace(/í/g, "i")
    .replace(/ó/g, "o").replace(/ö/g, "o").replace(/ő/g, "o")
    .replace(/ú/g, "u").replace(/ü/g, "u").replace(/ű/g, "u");

  const combined = norm(recipe.title + " " + recipe.keywords.join(" ") + " " + recipe.description);

  for (const entry of KEYWORD_POOLS) {
    if (entry.keys.some((k) => combined.includes(norm(k)))) {
      // Use recipe.id to pick a DIFFERENT image from the pool for each recipe
      return entry.paths[recipe.id % entry.paths.length];
    }
  }

  // 3. Fallback: stride-11 walk over full image pool.
  // gcd(11, 180) = 1 → first repeat at id+180, so any 12-card page has all unique images.
  const idx = (recipe.id * 11) % ALL_RECIPE_IMAGES.length;
  return ALL_RECIPE_IMAGES[idx];
}

export function getFlavorInfo(recipe: Recipe): FlavorInfo {
  const combined = (recipe.title + " " + recipe.keywords.join(" ")).toLowerCase();

  if (combined.includes("eper") || combined.includes("szam\u00f3ca") || combined.includes("strawberry"))
    return { ingredientEmoji: "🍓", gradient: "from-pink-200 via-rose-100 to-pink-50", scoopColor: "#f9a8d4", scoopColor2: "#fecdd3" };
  if (combined.includes("m\u00e1lna") || combined.includes("raspberry") || combined.includes("lampone"))
    return { ingredientEmoji: "🍇", gradient: "from-fuchsia-200 via-pink-100 to-rose-50", scoopColor: "#e879f9", scoopColor2: "#f0abfc" };
  if (combined.includes("csoki") || combined.includes("csokolád\u00e9") || combined.includes("chocolate") || combined.includes("cioccolato"))
    return { ingredientEmoji: "🍫", gradient: "from-amber-900/20 via-orange-100 to-amber-50", scoopColor: "#92400e", scoopColor2: "#b45309" };
  if (combined.includes("van\u00edlia") || combined.includes("vanilla") || combined.includes("fior di latte"))
    return { ingredientEmoji: "🌿", gradient: "from-yellow-100 via-amber-50 to-yellow-50", scoopColor: "#fef3c7", scoopColor2: "#fde68a" };
  if (combined.includes("piszt\u00e1cia") || combined.includes("pistachio") || combined.includes("pistacchio"))
    return { ingredientEmoji: "🥜", gradient: "from-green-200 via-emerald-100 to-green-50", scoopColor: "#86efac", scoopColor2: "#4ade80" };
  if (combined.includes("mang\u00f3") || combined.includes("mango"))
    return { ingredientEmoji: "🥭", gradient: "from-orange-200 via-amber-100 to-yellow-50", scoopColor: "#fb923c", scoopColor2: "#fdba74" };
  if (combined.includes("citrom") || combined.includes("lemon") || combined.includes("limone") || combined.includes("lime"))
    return { ingredientEmoji: "🍋", gradient: "from-yellow-200 via-lime-100 to-yellow-50", scoopColor: "#fef08a", scoopColor2: "#fde047" };
  if (combined.includes("k\u00f3kusz") || combined.includes("coconut") || combined.includes("cocco"))
    return { ingredientEmoji: "🥥", gradient: "from-sky-100 via-blue-50 to-cyan-50", scoopColor: "#e0f2fe", scoopColor2: "#bae6fd" };
  if (combined.includes("ban\u00e1n") || combined.includes("banana"))
    return { ingredientEmoji: "🍌", gradient: "from-yellow-200 via-yellow-100 to-amber-50", scoopColor: "#fef08a", scoopColor2: "#fde047" };
  if (combined.includes("anan\u00e1sz") || combined.includes("pineapple") || combined.includes("ananas"))
    return { ingredientEmoji: "🍍", gradient: "from-yellow-300 via-lime-100 to-green-50", scoopColor: "#fde047", scoopColor2: "#a3e635" };
  if (combined.includes("\u0151szibarack") || combined.includes("barackos") || combined.includes("s\u00e1rgabarack") || combined.includes("peach"))
    return { ingredientEmoji: "🍑", gradient: "from-orange-100 via-amber-50 to-orange-50", scoopColor: "#fed7aa", scoopColor2: "#fdba74" };
  if (combined.includes("alma") || combined.includes("apple"))
    return { ingredientEmoji: "🍎", gradient: "from-red-100 via-rose-50 to-pink-50", scoopColor: "#fca5a5", scoopColor2: "#f87171" };
  if (combined.includes("k\u00f6rte") || combined.includes("pear") || combined.includes("pera"))
    return { ingredientEmoji: "🍐", gradient: "from-lime-200 via-green-100 to-emerald-50", scoopColor: "#bbf7d0", scoopColor2: "#86efac" };
  if (combined.includes("szeder") || combined.includes("blackberry") || combined.includes("more"))
    return { ingredientEmoji: "🫐", gradient: "from-violet-200 via-purple-100 to-indigo-50", scoopColor: "#c4b5fd", scoopColor2: "#a78bfa" };
  if (combined.includes("\u00e1fonya") || combined.includes("blueberry"))
    return { ingredientEmoji: "🫐", gradient: "from-blue-200 via-indigo-100 to-blue-50", scoopColor: "#93c5fd", scoopColor2: "#60a5fa" };
  if (combined.includes("ribizli") || combined.includes("currant"))
    return { ingredientEmoji: "🍒", gradient: "from-red-200 via-rose-100 to-pink-50", scoopColor: "#fca5a5", scoopColor2: "#f87171" };
  if (combined.includes("dinnye") || combined.includes("watermelon") || combined.includes("melon"))
    return { ingredientEmoji: "🍉", gradient: "from-red-100 via-green-50 to-emerald-50", scoopColor: "#fca5a5", scoopColor2: "#bbf7d0" };
  if (combined.includes("gesztenye") || combined.includes("chestnut") || combined.includes("marron"))
    return { ingredientEmoji: "🌰", gradient: "from-amber-200 via-orange-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#b45309" };
  if (combined.includes("di\u00f3") || combined.includes("walnut") || combined.includes("mogyor\u00f3") || combined.includes("hazelnut") || combined.includes("nocciola"))
    return { ingredientEmoji: "🥜", gradient: "from-amber-200 via-yellow-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#fbbf24" };
  if (combined.includes("k\u00e1v\u00e9") || combined.includes("espresso") || combined.includes("coffee") || combined.includes("tiramisu") || combined.includes("kahlua"))
    return { ingredientEmoji: "☕", gradient: "from-amber-900/20 via-stone-100 to-amber-50", scoopColor: "#78350f", scoopColor2: "#92400e" };
  if (combined.includes("matcha") || combined.includes("z\u00f6ldtea") || combined.includes("green tea"))
    return { ingredientEmoji: "🍵", gradient: "from-green-300 via-emerald-100 to-green-50", scoopColor: "#4ade80", scoopColor2: "#86efac" };
  if (combined.includes("levendula") || combined.includes("lavender"))
    return { ingredientEmoji: "💜", gradient: "from-violet-200 via-purple-100 to-violet-50", scoopColor: "#c4b5fd", scoopColor2: "#ddd6fe" };
  if (combined.includes("r\u00f3zsa") || combined.includes("rose"))
    return { ingredientEmoji: "🌹", gradient: "from-rose-200 via-pink-100 to-rose-50", scoopColor: "#fda4af", scoopColor2: "#fecdd3" };
  if (combined.includes("m\u00e9z") || combined.includes("honey") || combined.includes("miele"))
    return { ingredientEmoji: "🍯", gradient: "from-yellow-200 via-amber-100 to-yellow-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("s\u00fct\u0151t\u00f6k") || combined.includes("pumpkin"))
    return { ingredientEmoji: "🎃", gradient: "from-orange-200 via-amber-100 to-orange-50", scoopColor: "#fb923c", scoopColor2: "#fdba74" };
  if (combined.includes("fah\u00e9j") || combined.includes("cinnamon") || combined.includes("cannella"))
    return { ingredientEmoji: "🍂", gradient: "from-orange-200 via-amber-100 to-yellow-50", scoopColor: "#d97706", scoopColor2: "#f59e0b" };
  if (combined.includes("passi\u00f3") || combined.includes("marakuja") || combined.includes("passion"))
    return { ingredientEmoji: "🌺", gradient: "from-orange-200 via-yellow-100 to-amber-50", scoopColor: "#fb923c", scoopColor2: "#fbbf24" };
  if (combined.includes("rum") || combined.includes("whisky") || combined.includes("bourbon") || combined.includes("alkohol") || combined.includes("p\u00e1linka") || combined.includes("limoncello"))
    return { ingredientEmoji: "🥃", gradient: "from-amber-200 via-orange-100 to-amber-50", scoopColor: "#b45309", scoopColor2: "#d97706" };
  if (combined.includes("hibiszkusz") || combined.includes("hibiscus"))
    return { ingredientEmoji: "🌸", gradient: "from-rose-200 via-pink-100 to-fuchsia-50", scoopColor: "#fb7185", scoopColor2: "#f43f5e" };
  if (combined.includes("szilva") || combined.includes("plum"))
    return { ingredientEmoji: "🍇", gradient: "from-purple-200 via-violet-100 to-purple-50", scoopColor: "#a855f7", scoopColor2: "#c084fc" };
  if (combined.includes("f\u00fcge") || combined.includes("fig") || combined.includes("fico"))
    return { ingredientEmoji: "🍈", gradient: "from-purple-100 via-violet-50 to-pink-50", scoopColor: "#d8b4fe", scoopColor2: "#e9d5ff" };
  if (combined.includes("narancs") || combined.includes("orange") || combined.includes("arancia") || combined.includes("mandarin"))
    return { ingredientEmoji: "🍊", gradient: "from-orange-200 via-amber-100 to-orange-50", scoopColor: "#fb923c", scoopColor2: "#fed7aa" };
  if (combined.includes("avok\u00e1d\u00f3") || combined.includes("avocado"))
    return { ingredientEmoji: "🥑", gradient: "from-green-200 via-lime-100 to-emerald-50", scoopColor: "#4ade80", scoopColor2: "#86efac" };
  if (combined.includes("cseresznye") || combined.includes("cherry"))
    return { ingredientEmoji: "🍒", gradient: "from-red-200 via-rose-100 to-pink-50", scoopColor: "#ef4444", scoopColor2: "#f87171" };
  if (combined.includes("meggy"))
    return { ingredientEmoji: "🍒", gradient: "from-red-300 via-red-100 to-rose-50", scoopColor: "#dc2626", scoopColor2: "#ef4444" };
  if (combined.includes("karamell") || combined.includes("caramel") || combined.includes("tejkaramell") || combined.includes("dulce"))
    return { ingredientEmoji: "🍮", gradient: "from-amber-200 via-yellow-100 to-amber-50", scoopColor: "#d97706", scoopColor2: "#fbbf24" };
  if (combined.includes("m\u00e1k") || combined.includes("poppy"))
    return { ingredientEmoji: "🌸", gradient: "from-slate-200 via-gray-100 to-slate-50", scoopColor: "#94a3b8", scoopColor2: "#cbd5e1" };
  if (combined.includes("t\u00far\u00f3") || combined.includes("ricotta") || combined.includes("mascarpone"))
    return { ingredientEmoji: "🧀", gradient: "from-yellow-100 via-amber-50 to-yellow-50", scoopColor: "#fef9c3", scoopColor2: "#fef3c7" };
  if (combined.includes("s\u00e1fr\u00e1ny") || combined.includes("saffron") || combined.includes("zafferano"))
    return { ingredientEmoji: "🌼", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("gy\u00f6mb\u00e9r") || combined.includes("ginger") || combined.includes("zenzero"))
    return { ingredientEmoji: "🫚", gradient: "from-amber-100 via-yellow-50 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#fde68a" };
  if (combined.includes("szez\u00e1m") || combined.includes("sesame") || combined.includes("tahini"))
    return { ingredientEmoji: "🌾", gradient: "from-slate-200 via-stone-100 to-gray-50", scoopColor: "#44403c", scoopColor2: "#78716c" };
  if (combined.includes("bodza") || combined.includes("elderflower"))
    return { ingredientEmoji: "🌸", gradient: "from-violet-100 via-purple-50 to-pink-50", scoopColor: "#d8b4fe", scoopColor2: "#e9d5ff" };
  if (combined.includes("protein") || combined.includes("feh\u00e9rje"))
    return { ingredientEmoji: "💪", gradient: "from-blue-200 via-indigo-100 to-sky-50", scoopColor: "#60a5fa", scoopColor2: "#93c5fd" };
  if (combined.includes("keto"))
    return { ingredientEmoji: "⚡", gradient: "from-green-200 via-teal-100 to-cyan-50", scoopColor: "#2dd4bf", scoopColor2: "#5eead4" };
  if (combined.includes("veg\u00e1n") || combined.includes("vegan"))
    return { ingredientEmoji: "🌱", gradient: "from-emerald-200 via-green-100 to-teal-50", scoopColor: "#34d399", scoopColor2: "#6ee7b7" };
  if (combined.includes("di\u00e9t\u00e1s"))
    return { ingredientEmoji: "🥗", gradient: "from-lime-200 via-green-100 to-emerald-50", scoopColor: "#a3e635", scoopColor2: "#d9f99d" };
  if (combined.includes("cukorbeteg") || combined.includes("cukormentes"))
    return { ingredientEmoji: "💙", gradient: "from-sky-200 via-blue-100 to-cyan-50", scoopColor: "#38bdf8", scoopColor2: "#7dd3fc" };
  if (combined.includes("gyerek") || combined.includes("unicorn") || combined.includes("sziv\u00e1rv\u00e1ny"))
    return { ingredientEmoji: "🦄", gradient: "from-pink-200 via-purple-100 to-blue-50", scoopColor: "#f0abfc", scoopColor2: "#c4b5fd" };
  if (combined.includes("gelato"))
    return { ingredientEmoji: "🇮🇹", gradient: "from-green-100 via-white to-red-100", scoopColor: "#86efac", scoopColor2: "#fca5a5" };
  if (combined.includes("pr\u00e9mium") || combined.includes("luxus") || combined.includes("arany"))
    return { ingredientEmoji: "✨", gradient: "from-yellow-200 via-amber-100 to-orange-50", scoopColor: "#fbbf24", scoopColor2: "#f59e0b" };
  if (combined.includes("sorbet") || combined.includes("granita"))
    return { ingredientEmoji: "🧊", gradient: "from-sky-200 via-blue-100 to-cyan-50", scoopColor: "#7dd3fc", scoopColor2: "#bae6fd" };
  if (combined.includes("sundae") || combined.includes("parf\u00e9") || combined.includes("parfait"))
    return { ingredientEmoji: "🍨", gradient: "from-amber-100 via-yellow-50 to-pink-50", scoopColor: "#fde68a", scoopColor2: "#fda4af" };

  return { ingredientEmoji: "🍦", gradient: "from-pink-100 via-amber-50 to-yellow-50", scoopColor: "#fde68a", scoopColor2: "#fecdd3" };
}
