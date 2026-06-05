import { SEOHead } from "@/components/shared/SEOHead";

export default function Privacy() {
  return (
    <div className="pt-24 pb-12 min-h-screen">
      <SEOHead 
        title="Adatvédelem" 
        description="Adatvédelmi tájékoztató" 
      />

      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-8">Adatvédelmi tájékoztató</h1>
        
        <div className="prose prose-orange max-w-none">
          <p>Hatályos: 2025. január 1-től</p>

          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">1. Általános rendelkezések</h2>
          <p>A palacsinta.com (továbbiakban: Szolgáltató) tiszteletben tartja a személyes adatok védelmét. Jelen tájékoztató bemutatja, hogyan kezeljük a weboldal látogatóinak adatait.</p>

          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">2. Kezelt adatok köre</h2>
          <p>A kapcsolatfelvételi űrlap használata során az alábbi adatokat kezeljük:</p>
          <ul>
            <li>Név</li>
            <li>E-mail cím</li>
            <li>Az üzenet tárgya és tartalma</li>
          </ul>
          <p>Ezeket az adatokat kizárólag a megkeresés megválaszolása céljából tároljuk.</p>

          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">3. Sütik (Cookie-k) használata</h2>
          <p>Weboldalunk alapvető működéséhez szükséges sütiket használunk. Harmadik féltől származó analitikai sütiket csak a felhasználó előzetes hozzájárulása esetén alkalmazunk.</p>

          <h2 className="font-serif text-2xl font-bold mt-8 mb-4">4. Jogorvoslat</h2>
          <p>A felhasználó kérheti adatainak törlését, módosítását, illetve tájékoztatást kérhet adatai kezeléséről az info@palacsinta.com címen.</p>
        </div>
      </div>
    </div>
  );
}
