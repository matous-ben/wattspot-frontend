# WattSpot (frontend)

Frontendová aplikace, která ukazuje hodinové spotové ceny elektřiny a doporučuje, kdy pustit spotřebiče (pračka, myčka, bojler). Uživatelé s fotovoltaikou vidí i odhad výroby. Jde o semestrální práci z předmětu Tvorba webových aplikací II (Univerzita Pardubice).

Aplikace nemá backend. Ceny jsou v souboru `src/data/prices.json`, přihlášení je simulované a data se ukládají do `localStorage`.

## Technologie

React 19, TypeScript, Vite, React Router, Tailwind CSS v4, Vitest + React Testing Library.

## Požadavky

- Node.js 20.19 nebo novější (doporučeno 22 LTS)
- npm

## Spuštění

```bash
git clone https://github.com/matous-ben/wattspot-frontend.git
cd wattspot-frontend
npm install
npm run dev
```

Aplikace poběží na adrese, kterou vypíše terminál (obvykle http://localhost:5173).

## Další příkazy

| Příkaz | Co dělá |
|---|---|
| `npm test` | spustí všechny testy (Vitest) |
| `npm run lint` | zkontroluje kód (ESLint) |
| `npm run build` | zkontroluje typy a vytvoří produkční build do `dist/` |
| `npm run preview` | spustí produkční build lokálně |

## Jak aplikaci vyzkoušet

1. Otevři `/demo` (veřejná ukázka bez účtu), nebo přes `/register`.
2. Registrace: libovolný e-mail a heslo alespoň 8 znaků. Heslo se jen kontroluje a neukládá.
3. Projdi onboarding (PSČ, fotovoltaika, spotřebiče) a pak se dostaneš na dashboard.
4. Přihlášení funguje jen s e-mailem, který jsi v tomto prohlížeči zaregistroval.
5. Zítřejší ceny se zobrazí až po 14:00 (simulace reálného zveřejnění cen).
6. Reset dat: v DevTools smaž klíč `wattspot` z Local Storage.

## Struktura projektu

```
src/
  components/ui/       základní prvky (Button, Input, Modal…)
  components/domain/   komponenty aplikace (PriceChart, ApplianceCard…)
  components/layout/   rozložení stránek a ochrana rout
  pages/               jednotlivé obrazovky (+ pages/onboarding/)
  state/               globální stav (Context + reducer + localStorage)
  data/                mockovaná data a falešné API
  lib/                 čisté funkce (výpočty, validace, formátování)
  tests/               testy
  routes.tsx           mapa všech rout
```
