# RoutineLog

Mobilny dziennik rutyn na Androida: plan dnia, elastyczne cele tygodniowe,
zarządzanie rutynami, historia i statystyki. Dane działają lokalnie, z opcjonalną
dwukierunkową synchronizacją z Notion. The application interface is in English. User-authored routine names and notes are preserved.

**Current runtime: Android build with home-screen widget; core screens remain Expo Go compatible**

## Product overview for change requests

Concise screen names, section IDs and behavior: [PDF deck](docs/product-overview.pdf),
[editable PowerPoint](docs/product-overview.pptx), [Markdown reference](docs/product-overview.md).
For example: “On Today · T5, add a word count below the daily note.”

[App icon concepts A–D](docs/design/icon-options.md): selected **C · Small steps**,
applied in Android **1.3.0 / versionCode 4**. This launcher resource change requires
one new preview APK; later compatible JavaScript changes continue through OTA.

## Stack i wybór SDK

React Native 0.86, React 19, Expo SDK 57, Expo Router, TypeScript strict,
Zustand, AsyncStorage, Zod, Vitest, ESLint i Prettier. Brak własnego kodu native.
`expo-dev-client` przygotowuje opcjonalny development build; nie jest wymagany do Expo Go.

Dokumentację sprawdzono 25.10.2026. SDK 58 jest stabilne, ale w okresie przejściowym
Expo zaleca SDK 57 dla Expo Go na fizycznym urządzeniu. Dlatego projekt używa SDK 57,
zależności zgodnych z jego `bundledNativeModules` i zablokowanego `package-lock.json`.
Aktualizacja SDK wymaga ponownego sprawdzenia zgodności Expo Go i nowego runtime.

Źródła: [tworzenie projektu](https://docs.expo.dev/get-started/create-a-project/),
[Expo Go i development builds](https://docs.expo.dev/develop/development-builds/introduction/),
[EAS Build](https://docs.expo.dev/build/introduction/),
[EAS Update](https://docs.expo.dev/eas-update/getting-started/),
[runtime versions](https://docs.expo.dev/eas-update/runtime-versions/),
[fingerprint](https://docs.expo.dev/versions/v57.0.0/sdk/updates/),
[kanały i branche](https://docs.expo.dev/eas-update/how-it-works/).

## Funkcje

- Dzisiaj: ciemny, zwarty plan z różowym akcentem, siedmioma datami, wyszukiwaniem,
  filtrem kategorii i kalendarzem. Przycisk statusu cyklicznie zmienia: bez oznaczenia → wykonane → niewykonane → pominięte → bez oznaczenia;
  dotknięcie nazwy rozwija harmonogram, notatkę, pominięcie i edycję.
- Rutyny: karty z tygodniowym paskiem dni, kolorową ikoną kategorii, kalendarzem,
  rzeczywistą regularnością i serią ostatnich 30 dni. Menu pozwala edytować, wyłączyć
  lub usunąć rutynę z potwierdzeniem. FAB tworzy rutynę z obu głównych ekranów.
- Pełnoekranowy wybór częstotliwości: codziennie, dni tygodnia, dni miesiąca 1–31
  i „Ostatni”, ordinalne dni tygodnia w miesiącu, daty roczne, cele N×/tydzień
  lub N×/miesiąc, co N dni. Anulowanie nie zmienia zapisanego harmonogramu.
- Dotknięcie daty w karcie rutyny lub jej kalendarzu używa tego samego cyklu.
  Główny kalendarz ekranu Dzisiaj nadal służy do wyboru dnia. Kalendarze rutyn
  pozwalają ręcznie uzupełnić dzisiaj i wcześniejsze dni także poza harmonogramem
  lub sprzed importu rutyny. Nie zmienia to daty startu ani automatycznych terminów.
  Wybranie przyszłej daty pokazuje wyjaśnienie i blokuje zapis. Puste oznaczenie wcześniejszego dnia
  nadal może być wyliczane jako niewykonanie w historii.

- Notatki: edycja bezpośrednio pod rutynami wybranego dnia, autosave i lista dat w zakładce Notes. Historia wyników pozostaje zachowana pod dotychczasową trasą `/history`, poza główną nawigacją.
  Edytor przewija aktywne pole ponad klawiaturę (również w panelu Notes), z przewijaniem długiego tekstu wewnątrz pola. Ikona notatki oznacza dni z treścią w pasku dat Today i kalendarzach; reaguje także na niezapisany tekst i znika po wyczyszczeniu notatki. Znacznik dzisiejszego dnia i statusy rutyn pozostają osobne.
  Widget wyświetla krótki podgląd zapisanej notatki wybranego dnia, z przewijaniem listy przy małym rozmiarze. Dotknięcie wiersza notatki lub rutyny rozwija akcje w widgecie. Edit in app otwiera właściwy edytor Today bez zmiany statusu; osobny obszar ikony statusu nadal działa bezpośrednio w widgecie. Zapisy notatek, w tym z Notion, odświeżają widget.
- Statystyki: ostatnie siedem dni, wykonania/pominięcia/niewykonania, regularność, wykres.
- Pięć rutyn z referencji: niedzielna książka, rozmowy z Pawłem (ostatni dzień),
  Piotrkiem (15.), rodzicami (15. i ostatni) oraz spacer z psem (1×/tydzień).
  Jednorazowa migracja zastępuje poprzedni aktywny zestaw, zachowując historię.
  Kolejne uruchomienia nie nadpisują zmian użytkownika.
- Loading/error/empty states, granica błędów Routera, podstawowa dostępność.
- Notion: miesięczne tabele z dniami w wierszach i rutynami w kolumnach;
  synchronizacja nazw, opisów, ustawień i statusów w obie strony.

Godzina rutyny porządkuje plan; ta wersja **nie wysyła powiadomień**.
Odinstalowanie aplikacji lub wyczyszczenie jej danych usuwa lokalny zapis.
Instaluj aktualizację APK na istniejącą aplikację, bez jej odinstalowywania.

## Architektura

```text
app/                        Expo Router, stack i cztery zakładki
src/components/             wspólne elementy UI
src/features/today/         plan dnia i akcje
src/features/routines/      lista i edytor
src/features/notes/          dzienne notatki, edycja inline i lista dat
src/features/history/       historia
src/features/insights/      statystyki
src/domain/                 modele, daty, harmonogramy, historia, statystyki
src/data/                   repozytoria, wersjonowany zapis i seed
src/store/                  operacje domenowe i adapter Zustand
src/integrations/notion/     adapter API, synchronizacja i bezpieczne poświadczenia
src/theme/                  paleta i wspólne style
src/utils/                  zegar odświeżany także po powrocie do aplikacji
scripts/                    powiązanie EAS, sprawdzenie runtime i bramki deploymentu
.github/workflows/          checks, OTA, konfiguracja EAS, ręczny native build
```

UI wywołuje operacje store'a; nie odczytuje AsyncStorage. `RoutineRepository` i
`LogRepository` mają metody `list/save/remove`, a adapter pamięci ma jawny interfejs.
Każda encja ma osobny klucz i kopertę `{version: 1, data}` z walidacją Zod.
Seed ma osobny znacznik i odzyskuje częściowy zapis bez duplikowania ani nadpisywania rekordów.
`@routinelog/seed-version = 2` oznacza zastosowany zestaw z referencji. Przejście z
wersji 1 archiwizuje dotychczasowe rutyny (również własne, zgodnie z prośbą właściciela),
zachowuje logi i rewizje, a następnie dodaje pięć nowych, stabilnych identyfikatorów.
Zapis znacznika następuje dopiero po zakończeniu; ponowienie odzyskuje przerwany import.
Rozmowy z Pawłem i rodzicami zaczynają się od zaległego ostatniego dnia poprzedniego
miesiąca, aby odtworzyć plan z referencji. Nie importujemy przykładowych wykonań,
serii ani procentów. Nowe rutyny synchronizują się z istniejącym połączeniem Notion.
Nowy format wymaga jawnej migracji; nieznane wersje wyświetlają błąd zamiast resetować dane.

`createRoutineStore` przyjmuje repozytoria, zegar i generator identyfikatorów.
Zapis jest potwierdzany przed zmianą stanu UI; podczas zapisu kolejne operacje są blokowane.
Wybrana data i formularz pozostają stanem UI, niezależnym od danych domenowych.
`src/domain/entry` rozdziela ręczny zapis kalendarza od automatycznego harmonogramu.
Jawne logi sprzed importu pozostają widoczne i edytowalne bez tworzenia zaległości.
Historia i statystyki filtrują współdzielone logi po identyfikatorach wybranych rutyn.

### Model danych

`Routine`: `id`, `name`, `icon`, `category`, `active`, `schedule`, `target`, `unit`,
`reminderTime`, `note`, `createdAt`, `updatedAt`. Dodatkowo `effectiveFrom`,
`revisions` i `deletedAt` zachowują harmonogram i aktywność wcześniejszych dni.
Zmiana działa od lokalnego dnia edycji; zmiany w tym samym dniu zastępują jego plan.
Usuwanie jest miękkie, aby zachować historię.
Opcjonalny `sortOrder` zachowuje kolejność kart niezależnie od kolejności kluczy
AsyncStorage. To lokalna kolejność prezentacji, nie część edytowalnych pól Notion.

`RoutineLog`: `id`, `routineId`, `scheduledFor`, `status`, `completedAt`, `value`,
`note`, `source`, `createdAt`, `updatedAt`; kopia nazwy i ikony zachowuje czytelność historii.
`scheduledFor` to lokalna data kalendarzowa `YYYY-MM-DD`; znaczniki czasu są ISO UTC.
Źródła: `app`, `chatgpt`, `automation`, `notion`. Jedna rutyna ma jeden jawny wynik na dzień.
Retired checklist fields remain readable in archived records; no editor, confirmation gate or checklist sync is active.
Pola `value`, `unit` i `target` są przygotowane do późniejszych celów ilościowych.

### Frequencies and Must/Should

The editor offers exactly four options. Both Today and the Android widget use the
same pure scheduling engine. Required (Must) is the default, unmarked appearance; a purple icon tile and a small outlined diamond immediately before the name mark a pending suggested (Should) habit. Required habits and saved results retain their category colours. The widget uses the same purple for its solid left line and diamond. Priority names remain available to screen readers without written labels in the rows.

| Option                  | Behavior                                                                                                                                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Daily                   | Must every day.                                                                                                                                                                                                                                                                                                     |
| Selected days           | Must on each selected weekday; absent on other days.                                                                                                                                                                                                                                                                |
| Times per selected days | Monday–Sunday target on selected weekdays only. Should while there is spare time; Must when eligible days remaining (including today) are no greater than missing completions. A completion counts once per assigned date, only on an eligible weekday. Reaching the goal hides the habit for the rest of the week. |
| Every X days            | Must on the start date if never completed. Each done resets the clock using its assigned local date. Hidden before last done + X calendar days; Must on and after that date until completed. Skip/not-done do not reset it. Undo and backdated results recompute the next due date.                                 |

Weekly deficits are inferred after the week closes, never as daily failures while
it is open. An overdue interval generates one inferred missed deadline, rather
than another failure every day. Explicit results remain visible and editable.
The calendar allows deliberate manual entries outside automatic eligibility.
Dates use calendar arithmetic across month ends, leap years, year ends and DST.

A resumable v3 migration converts current definitions once and retains IDs,
results, inactive/archive flags and historical schedule revisions. Piotrek uses
30 days; Paweł and parents use 15 days; the dog walk remains once per week across
all seven weekdays. Those preset overrides only convert legacy definitions;
later edits are preserved. Other monthly goals convert using a 30-day interval
basis; old schedule types remain readable for historical revisions. New interval
records have `afterCompletion: true`; old fixed-anchor intervals retain their old
meaning in history. Archived records are not rewritten.

Checklists have been removed from the editor, completion, widget and Notion sync.
Existing checklist text and historical proof are retained as archival data; the
Notion Checklist property is optional and is never read or overwritten by sync.
No APK/runtime change is required.

### Dalszy backend

Adapter `SupabaseRoutineRepository`/`SupabaseLogRepository` może zastąpić lokalny zapis
przy inicjalizacji store'a. UI pozostaje niezależne od dostawcy. Synchronizacja z przyszłym
backendem wymaga osobnego protokołu kont, konfliktów i tombstone'ów. Adapter Notion
działa niezależnie od lokalnych repozytoriów, przez porównanie trzech wersji.
Przyszłe API/MCP może używać tych samych modeli i operacji: `get_today`, `get_overdue`,
`create_routine`, `update_routine`, `pause_routine`, `complete_routine`, `skip_routine`,
`undo_completion`, `get_history`, `get_stats`. Ten etap nie zawiera backendu ani MCP.

## Synchronizacja z Notion

Strona [RoutineLog](https://www.notion.so/40beab5cb7ea81449829c988a35f285b)
zawiera podstrony `YYYY-MM · nazwa miesiąca`, a w każdej jest tabela `YYYY-MM`.
Każdy dzień miesiąca ma jeden wiersz (`Dzień`, `Data`); pozostałe edytowalne kolumny
typu select, checkbox lub tekst reprezentują rutyny. Pozostaw kolumnę daty `Data`.
Publiczny identyfikator strony jest w `notion-project.json`; nie jest poświadczeniem.

W aplikacji przycisk **N** na ekranie Dzisiaj/Rutyny otwiera połączenie. Użytkownik
tworzy **osobisty token Notion** z uprawnieniem **Notion API** w
[Developer portal → Personal access tokens](https://www.notion.so/developers/tokens),
dla konta i workspace ze stroną RoutineLog, i wkleja go wyłącznie w aplikacji.
Uprawnienia Notion w ChatGPT nie przenoszą się do zainstalowanej aplikacji.
PAT działa z uprawnieniami swojego właściciela; przy jego wygaśnięciu trzeba go odnowić.
Własna integracja wewnętrzna również działa, jeśli ma dostęp do strony i odczyt/zapis treści.

Token trafia do `expo-secure-store` (Android Keystore), a nie do AsyncStorage,
repozytorium, logów, `EXPO_PUBLIC_*` ani GitHub Secrets. Nie ma wspólnego sekretu
zaszytego w aplikacji. Wersja web nie zapisuje tokenów i nie wykonuje połączenia
do Notion; dostępny jest ekran informacyjny. Dla aplikacji udostępnianej wielu
użytkownikom należy zastąpić osobisty PAT publiczną integracją OAuth z backendem.

### Master Routines database (v2)

`RoutineLog → Routines` is now the definition registry: one row per routine.
Monthly tables are projections for daily results and notes, not definition editors.

| Property               | Meaning                                                                                                                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name / Icon / Category | Routine identity and category; categories use English labels.                                                                                                                 |
| Frequency              | Readable schedule, e.g. `Every day`, `Weekly days: Mon, Wed`, `3x/week`, `1x/week on Sat, Sun`, `Every 15 days after completion from 2026-11-01`.                             |
| Start date / End date  | Inclusive local dates; blank end means ongoing. A blank start is filled from the existing app routine or the Notion row's creation date. Both fields are editable in the app. |
| Time / Description     | HH:MM, full routine description (up to 1,000 characters).                                                                                                                     |
| Active / Archived      | Active pauses/resumes; Archived retires without erasing results. Deleted master rows are restored as archived tombstones on the next sync, protecting other devices.          |
| Routine ID             | Stable link to local definitions and monthly columns. Do not edit it. New rows receive an ID automatically.                                                                   |
| Target / Unit          | Optional numeric target and unit.                                                                                                                                             |

- On first sync, a resumable migration imports existing month definitions and
  local-only routines into the registry. Full descriptions are preserved. Existing monthly status cells and daily notes stay in place.
  The shared `Migration: complete` marker prevents later devices from importing
  stale monthly settings back over master definitions.
  Synchronization markers are saved and read through the database description
  (`PATCH /v1/databases/{id}`); schema changes alone use
  `PATCH /v1/data_sources/{id}`. Legacy data-source markers remain readable, so
  completed migrations are never repeated after an update. A failed marker write
  leaves migration unfinished and safely resumable. See the Notion contracts for
  [database metadata](https://developers.notion.com/reference/update-database)
  and [data-source schemas](https://developers.notion.com/reference/update-a-data-source).
- Master definitions merge field by field using a separate durable v2 ledger.
  Different fields merge automatically; simultaneous conflicting edits ask for
  the app or Notion version. Local edits made during a network request are kept.
  Incomplete pages, invalid schemas, changed IDs and replaced databases stop sync
  rather than being interpreted as deletions. Ambiguous creates are read back on
  the next pass instead of being retried blindly.
- New routines are projected into the current/existing future months whose date
  ranges overlap. They are added to an already-created current month too. Months
  are created on first sync in that month, or when needed for recorded logs/notes.
  Historical missing columns are added only to preserve actual recorded results.
  Past column names remain snapshots; current/future names follow the registry.
- Adding/renaming a monthly column no longer creates/renames a routine. Removing
  a monthly column never deletes its routine. Applicable missing columns are
  recreated; their empty cells do not undo existing app results. Retiring a
  routine keeps its existing monthly columns and history. Same-name replacements
  receive distinct columns and never inherit the retired routine's results.
- Monthly columns contain only a short definition link, avoiding Notion's
  280-character column-description limit. Full descriptions live in master row properties. Legacy descriptions remain readable for migration.
- Statuses remain `Wykonane`, `Pominięte`, `Niewykonane` for compatibility; empty
  cells undo. Text cells also accept `done`, `skip`, `missed`, `x`, `✓`. Checkbox
  columns transfer done/undo only. Completions synchronize directly.
- Daily notes retain their independent v1 month ledger, clear tombstones,
  three-way conflicts and draft protection. There is no backend or new token.

- Synchronizacja działa po otwarciu, po lokalnym zapisie i co minutę na pierwszym
  planie. Po zamknięciu procesu nie działa. Ręczny przycisk ponawia ją po błędzie.
  Nie jest to mechanizm powiadomień ani działanie w tle Androida.
- Tabele odtwarzają aktualne ustawienia rutyn i statusy, ale nie zastępują pełnej
  kopii danych: dokładny czas wykonania, wartości i notatki logów oraz historyczne
  rewizje rutyn pozostają lokalne. Czas wykonania importu to ostatnia edycja wiersza
  Notion, nie potwierdzony czas wykonania czynności. Niewykonania wyliczane przez
  domenę nie są zapisywane jako nowe ręczne logi w tabeli. Przyszłe oznaczenia są
  ignorowane do dnia, którego dotyczą.

API używa wersji `2026-03-11`, `data_sources` i paginacji. Własny adapter HTTP jest
oddzielony od silnika synchronizacji, a silnik od interfejsu i repozytoriów.
Referencje: [osobiste tokeny](https://developers.notion.com/guides/get-started/personal-access-tokens),
[data sources](https://developers.notion.com/reference/data-source),
[schemat kolumn](https://developers.notion.com/reference/property-object),
[SecureStore](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/).

Dodanie SecureStore w wersji 1.1.0 wymaga nowego APK (Android versionCode 2).
Następne zmiany czystego JS ponownie korzystają z OTA do tego runtime.

## Development i testy

Dla narzędzi developerskich: Node 22 LTS, npm i lockfile.

```sh
npm ci
npm start
npm run check
npm run export:android
```

Osobne kontrole: `npm run typecheck`, `npm run lint`, `npm test`,
`npm run format:check`. `npm run format` formatuje pliki.

Testy obejmują daty i interwały, plan wybranej daty, procent realizacji,
cele tygodniowe i granice okien, pending/overdue/missed, statystyki siedmiu dni,
repozytoria, seed, błędy zapisu, CRUD, done/skipped/undo i ponowne wczytanie.
Brak snapshotów całych ekranów.

`npm run test:e2e` sprawdza w Chromium interfejs 393×851: done/skipped/undo, historię,
statystyki, dodawanie/edycję/usuwanie, włączanie/wyłączanie i zapis po odświeżeniu.
Wymaga wcześniejszego `npx expo export --platform web` i przeglądarki Playwright.
CI instaluje przeglądarkę i wykonuje te kroki automatycznie; raport błędu jest artefaktem.
To test wersji web tej samej aplikacji React Native, nie zastępuje testu na fizycznym Androidzie.

### Android i Expo Go

Użytkownik telefonu nie musi wykonywać komend. Codex uruchamia serwer Expo z tunelem
w dostępnym środowisku i podaje link otwierany w Expo Go. Serwer musi pozostawać uruchomiony;
adres localhost lub adres prywatny środowiska nie działa na telefonie poza tą siecią.
Instalacja Expo Go ze sklepu i otwarcie otrzymanego linku to czynności użytkownika.

Expo Go jest środowiskiem developerskim, nie własną zainstalowaną aplikacją.
Nie należy obiecywać trwałego linku produkcyjnego ani automatycznych aktualizacji
z kanału zainstalowanej aplikacji w Expo Go. Dla niezależnego od serwera testowania OTA
przeznaczony jest opcjonalny preview APK; development client pozwala wybierać aktualizacje
z jego launchera. Nie budujemy APK dla zwykłych zmian JS.

## Expo / EAS bez terminala użytkownika

Jedyny sekret obecnego etapu: **EXPO_TOKEN** w GitHub → Settings → Secrets and variables → Actions.
Nie umieszczaj tokenu w plikach, issue, PR ani rozmowie.
Gdy workflow nie otrzymuje `EXPO_TOKEN`, sprawdza tylko, czy pod tą samą nazwą
istnieje zmienna Actions, i wskazuje miejsce zapisania Repository secret.
Diagnostyka nie odczytuje innych sekretów ani nie wypisuje wartości poświadczeń. Publiczny identyfikator EAS zapisuje
`eas-project.json`; opcjonalny override `EXPO_PUBLIC_EAS_PROJECT_ID` jest publiczny.
`.env.example` nie zawiera sekretów, `.env*` są ignorowane.

Po dodaniu tokenu Codex uruchamia workflow **Link Expo project** (lub `npm run eas:setup`
w autoryzowanym środowisku). Workflow tworzy/powiązuje projekt na koncie tokenu, przygotowuje
kanały i zapisuje publiczny identyfikator w repo. Nie trzeba ręcznie tworzyć projektu EAS.
Błąd autoryzacji konta lub limit konta wymaga rozwiązania konkretnej blokady przed kontynuacją.

### Profile i kanały

| Profil      | Android                 | Dystrybucja | Kanał / środowisko |
| ----------- | ----------------------- | ----------- | ------------------ |
| development | APK, development client | internal    | development        |
| preview     | APK, release            | internal    | preview            |
| production  | AAB                     | sklep       | production         |

Kanały wskazują branche EAS o tych samych nazwach. Git branch developerski publikuje na
`development`, PR z tego repo na `preview`, `main` na `production`.
EAS branch i Git branch są odrębnymi pojęciami. Wspólny preview oznacza, że ostatni
pomyślny PR zastępuje poprzedni podgląd; każda publikacja zawiera SHA w wiadomości.
Forki nie otrzymują sekretów ani deploymentu.

Ręczne uruchomienie **CI and EAS Update** pozwala wybrać `channel`: `preview`,
`development` lub `production`. Domyślny podgląd to `preview`, również z brancha
`main`. Dzięki temu Codex może wysłać OTA do zainstalowanego testowego APK po
scaleniu PR. Automatyczne mapowanie push/PR pozostaje zgodne z tabelą powyżej.

`app.config.ts` włącza `expo-updates`, `updates.url` i `runtimeVersion: {policy: 'fingerprint'}`
dopiero po powiązaniu projektu. Fingerprint oblicza zgodność native podczas buildów i OTA.
Publikacje podają jawnie `--environment`, zgodnie z wymaganiem SDK 55+.

### GitHub Actions

- **CI and EAS Update**: push, PR i ręczne uruchomienie; `npm ci`, typecheck, lint,
  testy, format, zgodność wersji Expo, config i eksport Androida.
- Brak `EXPO_TOKEN` lub projektu: testy pozostają zielone; job aktualizacji jest skipped,
  a podsumowanie wyjaśnia powód.
- Po testach sprawdzany jest fingerprint bieżącego Android runtime i lista zakończonych
  buildów odpowiedniego profilu (ostatnich 50). OTA następuje tylko przy zgodnym runtime.
- Brak zgodnego buildu: OTA jest pominięte z komunikatem o potrzebie native build.
  **Nie uruchamia automatycznie płatnego lub zbędnego buildu**.
- **Android native build**: `workflow_dispatch`, profil wybrany przez Codex; pełne checks
  przed buildem i oczekiwanie na wynik EAS. Podpis Androida musi być już skonfigurowany;
  jeżeli non-interactive nie może utworzyć klucza, Codex konfiguruje go w sesji EAS.
- **Link Expo project**: jednorazowa konfiguracja po udostępnieniu tokenu.
  Commit wykonany tokenem GitHub Actions nie wyzwala kolejnego workflow, dlatego setup
  sam uruchamia kontrole i eksport po powiązaniu projektu.

### Kiedy potrzebny jest nowy APK

Pierwsza instalacja własnej aplikacji oraz zmiana fingerprint native: SDK, natywne
zależności, pluginy, uprawnienia, Android config lub inne składniki runtime.
Zmiana tekstu, stylów, ekranów i czystej logiki JS/TS zwykle wymaga tylko EAS Update.
Zmiany zależności zawsze wymagają sprawdzenia fingerprint zamiast zgadywania.
AAB production nie jest plikiem do bezpośredniej instalacji na telefonie.

Development APK instaluje się ponownie tylko po zmianie runtime. Aktualizacje w development
client otwiera się z launchera/Extensions. Preview APK pobiera zgodne OTA przy starcie;
zwykle wystarczy zamknąć i otworzyć aplikację dwa razy. Preview jest prostsze do testów
bez komputera i bez stale działającego Metro.

## Dalsze zadania przez Codex

Polecenie tekstowe → odczyt aktualnego main i AGENTS.md → branch `feat/`, `fix/` lub
`chore/` → zmiany → kontrole i naprawy → commit/push → PR → sprawdzenie GitHub Actions
→ zgodne OTA, a przy zmianie runtime właściwy build. Nie kończyć ze znanym naprawialnym
czerwonym CI. Nie publikować po nieudanych kontrolach. Nie wymagać ręcznej edycji
plików ani komend od użytkownika telefonu.

Dodawanie ustawień, konta, logowania, integracji i powiadomień powinno używać nowych
tras stacka/feature folders bez przebudowy istniejących zakładek. Przy integracjach
sekrety serwera należą wyłącznie do GitHub/EAS Secrets lub backendu.

## English interface and compact controls

The UI, dates, categories, schedule labels and error messages use English. Stored category keys and existing Notion column names remain compatible with saved data. Personal routine names, notes and checklist text are not rewritten.

Today uses the status circle for its four-state cycle and a pencil icon for editing. Routine cards open the editor directly through their pencil icon. Pause and delete are available in the editor, with deletion confirmed explicitly. Routine calendar cells cycle statuses directly; there are no duplicate status buttons below the grid.

The main tabs are Today, Routines, Notes and Insights. The legacy `/history` route keeps routine results, undo available without occupying a main tab.

## Daily notes

Every local calendar date has one editable plain-text note, shown directly below its routines on Today. Dates with no routines and future dates also support notes. Notes autosave after 600ms, on blur and when the app backgrounds; Save now/Retry provides an explicit action. Unsaved drafts live separately from domain records, survive navigation and remain available after a failed write. A date change remounts the editor without moving its text to another date.

The Notes tab lists non-empty daily notes newest date first, supports text/date search, and opens the same editor. The plus action edits today's note; the calendar chooses any other date. Clearing its text removes a note from the list once saved.

`DailyNote`: `id` (the local `YYYY-MM-DD` date), `date`, `content`, `source` (`app`/`notion`), `createdAt`, `updatedAt`. `DailyNoteRepository` stores versioned records under `@routinelog/v1/note/`, independently from routines/logs. Empty records are retained as sync tombstones. No seed reset or destructive migration is performed. The store serializes local note writes and uses compare-and-save for remote imports.

Existing monthly Notion tables receive a dedicated **Notes** Text column automatically through the connected app. A description marker and ledger property ID keep it separate from routine columns, including after renaming. If another property already uses the name, an unused Daily notes name is selected. The notes column never becomes a routine. Clearing a text cell syncs a deletion; deleting the notes column or a whole day row restores the locally saved notes rather than erasing them. A changed property type stops sync safely.

Notes use the same three-way conflict choices as routine sync, with per-date bases in the existing month ledger. Initial empty cells do not erase phone notes. Drafts are flushed before syncing, and imports refuse to replace text being edited or a newer local record. Old and future note months are included without allowing future routine completions. Notes support 20,000 characters, preserving newlines and Unicode. Writes split text into safe chunks below Notion's per-object limit, and long formatted properties are retrieved through pagination before merging. This is plain-text sync; styling is preserved in Notion until the app rewrites that note.

API contracts: [Notion request limits](https://developers.notion.com/reference/request-limits), [retrieve page property items](https://developers.notion.com/reference/retrieve-a-page-property). No new token, native dependency or APK is needed for this feature when the current Notion connection is configured.

## Android Today home-screen widget

Version 1.2.0 (Android versionCode 3) adds a native, resizable RoutineLog Today widget using `react-native-android-widget` 0.26.0 on the existing Expo SDK 57. Expo’s SDK 57 `expo-widgets` API is iOS-only, so upgrading the SDK is not needed for this feature. Native Android files are generated through Expo config plugins; the repository keeps no maintained `android/` tree.

- Install the new preview APK over the current app to preserve local data. In Today, tap **Add home-screen widget** and accept the launcher prompt. Alternatively, long-press the Android home screen → Widgets → RoutineLog Today.
- The widget uses a light rounded panel, a Today heading with date arrows, category-coloured bars, simple dividers and circular status controls. Rows scroll and the widget can be resized. Tap today's status circle to cycle done → not done → skipped → unchecked. Tap a routine, task or note to expand its actions, then Edit in app for the focused editor. Other app screens keep their dark theme.
- The compact panel uses a 44dp header, 44dp rows, 28dp section headings, 13sp routine names and 24dp status circles. The light panel fills the entire launcher allocation regardless of the selected day. Normal date navigation has no notice slot; the list position stays fixed across dates; extra routines scroll. Day navigation redraws only the clicked instance once, rather than immediately rebuilding all widgets twice. Background store changes do not trigger a redundant app-observer refresh. Status changes refresh other instances without redrawing the clicked one again. Android still owns collection rendering; this reduces refresh flicker without native library changes.
- The arrows browse previous/next days. Past/future days are read-only; tap the heading to return to Today and refresh. Each widget stores its own selected date separately from routine/log data and returns to Today after local midnight. Stale or duplicate arrow taps do not skip dates.
- Routine definitions, logs and writes use the existing repository/store. The library’s background task shares the app’s React host; writes respect the store’s save guard. Background widget writes stay local and sync to Notion when the app next opens.
- All eligible routines complete directly from the widget status control. Retired checklist deep links only open Today without changing results.
- Actions validate the displayed date and status against current data. Old-day taps and stale/double taps refresh the widget without applying another status change.
- Widget views refresh after saved app changes, on app foreground, through the refresh icon and through Android’s periodic updates. Android limits periodic widget updates to at least 30 minutes and may delay them in power-saving mode. No exact-midnight alarm permission is requested. Tapping a stale widget refreshes it without recording yesterday’s routine.
- Native-only code is guarded and registered before Expo Router through `index.ts`. Core screens still run in Expo Go and web; the home-screen widget needs the built Android runtime.
- Keep `bridge.tsx` and `bridge.android.tsx` on the same source extension: Metro resolves extensions before platform variants, so a `bridge.ts` fallback would hide the native bridge. CI exports Android with `--source-maps`, then runs `node scripts/check-widget-bundle.mjs` to fail if the fallback is included or native registration/bridge/rendering is missing. The existing package script is preserved because Expo fingerprints package scripts conservatively; adding a check in CI does not change the installed native runtime.
- CI runs `EXPO_OFFLINE=1 npx expo install --check` against the version map bundled with the locked Expo SDK. Installed packages are still validated; newly published remote patch recommendations do not change this baseline during an OTA-only UI change. Upgrade native dependencies deliberately, then resolve the fingerprint and build when required. See [Expo CLI environment variables](https://docs.expo.dev/more/expo-cli/#environment-variables).
- **Android widget smoke test** installs the latest finished preview APK on an Android 15 emulator, allows compatible OTA to load, enters a daily note on Today, verifies Notes and persistence after process restart, then checks the widget's rendering, day navigation and status cycle. It never starts an EAS Build. Its diagnostic artifacts contain emulator screenshots, the view hierarchy and native logs from seeded test data.

A new APK is required for this native widget installation. Future JS/UI updates continue through the existing fingerprint-compatible preview OTA workflow. The old APK can receive the separate English UI release but must not receive an incompatible widget OTA. Dispatch the existing **Android native build** workflow with profile `preview` after all quality checks pass.

References: [SDK 57 widget support](https://docs.expo.dev/versions/v57.0.0/sdk/widgets/), [Android widget Expo registration](https://saleksovski.github.io/react-native-android-widget/docs/tutorial/register-widget-expo/), [task handler](https://saleksovski.github.io/react-native-android-widget/docs/api/register-widget-task-handler), [runtime compatibility](https://docs.expo.dev/eas-update/runtime-versions/).

The Android native build workflow also supports `mode: status` for read-only Expo build monitoring. This mode skips quality/build jobs and prints only whitelisted status metadata; it never prints the Expo token, environment values or signed log URLs. Use `mode: build` (the default) only when a native runtime change actually requires a new binary.

## In-app change requests

**Settings → Request changes** opens a bundled, offline HTML guide inside the app.
The gear at the left of the main toolbar opens Settings. The four main tabs stay
unchanged. Choose a named screen and stable section ID, inspect its short logic
or reference layout, describe a change and add it to the request. Up to 20 changes
can be edited or removed. Optional constraints apply to the whole request.
**Generate prompt → Copy instructions** prepares one contextual prompt to paste
into the existing ChatGPT conversation; it does not create issues or send messages.

A dedicated `ChangeRequestRepository` persists the UI draft separately from
routines, logs, daily notes and Notion. Ordered writes preserve the newest draft;
failed saves keep the current text in memory and expose Retry. In-app drafts are
stored in AsyncStorage under `@routinelog/ui/change-request/v1`. The standalone
HTML uses browser localStorage when available. Copying on Android uses the native
clipboard; browser copying has a selectable-text fallback.

The guide's source of truth is `src/features/changeRequests/catalog.ts` (screens,
section IDs and concise logic). `model.ts` owns request validation and prompt
composition; `web/` contains the HTML/CSS/controller. `npm run guide:build`
compiles the guide with esbuild into a bundled TS string and the standalone
[interactive HTML](docs/change-requests/index.html). `npm run guide:check` and CI
reject stale generated files. Keep IDs stable and update this catalog alongside
screen/logic changes. Reference images are illustrative snapshots; current
behavior is described in text. No remote web hosting is needed.

Android **1.4.0 / versionCode 5** adds `react-native-webview` 13.16.1 and
`expo-clipboard` ~57.0.2, matched to the installed Expo SDK 57. One new APK is
required for these native modules; the package ID and signing identity stay the
same, preserving device data when installed as an update. Subsequent guide and
HTML/JS changes use fingerprint-compatible EAS Update. Current runtime: Expo Go compatible.

References: [Expo SDK 57 WebView](https://docs.expo.dev/versions/v57.0.0/sdk/webview/),
[Expo SDK 57 Clipboard](https://docs.expo.dev/versions/v57.0.0/sdk/clipboard/),
[runtime compatibility](https://docs.expo.dev/eas-update/runtime-versions/).

## One-off daily tasks

Today displays matching Routines → Tasks → Daily note sections, each with its own +. Tasks + creates a task with just a description (up to 2,000 characters); the selected day supplies the date. Today and future days allow creation. Routines + opens the routine editor. Tasks have no title, checklist, recurrence or time. Completion toggles Pending/Done; future completion is blocked. Editing preserves the assigned date, deletion requires confirmation, and unfinished tasks appear on each later day until completed, oldest due first, without changing their assigned date or affecting routine statistics. Amber clock/days-late labels identify overdue items. Completed tasks remain on their assigned date and stop appearing on later dates. Explicit Postpone moves the same task to the day after the later of today and its assigned date, with guarded Undo.

The widget shows tasks for its selected date. Tasks + opens the quick composer described below. Enter/Done saves and returns to the launcher on APK 1.5.0+. Tapping a description expands Edit in app and, for unfinished tasks today, Postpone. Today’s task checkbox toggles directly in the widget, with stale-tap protection. Other dates’ statuses remain read-only. The widget keeps its allocated height.

Task records use a separate repository/namespace `@routinelog/v1/task/` and domain module `src/domain/task.ts`. Deletions persist as tombstones. Existing routine/note records need no migration.

Notion sync automatically creates a separate **Tasks** database under the connected RoutineLog page: **Description** (title property required by Notion; this is the task’s only text), **Date**, **Done**, **Task ID**, **Archived**. One task per row; monthly routine columns are unchanged. Create/edit/complete/archive from either side. A new Notion task without Date defaults to its creation day; Task ID is filled automatically and must remain unchanged. An untouched blank row stays a Notion draft. Keep the database and column names/types intact. Deleting a synced Notion row produces a durable archived record for other devices.

Sync uses a separate ledger, complete pagination, stable IDs, field-level three-way merges, explicit conflict choice and compare-and-save protection for concurrent local edits. It uses the existing foreground sync lifecycle; offline app/widget changes persist locally until synchronization can run. No new native dependencies are introduced; compatible APK 1.4.0 receives this feature via EAS Update.

The manual Android widget smoke workflow supports `full` (default: notes, routines, widget and guide) and `tasks` (quick task add/edit, direct widget completion/undo, keyboard visibility and restart persistence). Both download the existing preview APK and apply its compatible OTA; neither starts a native build.

## Consistent Daily sections and task postponement

Today contains three matching compact sections: **Routines**, **Tasks** and **Daily note**, each with a heading, count and its own **+** action. The global Today FAB is removed. Rows expand inline: routines expose quick name editing, Pause and the full editor; tasks expose description editing, Save/Close, confirmed Delete and Postpone; the daily note preview expands the existing keyboard-aware autosave editor with confirmed Clear. Note + edits the same date-bound note. Unsaved note drafts remain separate from synchronized records.

The date strip and month picker show independent blue note, amber overdue-task and green completed-task symbols. Mixed days display all applicable symbols. A pending task is highlighted as overdue after its assigned local calendar day ends. It appears on later dates without changing the saved due date; the marker stays on the original due date.

**Postpone** moves an unfinished task to the day after the later of today and its assigned date, preserving its stable Task ID and description. Undo restores the original date only if that task has not changed since the move. Both operations persist through the task repository and synchronize the existing Notion Tasks Date field, without creating duplicate rows or routine results. Future task completion remains blocked.

The light Android widget has a single date header with previous/next arrows, no date strip and no legend. Three consistent section headings contain + shortcuts. Tap a row to expand compact actions; Edit in app opens its focused editor. Today’s unfinished tasks can be postponed directly, with guarded Undo. Status icons remain independent and only write today. Each widget preserves its own expansion/date, resets at midnight and fills its allocated height; collection rows fit the minimum launcher allocation. These changes use the existing native runtime and require only a fingerprint-compatible OTA update.

### Quick task entry and widget input limitations

Today Tasks + focuses its single-line input. Enter/Done creates the task (or saves
an edited description); the button remains as an accessible fallback. A submit
lock prevents duplicate records from repeated Enter presses. Failed writes leave
the final submitted text in the draft and allow retry. Canceling typed text still
requires confirmation. The task keeps the selected local day and existing Notion
repository/sync behavior.

The widget Tasks + and Daily note + open
`routinelog-composer://compose?kind=task|note&date=YYYY-MM-DD`. On Android **1.5.0 /
versionCode 7**, a dedicated `RoutineLogComposerActivity` presents the small rounded
composer above the keyboard, with the launcher visible through its translucent
window. It has a separate task affinity, is excluded from recents, and finishes
only itself on close. It uses no draw-over-other-apps authorization. The Expo dev
client may already declare that permission for developer tools; the composer does
not request or depend on it.

The private `routinelog-composer` scheme belongs only to that activity. Keep it
out of `expo.scheme` and MainActivity: sharing a scheme between both activities
can make Android show a chooser. Legacy `routinelog://compose` links use the
normal Router fallback over the app.

Tasks contain only their description. Enter/Done or the send button creates one
record for the selected local day; past-day creation is rejected again at submit.
Notes use a multiline field and explicit Save, updating the same date-bound note.
The current saved note or unsaved app draft is prefilled. Clearing existing text
is confirmed, and changes made elsewhere while composing require a choice. Failed
writes keep the text available for retry; repeated task submission is guarded.
A successful local save flushes a pending widget refresh before closing, without
redrawing widgets twice. Notion sync is best effort after local save and follows
the existing offline policy; closing the composer is never blocked by network.

The native root is registered as `RoutineLogComposer` before Expo Router in
`index.ts`; it does not mount a second Router or turn the normal app transparent.
`plugins/with-quick-composer.cjs` uses the SDK 57 activity delegate wrapper and
keeps the native source in the plugin so Expo fingerprint tracks its changes.
`node scripts/check-composer-prebuild.mjs` verifies an isolated CNG prebuild,
activity/theme registration and preservation of the main activity’s splash theme.
CI also checks that the actual Android bundle contains the composer registration.
The widget smoke workflow's `composer` scope verifies implicit link resolution,
IME placement, launcher transparency and persistence; `tasks` also taps the real
widget. `composer-direct` is a diagnostic activity-only check and does not prove
widget link routing, so it cannot replace the `composer` release check.

This activity is a **native runtime change and needs a new APK once**. Publish OTA
only to its matching fingerprint afterward. Install over the existing package to
preserve local records and Notion credentials. In-app inline editing is unchanged.
Expo Go/web use the same card over the app through a guarded fallback route;
they cannot display a separate launcher activity. Cached `widget-add-task` and
`widget-open?focus=new-task` links remain supported.

References: [SDK 57 activity template](https://github.com/expo/expo/blob/sdk-57/templates/expo-template-bare-minimum/android/app/src/main/java/com/helloworld/MainActivity.kt),
[Expo config plugins](https://docs.expo.dev/config-plugins/introduction/),
[Android activities](https://developer.android.com/guide/topics/manifest/activity-element),
[Android RemoteViews](https://developer.android.com/reference/android/widget/RemoteViews).

## Compact screen redesign

The approved UI proposal is implemented with a shared dark surface/type scale,
compact headers and 44dp action targets. Today keeps the selected full date and
week strip; search/filter is inside Routines, the marker legend opens on demand,
and widget/Notion setup lives in Settings. Routines are compact expandable rows
with a direct edit pencil; expansion reveals the recent-result calendar,
pause/resume and insights. Notes use date-led two-line excerpts; the inline
editor replaces its preview and Done restores it. The routine editor opens icon,
category and advanced date/active controls on demand. Form fields use the same
keyboard-aware scroll context as notes and tasks. Insights uses four compact
metrics and one chart; the formula is under a disclosure. Notion connection,
errors and conflict choices precede explanatory disclosures. Request changes
puts its writing form before optional reference/logic information.

All widget sizes show Routines, Tasks and Daily note together in one scrolling
list without tabs. The date header stays fixed, and the panel fills its allocated
launcher height even on empty days. Section headings retain their + shortcuts,
and each item retains its status and expansion actions. Old saved tab selections
are ignored without changing dates, expansions or domain data. The existing
task/note quick composer is preserved.
Schedules, results, task dates/postpone, note drafts and Notion synchronization
are unchanged. This redesign is JS/TS/assets only and uses the existing 1.5.0
build 7 fingerprint runtime through EAS Update; a new APK is not required.

## Overdue task carry-forward

Today and the Android widget use the same domain projection: tasks assigned to
the selected date plus unfinished tasks from every earlier date, ordered by due
date. Due dates and stable IDs are preserved; browsing or crossing midnight never
writes a new task. Future previews include pending tasks due earlier, while future
completion stays blocked. The app shows an amber clock and days-late label; the
widget shows an amber Overdue label with the original due date.

Completing a carried task removes it from subsequent-day lists. Its completed
record remains on its assigned day, where completion can be undone; undo brings
it back to later lists. Deleted tasks never carry forward. Notion keeps the same
Tasks row, Date and Done fields; marking Done in either app or Notion ends
carry-forward after sync. Explicit Postpone defers an overdue task to tomorrow;
guarded Undo restores its original due date even across midnight. This is a
JS-only change compatible with the existing Android runtime.

## UI/UX review and approval — all future changes

Every UI/UX task starts with updated mockups covering the affected screen's
material states and interactions. Screens, sections and components have stable
names so changes can be requested precisely, for example:
**“Increase the vertical padding of W4.taskRow in state W06.”**

[UI review policy and workflow](docs/ui-review/README.md) ·
[screen/section names](docs/ui-review/screens.md) ·
[current widget proposal](docs/ui-review/proposals/widget-compact-r1/index.html) ·
[20-state PDF](docs/ui-review/proposals/widget-compact-r1/RoutineLog-widget-use-cases.pdf).

The agent must show the revised visuals and wait for explicit user approval
before implementing or deploying the UI/UX change. The user can explicitly waive
mockups/approval in the task prompt. Approval is revision- and scope-specific;
it is never inferred from silence or manufactured by CI. After implementation,
refresh references and state coverage to match the tested result. Mockup-only
and documentation-only commits run quality checks but do not publish an app OTA.
The archived compact widget proposal is **pending approval**, not released.
