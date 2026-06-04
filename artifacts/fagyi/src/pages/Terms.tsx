import { SEOHead } from "@/components/shared/SEOHead";
import { motion } from "framer-motion";
import { Scale, Mail } from "lucide-react";

export default function Terms() {
  return (
    <>
      <SEOHead
        title="Felhasználási feltételek | fagyi.com"
        description="A fagyi.com felhasználási feltételei — szerzői jogok, tartalom védelme, tiltott felhasználás, irányadó jog."
        canonical="/felhasznalasi-feltetelek"
        noindex={true}
      />
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-br from-primary/10 via-background to-background py-20 border-b border-border">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Scale className="w-14 h-14 text-primary mx-auto mb-6" />
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
                Felhasználási feltételek
              </h1>
              <p className="text-muted-foreground text-lg">
                Hatályos: 2024. január 1-től &mdash; az 1999. évi LXXVI. törvény alapján
              </p>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-4 max-w-3xl py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="space-y-10"
          >

            <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-6">
              <p className="font-bold text-destructive text-lg mb-2">⚠️ Fontos figyelmeztetés</p>
              <p className="text-foreground leading-relaxed">
                A fagyi.com weboldalon megjelenő valamennyi tartalom — beleértve a szövegeket, képeket, fotókat, grafikákat, recepteket, adatbázisokat és az oldal arculatát — szerzői jogi védelem alatt áll. Engedély nélküli felhasználásuk tilos és jogi következményeket von maga után.
              </p>
            </div>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">1. A szolgáltatás leírása</h2>
              <p className="text-muted-foreground leading-relaxed">
                A fagyi.com (a továbbiakban: &bdquo;Weboldal&rdquo;) Magyarország fagylalt-felfedező portálja, amelyet kizárólag magánszemélyek tájékoztatási és szórakoztatási céllal jogosultak használni. A weboldalon való megjelenéssel a látogató (a továbbiakban: &bdquo;Felhasználó&rdquo;) elfogadja a jelen feltételeket.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">2. Szerzői jogok és szellemi tulajdon</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                A Weboldalon megjelenő valamennyi tartalom — így különösen, de nem kizárólag:
              </p>
              <ul className="space-y-2 text-muted-foreground list-disc list-inside mb-4">
                <li>szöveges tartalmak (cikkek, leírások, receptek, tippek)</li>
                <li>fényképek, képek, illusztrációk, grafikai elemek</li>
                <li>az oldal arculata, dizájnja, logója</li>
                <li>adatbázisok, összeállítások, kategorizációk</li>
                <li>szoftver kód és a weboldal funkcionális elemei</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                a fagyi.com szellemi tulajdonát képezik, és az <strong className="text-foreground">1999. évi LXXVI. törvény a szerzői jogról</strong> (Szjt.), valamint az Európai Unió vonatkozó irányelvei alapján szerzői jogi védelmet élveznek.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">3. Tiltott felhasználás</h2>
              <p className="text-muted-foreground mb-4">
                Az alábbi tevékenységek a fagyi.com előzetes írásbeli engedélye nélkül <strong className="text-foreground">szigorúan tilosak</strong>:
              </p>
              <div className="space-y-3">
                {[
                  "A Weboldalon található képek, fotók, illusztrációk reprodukálása, másolása, terjesztése, megjelenítése bármilyen formában és csatornán",
                  "A szöveges tartalmak — receptek, leírások, cikkek — részleges vagy teljes másolása, átdolgozása, fordítása",
                  "A Weboldal tartalmának kereskedelmi célú felhasználása, értékesítése vagy bérbeadása",
                  "A Weboldal tartalmának más weboldalon, közösségi médiában vagy nyomtatott formában való közzététele",
                  "A Weboldal adatbázisainak gépi úton (scraping, crawling) történő kinyerése",
                  "A Weboldal arculatának, logójának utánzása vagy megtévesztő felhasználása",
                  "A szerzői jelzések, védjegyek és copyright-megjegyzések eltávolítása",
                  "A Weboldalra mutató keretezési (framing) technikák alkalmazása",
                ].map((item, i) => (
                  <div key={i} className="flex gap-3 bg-destructive/5 border border-destructive/20 rounded-xl px-4 py-3">
                    <span className="text-destructive font-bold mt-0.5 flex-shrink-0">✕</span>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">4. Engedélyezett felhasználás</h2>
              <div className="space-y-3">
                {[
                  "A Weboldal tartalmának magáncélú, nem kereskedelmi böngészése és olvasása",
                  "Legfeljebb egy recept magáncélú, személyes felhasználásra történő kinyomtatása",
                  "A Weboldal tartalmára való hivatkozás (link), amennyiben a forrás egyértelműen megjelölésre kerül",
                  "Sajtó- és szerkesztői célú idézés, a forrás (fagyi.com) és az URL megjelölésével, az Szjt. 36. §-a szerinti mértékben",
                ].map((item, i) => (
                  <div key={i} className="flex gap-3 bg-primary/5 border border-primary/20 rounded-xl px-4 py-3">
                    <span className="text-primary font-bold mt-0.5 flex-shrink-0">✓</span>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">5. Felelősség kizárása</h2>
              <p className="text-muted-foreground leading-relaxed">
                A Weboldalon megjelenő receptek, tippek és tanácsok kizárólag tájékoztató jellegűek. A fagyi.com nem vállal felelősséget az ételkészítés során bekövetkező károkért, allergiás reakciókért vagy bármilyen egészségügyi következményért. Ételallergia vagy speciális étrend esetén minden esetben konzultáljon szakemberrel.
              </p>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                A Weboldal tartalma időszakosan frissül. A fagyi.com nem garantálja az adatok pontosságát, teljességét vagy naprakészségét, és nem vállal felelősséget az esetleges hibákból eredő károkért.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">6. Jogsértés esetén alkalmazandó szabályok</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                A jelen feltételek megsértése esetén a fagyi.com az alábbi jogait érvényesítheti:
              </p>
              <ul className="space-y-2 text-muted-foreground list-disc list-inside">
                <li>Abbahagyásra kötelezés (Szjt. 94. §)</li>
                <li>A jogsértés előtti állapot visszaállítása</li>
                <li>Vagyoni kártérítés, beleértve az elmaradt hasznot (Szjt. 94/A. §)</li>
                <li>A jogsértéssel elért gazdagodás kiadása</li>
                <li>Nem vagyoni (sérelemdíj) kártérítés (Ptk. 2:52. §)</li>
                <li>A jogsértő eszközök és termékek megsemmisítése</li>
              </ul>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                A fagyi.com fenntartja a jogot arra, hogy a jogsértőkkel szemben polgári és büntetőjogi eljárást kezdeményezzen.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">7. Alkalmazandó jog és joghatóság</h2>
              <p className="text-muted-foreground leading-relaxed">
                A jelen feltételekre a <strong className="text-foreground">magyar jog</strong> az irányadó. A felek esetleges jogvitáikat elsősorban tárgyalásos úton kísérlik meg rendezni. Ennek sikertelensége esetén a felek alávetik magukat a fagyi.com székhelye szerint illetékes magyar bíróság kizárólagos joghatóságának.
              </p>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Irányadó jogszabályok: az <strong className="text-foreground">1999. évi LXXVI. törvény a szerzői jogról</strong>, a <strong className="text-foreground">2013. évi V. törvény (Ptk.)</strong>, a <strong className="text-foreground">2001. évi CVIII. törvény</strong> az elektronikus kereskedelemről, valamint az EU vonatkozó irányelvei.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">8. Engedélykérés</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ha a fentieken túlmenő felhasználást tervez — pl. oktatási anyagokhoz, sajtóhoz, üzleti célú felhasználáshoz — kérjük, vegye fel velünk a kapcsolatot az engedély megkérése érdekében.
              </p>
              <a
                href="mailto:info@fagyi.com?subject=Engedélykérés – tartalom felhasználása"
                className="inline-flex items-center gap-3 bg-primary text-white font-bold px-8 py-4 rounded-full hover:bg-primary/90 transition-colors"
              >
                <Mail className="w-5 h-5" />
                Engedély kérése: info@fagyi.com
              </a>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">9. Feltételek módosítása</h2>
              <p className="text-muted-foreground leading-relaxed">
                A fagyi.com fenntartja a jogot a jelen feltételek egyoldalú módosítására. A módosítások a weboldalon való közzétételkor lépnek hatályba. A Weboldal folyamatos használata a módosított feltételek elfogadásának minősül.
              </p>
            </section>

          </motion.div>
        </div>
      </div>
    </>
  );
}
