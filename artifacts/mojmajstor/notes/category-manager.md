# Kategóriakezelő

A szakmester.hu hozzáadott JSON/PHP kategóriakezelője a meglévő országadminokba került át. Az országos adatok és jogosultságok külön maradnak; a szerb latin/cirill név- és SEO-változatokat külön lehet szerkeszteni.

Külön mester/munkás fülek, sorrendezés, csoport/szülő váltás, név/slug/SEO, megerősített archiválás, CSRF és verzióvédelem. Profil- és tokenállomány nem szerepelt a kiadásban.

Belépő: `/admin/{hr,si,ba,me,mk,rs}/categories-manager.php`.
Az éles jogosulatlan API-kérések tiltását és a nyilvános horvát adatlekérést ellenőriztük.
