# Saját hirdetés javítása – UI-szerződés

A Szakmester.hu magyar piactér: a feladó ugyanabban a fiókban javít, a főadmin pedig összehasonlít és jóváhagy. **Csak jóváhagyás után publikus**; az elutasítás megőrzi a régi hirdetést. A kapcsolatok és csomagok nem szerkeszthetők itt.

## UI-fájlok

Kizárólag ezeket építsd: `public/hirdetes-szerkesztes.php`, `public/css/ad-revisions.css`, `public/js/ad-revisions-owner.js`, `public/admin/ad-revisions-panel.php`, `public/js/ad-revisions-admin.js`, az `artifacts/szakmester` alatt.

Natív PHP + JS, semmi React/csomag/újratervezés. A rendes fejléc a registration-hu.php-ban látható sablonból, platform-shell-v1.css és registration-site-header.css, market-site-shell.js. A meglévő sötétkék/világoskék/narancssárga szerepszínek maradjanak. Nincs emoji. Magyar szöveg, mobilon is olvasható összehasonlítás, hozzáférhető natív dialog, footer legalul.

A főügynök kezeli az API-t, az admin index-bekötést és a saját listák szerkesztési linkjeit. Az adminpanel az igazolt meglévő főadminba kerül, nem önálló belépő.

## Tulajdonos

Oldal: `/hirdetes-szerkesztes.php?kind=master|job|worker&id=ID&bucket=pending|approved`.
Hitelesítés: hu-live-launch.php, huLiveLaunchAccount mindhárom szereppel; belépés nélkül registration.php?mode=login.

GET `/php/ad-revisions.php?action=load&kind=...&id=...&bucket=...`:
`{ok,csrfToken,listing:{kind,id,bucket,title},baseVersion,fields:[{key,label,type,required,maxLength,value}],values:{key:string},images:[{id,url}],imageLimit,request:null|{id,status,version,note}}`.

POST ugyanoda JSON, `X-CSRF-Token`:
- `action:"submit",kind,id,bucket,baseVersion,values,images:[url]` → `{ok,request:{id,status,version},noticeState}`.
- `action:"upload",kind,id,bucket,image:dataURL` → `{ok,image:{id,url}}`.

Legfeljebb 2 MB JPG/PNG/WebP, worker 1 kép, master/job 5. A képek listája módosítható, előnézet és eltávolítás kell. Az összes `fields` értéket használd generikus text/textarea/date bevitellel; az API adja a címkéket/korlátokat. Sikeres beküldés: ellenőrzésre vár, nem közzétéve. Értesítésállapot: smtp_accepted/retry/not_configured; SMTP-átvétel nem kézbesítési bizonyíték. 409: elavult változat, 422: ellenőrzési hiba, ne vesszen el a bevitel.

## Főadmin

GET `?tab=ad-changes&ar_api=list` → `{ok,csrfToken,requests:[{id,kind,title,status,createdAt,version,changedFields:[label]}]}`.

GET `?tab=ad-changes&ar_api=detail&request=ID` →
`{ok,csrfToken,request:{id,kind,title,status,createdAt,version,note},fields:[...],before:{key:string},values:{key:string},beforeImages:[{id,url}],images:[{id,url}],diff:[{key,label,old,new,removed}],imageLimit}`.

A `?tab=ad-changes&request=ID` e-mailes link automatikusan nyissa meg a felugró összehasonlítást. Régi/javasolt értékek és képek, változások és eltávolítások kiemelése, az új értékek javíthatók.

POST `?tab=ad-changes&ar_api=save|approve|reject` JSON:
`{requestId,version,values,images:[url],note,csrfToken}` → `{ok,request:{id,status,version},message}`.

Mentés: privát javítás. Jóváhagyás: javított értékek mentése és publikálás. Elutasítás: régi hirdetés megmarad. Kérelemállapotok pending/approved/rejected/conflict. Elavult verzió 409.

POST `ar_api=upload`, `{requestId,version,image:dataURL,csrfToken}` → `{ok,image:{id,url}}`.

Használj valódi API-t, textContent-ot a felhasználói értékekhez, bemenetmegőrzést hibánál. A képek előnézeti URL-jeit a backend adja hitelesített adminútvonallal. Ne adj hozzá kitalált adatot, jogosultságot vagy új modult.
