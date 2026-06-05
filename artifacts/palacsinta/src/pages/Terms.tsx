import { SEOHead } from "@/components/shared/SEOHead";

export default function Terms() {
  return (
    <div className="pt-24 pb-12 min-h-screen">
      <SEOHead 
        title="Felhasználási feltételek" 
        description="Felhasználási feltételek és jogi nyilatkozat" 
      />

      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-8">Felhasználási feltételek</h1>
        
        <div className="prose prose-orange max-w-none">
          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">1. A szolgáltatás célja</h2>
          <p>A palacsinta.com egy ingyenesen elérhető gasztronómiai portál, melynek célja receptek, tippek és információk megosztása a magyarországi palacsinta kultúrával kapcsolatban.</p>

          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">2. Szerzői jogok</h2>
          <p>A weboldalon található minden tartalom (szöveg, recept, dizájn) a Szolgáltató szellemi tulajdonát képezi, vagy a megfelelő jogtulajdonos engedélyével kerültek közzétételre. A tartalmak másolása, átdolgozása kizárólag a forrás (palacsinta.com) egyértelmű, linkkel ellátott megjelölésével engedélyezett.</p>

          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">3. Felelősségkizárás</h2>
          <p>A weboldalon található receptek és tippek tájékoztató jellegűek. A Szolgáltató nem vállal felelősséget a receptek elkészítéséből fakadó esetleges károkért (pl. ételallergia, konyhai balesetek). Az éttermekről (palacsintázókról) közölt információk (nyitvatartás, elérhetőségek) a közzététel időpontjában helytállóak, azok változásáért felelősséget nem vállalunk.</p>

          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">4. Külső hivatkozások</h2>
          <p>A portálon elhelyezett, más weboldalakra mutató linkek (ideértve a hirdetéseket is) tartalmáért a Szolgáltató nem felel.</p>
        </div>
      </div>
    </div>
  );
}
