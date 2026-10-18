# Szakmester.hu – éles javítások és SEO-utóellenőrzés

Időpont: 2026. október 18., Europe/Vienna. Hatókör: kizárólag szakmester.hu.
Ez részleges javítási lezárás, nem a teljes platform készre jelentése.
A meglévő arculatot, jóváhagyott kategóriákat, felhasználói adatokat és funkciókat megőriztük.

## Elvégzett és élesen ellenőrzött javítások

- **Piactéri belépő:** az asztali és mobilmenü „Online piac és bérlés” linkje
  a működő piactérre vezet. A mobilos kattintás után 635 kategóriagomb töltődött be:
  535 eladási és 100 bérlési kategória. A korábbi bemutató külön linkkel elérhető maradt.
- **Hirdetési érdeklődés:** a külön visszahívási űrlap az eredeti, védett kapcsolatküldő
  végponthoz kapcsolódik. Kötelező mezők, kifejezett adatkezelési hozzájárulás, CSRF,
  eredetellenőrzés és a meglévő forgalomkorlát védi. Az űrlap csak a végpont
  előkészítése után engedélyeződik; nem tesz közzé hirdetést vagy munkát.
  Böngészőben az üres adatlap érvénytelen; szimulált 503-as küldési hibánál a beírás
  megmaradt és az újrapróbálás működött. Valódi hibás kérés: 422; hibás eredet: 403.
  A sikeres válasz és az ismételt beküldés védelme helyi automatizált próbában igazolt.
  **Új valódi e-mailt nem küldtünk, postafiókba érkezést nem állítunk.**
- **404:** a nem létező tiszta URL valódi HTTP 404-et ad. A régi hash-es átirányítás
  után is megmarad a látható hiba és a noindex. Érvényes oldalra navigálva a hibablokk
  eltűnik, az indexelési beállítás helyreáll.
- **Statisztikai export:** a nyilvános kategóriaszám az aktuális katalógusból 194,
  nem a régi export 119-es értéke. Más számlálót és annak eredeti időpontját nem
  alakítottuk át friss adatnak látszó értékké.
- **SEO-fejléc:** a kategóriák és alkategóriák már a szervertől saját címet,
  leírást, kanonikus címet és JavaScript nélküli tartalmi tartalékot kapnak.
  A jóváhagyott kategórialeírásokat nem írtuk át.
- **Külön oldalak:** saját fejlécet kapott a hirdetési érdeklődés, a szabályzat,
  a biztosítási tájékoztató és a Munkabörze-tájékoztató. Az eladási és bérlési
  nézetnek külön címe és típust megtartó kanonikus URL-je van.
- **Régi belépők:** a korábbi mester- és munkakereső-regisztrációs címek
  a már létező megfelelő belépőkre irányítanak. A munkakeresői kódzár megmaradt.

## A 258 címes SEO-mérés

| Mutató | Javítás előtt | Javítás után |
| --- | ---: | ---: |
| Vizsgált cím | 258 | 258 |
| Hálózati vagy hibás HTTP-eredmény a vizsgált készletben | 0 | 0 |
| Főoldali címet használó oldal | 241 | 1 |
| Egyedi oldalcím | — | 257 |
| Literal `__SZ_TITLE__` cím | 2 | 0 |
| Hiányos fejlécű nyilvános tartalomoldal | 2 | 0 |

A megmaradt címismétlés egy szándékos átirányítás:
`/munkaborze` és a hosszú Munkabörze-cím ugyanazt a végső oldalt jelenti.
A két regisztrációs cím nem nyilvános tartalmi SEO-céloldal: átirányítás után
noindex jelzésű belépők, nem igényelnek tartalomoldali Open Graph-fejlécet.
A hiányzó tesztcím külön mérésben 404, ezért nem része a 258 létező URL hibaszámának.

## Nem lezárt pontok

- **U02:** a nyilvános Munkabörze teljes munkafeladási és értesítési folyamata
  nem lett most megnyitva. Az előindítási korlátozás változatlan.
- **U03:** teljes kosár, eladónkénti rendelés, külön bérlési kérelem,
  termékváltozatok és tulajdonosi keretek teljes működése ezzel nem lett igazolva.
- **U05:** az Árjegyzékhez a jóváhagyott díjak és részletes üzleti feltételek szükségesek.
- **U06:** az üzemeltetői, cím- és tárhelyadatok hitelesítése szükséges.
  A Replit megnevezés egyszerű cseréje nem javítaná a mellette álló amerikai címet;
  nem találtunk ki új cégadatot.
- A kategórialeírásokban meglévő üzleti vagy garanciaígéreteket ez a technikai
  javítás nem hitelesíti és nem írja át.
- Nem történt bejelentkezett admin/mester CRUD-, teljes rendelési, SOS-riasztási
  vagy valódi új levélkézbesítési teszt.
- A www nélküli cím szolgáltatói átirányításának minden mélylinkre kiterjedő
  helyessége nem következik a www címen végzett ellenőrzésből.

## Biztonságos kiadás és bizonyítékok

A Loopia-fájlok friss mentéséhez viszonyított lenyomatellenőrzés, ideiglenes
feltöltés, visszaolvasás és átnevezés történt. Nem töltöttünk fel vagy írtunk felül
fiók-, rendelés-, katalógus- vagy adminadatot. A testvéroldalak nem változtak.

Bizonyítékok: `generated-artifacts/hu-second-repair/`:
`seo-before.json`, `seo-after.json`, `release.json`, `followup-release.json`,
`browser-after.json` (első visszamérés), `browser-followup.json` (404 javítás),
`advertising-final.json` (végső űrlappróba), és a képek.
