---
name: React és natív regisztrációs elemek
description: A korán regisztrált natív elem getter-only tulajdonsága React 19 alatt időzítésfüggő összeomlást okozhat.
---

A csak olvasható tulajdonsággal rendelkező natív elemek konfigurációját DOM-attribútumként add át, ne azonos nevű React-propként.

**Why:** React 19 a már definiált custom element ismert tulajdonságaira közvetlenül ír. A korai szkriptbetöltés miatt a korábban attribútumként működő beállítás getter-only tulajdonságra írássá válhat, és a regisztrációs felület összeomolhat.

**How to apply:** A natív elem saját, csak olvasható API-ját ne tedd írhatóvá pusztán a React miatt. Refben `setAttribute`-tal add át az ilyen konfigurációt. Ellenőrizd azt az esetet is, amikor az elem osztálya már a React első renderelése előtt definiált.
