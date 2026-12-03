# Testy

## Struktura

```
backend/tests/
  unit/                  czysta logika, bez bazy danych
  integration/<domena>/  HTTP i WebSocket na prawdziwej bazie PostgreSQL
  helpers/               tworzenie i sprzątanie danych testowych

frontend/tests/
  integration/<domena>/  widoki z prawdziwymi hookami, API udawane przez MSW
  factories/             dane testowe zgodne z typami z pakietu shared
  mocks/                 serwer MSW, router Next.js, geolokalizacja, Leaflet
  utils/                 renderowanie z providerami, atrapy odpowiedzi API
  setup/                 konfiguracja Vitest i braki jsdom

e2e/
  tests/<domena>/        scenariusze użytkownika w przeglądarce
  pages/                 Page Object Model
  fixtures/              logowanie, osobne sesje, atrapy usług zewnętrznych
  data/                  przygotowanie danych w bazie E2E
  support/               konfiguracja środowiska, start i sprzątanie
```

## Uruchamianie

Z katalogu głównego. Testy backendu i E2E wymagają działającego PostgreSQL (`docker compose up -d postgres`).

| Polecenie | Zakres |
| --- | --- |
| `bun run test` | wszystko po kolei |
| `bun run test:backend` | testy backendu |
| `bun run test:frontend` | testy integracyjne UI |
| `bun run test:e2e` | testy E2E |
| `cd backend && bun run test:unit` | tylko testy jednostkowe |
| `cd e2e && bun run test:ui` | E2E w trybie interaktywnym |
| `cd e2e && bun run report` | raport z ostatniego przebiegu E2E |

Jeśli w `backend/.env` ustawiony jest `RESEND_API_KEY`, testy backendu uruchamiaj z `RESEND_API_KEY=`, aby nie wysyłały e-maili.

Na nowym komputerze przed pierwszym E2E pobierz przeglądarkę: `cd e2e && bunx playwright install chromium`.

## Środowisko E2E

- API działa na porcie 4100, aplikacja na 3100, więc serwery deweloperskie mogą pozostać włączone.
- Baza ma nazwę bazy deweloperskiej z dopiskiem `_e2e`. Jest tworzona automatycznie i czyszczona przed oraz po przebiegu.
- Frontend jest budowany produkcyjnie do `frontend/.next-e2e`.
- E-maile, Google Cloud Storage i geokodowanie są wyłączone, a kafelki mapy podmieniane lokalnie.
- Inny adres bazy można podać w `E2E_DATABASE_URL`; nazwa musi kończyć się na `_e2e`.

## Zasady pisania testów

- Test opisuje zachowanie widoczne dla użytkownika, nie szczegóły implementacji.
- Elementy wyszukujemy po roli, etykiecie lub tekście.
- Każdy test tworzy własne, unikalne dane i nie zależy od kolejności.
- Bez stałych opóźnień; czekamy na konkretny stan.
- W testach UI każde zapytanie do API musi mieć atrapę, inaczej test nie przechodzi.
- W E2E selektory trafiają do klas w `pages/`, a asercje zostają w testach.
