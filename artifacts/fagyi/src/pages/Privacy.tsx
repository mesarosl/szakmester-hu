import { SEOHead } from "@/components/shared/SEOHead";
import { motion } from "framer-motion";
import { Shield, Mail, Phone } from "lucide-react";

export default function Privacy() {
  return (
    <>
      <SEOHead
        title="Adatvédelmi tájékoztató | fagyi.com"
        description="A fagyi.com adatvédelmi tájékoztatója — GDPR és az Infotv. szerinti tájékoztatás személyes adatok kezeléséről."
        canonical="/adatvedelem"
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
              <Shield className="w-14 h-14 text-primary mx-auto mb-6" />
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
                Adatvédelmi tájékoztató
              </h1>
              <p className="text-muted-foreground text-lg">
                Hatályos: 2024. január 1-től &mdash; a GDPR és az Infotv. előírásai szerint
              </p>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-4 max-w-3xl py-16 prose prose-neutral max-w-none">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="space-y-10"
          >

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">1. Az adatkezelő adatai</h2>
              <div className="bg-muted/50 rounded-2xl p-6 space-y-2 text-sm text-muted-foreground">
                <p><strong className="text-foreground">Megnevezés:</strong> fagyi.com</p>
                <p><strong className="text-foreground">Weboldal:</strong> https://fagyi.com</p>
                <p><strong className="text-foreground">E-mail:</strong> info@fagyi.com</p>
                <p><strong className="text-foreground">Telefon:</strong> +36 30 6547123</p>
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">2. Jogszabályi háttér</h2>
              <p className="text-muted-foreground leading-relaxed">
                A fagyi.com az alábbi jogszabályok alapján kezeli az Ön személyes adatait:
              </p>
              <ul className="mt-4 space-y-2 text-muted-foreground list-disc list-inside">
                <li>Az Európai Parlament és a Tanács (EU) 2016/679 rendelete (GDPR)</li>
                <li>Az információs önrendelkezési jogról és az információszabadságról szóló <strong>2011. évi CXII. törvény</strong> (Infotv.)</li>
                <li>Az elektronikus kereskedelmi szolgáltatásokról szóló <strong>2001. évi CVIII. törvény</strong></li>
                <li>A Polgári Törvénykönyvről szóló <strong>2013. évi V. törvény</strong> (Ptk.)</li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">3. Kezelt adatok és célok</h2>

              <h3 className="font-sans text-lg font-semibold text-foreground mt-6 mb-3">3.1 Kapcsolatfelvételi és hirdetési űrlap</h3>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left px-4 py-3 font-semibold text-foreground">Adat</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground">Cél</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground">Jogalap</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground">Megőrzés</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-muted-foreground">
                    <tr>
                      <td className="px-4 py-3">Név</td>
                      <td className="px-4 py-3">Kapcsolatfelvétel azonosítása</td>
                      <td className="px-4 py-3">Hozzájárulás (GDPR 6. cikk a) pont)</td>
                      <td className="px-4 py-3">5 év</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">E-mail cím</td>
                      <td className="px-4 py-3">Visszajelzés küldése</td>
                      <td className="px-4 py-3">Hozzájárulás (GDPR 6. cikk a) pont)</td>
                      <td className="px-4 py-3">5 év</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">Üzenet szövege</td>
                      <td className="px-4 py-3">Megkeresés kezelése</td>
                      <td className="px-4 py-3">Jogos érdek (GDPR 6. cikk f) pont)</td>
                      <td className="px-4 py-3">5 év</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">IP-cím (szerver log)</td>
                      <td className="px-4 py-3">Biztonság, visszaélés megelőzés</td>
                      <td className="px-4 py-3">Jogos érdek (GDPR 6. cikk f) pont)</td>
                      <td className="px-4 py-3">90 nap</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 className="font-sans text-lg font-semibold text-foreground mt-6 mb-3">3.2 Sütik (cookie-k)</h3>
              <p className="text-muted-foreground leading-relaxed">
                A fagyi.com kizárólag technikailag szükséges sütiket használ, amelyek a weboldal rendeltetésszerű működéséhez elengedhetetlenek. Analitikai vagy marketing célú sütiket jelenleg nem alkalmazunk.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">4. Adatfeldolgozók</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Az adatkezelési tevékenység során az alábbi adatfeldolgozókat vesszük igénybe:
              </p>
              <ul className="space-y-2 text-muted-foreground list-disc list-inside">
                <li><strong className="text-foreground">Tárhelyszolgáltató:</strong> a weboldal és szerverloga a tárhelyszolgáltatón kerül tárolásra</li>
                <li><strong className="text-foreground">E-mail szolgáltató (SMTP):</strong> a kapcsolatfelvételi üzenetek továbbítása céljából</li>
              </ul>
              <p className="mt-4 text-muted-foreground text-sm">
                Az adatfeldolgozók az adatokat kizárólag az adatkezelő utasításai szerint kezelhetik, önálló adatkezelési célra nem jogosultak.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">5. Az érintett jogai</h2>
              <p className="text-muted-foreground mb-4">
                A GDPR 15–22. cikkei és az Infotv. alapján Önt az alábbi jogok illetik meg:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: "Hozzáférés joga", desc: "Tájékoztatást kérhet a kezelt adatairól." },
                  { title: "Helyesbítés joga", desc: "Kérheti a pontatlan adatok kijavítását." },
                  { title: "Törlés joga", desc: "Kérheti adatai törlését (\"elfeledtetéshez való jog\")." },
                  { title: "Korlátozás joga", desc: "Kérheti az adatkezelés korlátozását." },
                  { title: "Hordozhatóság joga", desc: "Kérheti adatait géppel olvasható formátumban." },
                  { title: "Tiltakozás joga", desc: "Tiltakozhat a jogos érdeken alapuló kezelés ellen." },
                  { title: "Hozzájárulás visszavonása", desc: "A hozzájárulásán alapuló kezelést bármikor visszavonhatja." },
                  { title: "Panasztétel joga", desc: "Panaszt tehet a NAIH-nál (naih.hu)." },
                ].map((item) => (
                  <div key={item.title} className="bg-muted/40 rounded-xl p-4 border border-border">
                    <p className="font-semibold text-foreground text-sm mb-1">{item.title}</p>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">6. Adatbiztonság</h2>
              <p className="text-muted-foreground leading-relaxed">
                A fagyi.com megfelelő technikai és szervezési intézkedésekkel gondoskodik az adatok biztonságáról, a jogosulatlan hozzáférés, megváltoztatás, továbbítás, törlés vagy megsemmisítés megakadályozása érdekében. A weboldal HTTPS-en keresztül érhető el, a szerverek tűzfallal védett környezetben működnek.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">7. Adatvédelmi hatóság</h2>
              <div className="bg-muted/50 rounded-2xl p-6 text-sm text-muted-foreground space-y-1">
                <p><strong className="text-foreground">Nemzeti Adatvédelmi és Információszabadság Hatóság (NAIH)</strong></p>
                <p>Cím: 1055 Budapest, Falk Miksa utca 9–11.</p>
                <p>Postacím: 1363 Budapest, Pf.: 9.</p>
                <p>Telefon: +36 (30) 683-5969</p>
                <p>E-mail: ugyfelszolgalat@naih.hu</p>
                <p>Web: <a href="https://naih.hu" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">naih.hu</a></p>
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">8. Tájékoztató módosítása</h2>
              <p className="text-muted-foreground leading-relaxed">
                A fagyi.com fenntartja a jogot a jelen tájékoztató egyoldalú módosítására. A módosítások a weboldalon való közzétételkor lépnek hatályba. Folyamatos igénybevétel esetén az érintett elfogadja a módosított feltételeket.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">9. Kapcsolat</h2>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="mailto:info@fagyi.com" className="flex items-center gap-3 bg-primary/10 hover:bg-primary/20 transition-colors rounded-2xl px-6 py-4 text-primary font-semibold">
                  <Mail className="w-5 h-5" /> info@fagyi.com
                </a>
                <a href="tel:+36306547123" className="flex items-center gap-3 bg-muted hover:bg-muted/80 transition-colors rounded-2xl px-6 py-4 text-foreground font-semibold">
                  <Phone className="w-5 h-5" /> +36 30 6547123
                </a>
              </div>
            </section>

          </motion.div>
        </div>
      </div>
    </>
  );
}
