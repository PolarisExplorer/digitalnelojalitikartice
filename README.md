# Moje kartice – Digitalni novčanik lojalnosti

Moderna, brza i potpuno privatna **Progressive Web App (PWA)** aplikacija za čuvanje i korišćenje kartica lojalnosti na jednom mestu, inspirisana aplikacijama Apple Wallet i Stocard.

## Glavne funkcionalnosti

- **100% privatnost (Offline-first):** Svi podaci, brojevi kartica i fotografije čuvaju se isključivo lokalno na uređaju u **IndexedDB** bazi (Dexie.js). Bez registracije, bez servera i bez praćenja.
- **Rad bez interneta:** Service Worker i lokalno upakovane biblioteke omogućavaju potpuno korišćenje bez internet konekcije nakon prvog učitavanja.
- **Podrška za 11 formata kodova:**
  - **1D:** `EAN-13`, `EAN-8`, `Code 128`, `Code 39`, `UPC-A`, `UPC-E`, `ITF`
  - **2D:** `QR Code`, `Data Matrix`, `PDF417`, `Aztec`
  - Očuvanje tačnog sadržaja i početnih nula.
- **Dodavanje kartica:**
  - Skeniranje kamerom uživo (`@zxing/browser`).
  - Očitavanje bar-koda/QR koda sa slike iz galerije.
  - Ručni unos sa prilagođenom bojom, logotipom i fotografijama prednje i zadnje strane kartice.
- **Katalog prodavnica:** Pripremljene prodavnice sa prepoznatljivim bojama i jasnom razlikom između statičkih kartica i programa sa dinamičkim QR kodovima (npr. Lidl Plus, Moj Maxi, H&M).
- **Prikaz na kasi:** Bela pozadina sa praznim prostorom oko koda, uvećanje, horizontalni prikaz, kopiranje broja i automatsko sprečavanje zaključavanja ekrana (Screen Wake Lock API).
- **Rezervna kopija:** Izvoz i uvoz u JSON formatu, sa opcionom zaštitom lozinkom (AES-GCM + PBKDF2).
- **Dizajn:** Svetli, tamni i automatski režim, prikaz u mreži ili listi, prevlačenje za redosled, omiljene i nedavno korišćene kartice, iPhone Safe Area podrška.

## Pokretanje lokalno

```bash
npm install
npm run dev
```

## Testiranje i build

```bash
npm test
npm run build
```

## Objavljivanje na GitHub Pages

Projekat je podešen sa relativnim putanjama (`base: './'`) i spreman za GitHub Pages poddirektorijume.

1. Kreirajte repozitorijum na GitHub-u i pošaljite kod na granu `main`.
2. U podešavanjima repozitorijuma otvorite **Settings → Pages** i pod **Build and deployment → Source** izaberite **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` će automatski pokrenuti testove, build i objaviti aplikaciju.

## Instalacija na telefon

- **iPhone (Safari):** Otvorite sajt u Safariju → ikonica **Share** → **Add to Home Screen**.
- **Android (Chrome / Edge):** Otvorite meni (⋮) → **Install app** / **Add to Home screen**.
