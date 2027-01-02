# RoutineLog — zasady pracy agenta

Użytkownik pracuje wyłącznie z telefonu, poleceniami tekstowymi.
Wykonuj techniczne kroki samodzielnie; nie dawaj kodu do kopiowania ani komend użytkownikowi.

## Drobne zmiany UI/UX — najpierw wycinek interfejsu

Ta uproszczona ścieżka dotyczy małych, lokalnych zmian, np. ikony, badge, koloru, odstępów, wielkości tekstu, przycisku lub pojedynczego wiersza. Ma pierwszeństwo przed wymaganiami aktualizacji pełnych makiet i dokumentacji na etapie propozycji opisanymi poniżej oraz w `docs/ui-review/README.md`.

- Najpierw przygotuj wizualizację tylko zmienianego fragmentu UI, z minimalnym kontekstem potrzebnym do oceny. Nie przebudowuj ani nie pokazuj całego ekranu, jeśli nie jest to potrzebne.
- Gdy użytkownik prosi o warianty lub warto porównać rozwiązania, pokaż kilka propozycji tego samego fragmentu. Uwzględnij tylko istotne dla zmiany stany, np. required/optional, overdue/done, długi tekst lub wąski widget. Używaj istniejących nazw/ID elementów, jeśli są dostępne.
- Sam szkic może pozostać obrazem w rozmowie lub tymczasowym prototypem w katalogu zadania. Na tym etapie nie aktualizuj RoutineLog Reference, katalogu ekranów, macierzy przypadków, rejestru przeglądu ani opublikowanej strony, chyba że użytkownik wyraźnie o to poprosi. Nie twórz dodatkowej utrzymywanej dokumentacji produktu.
- Przed zmianą produkcyjnego UI nadal wymagana jest wyraźna akceptacja konkretnej propozycji lub zwolnienie z tego wymogu. Polecenie „no changes yet” oznacza dalszą pracę wyłącznie nad szkicem, także gdy użytkownik wskazał preferowany wariant.
- Dopiero gdy zmiana została zaakceptowana i faktycznie wdrażasz UI, w tym samym zadaniu zapisz decyzję i zakres oraz zaktualizuj właściwe referencje, makiety, przypadki, katalog i publikację zgodnie z końcowym interfejsem. Same propozycje nie wymagają wdrożenia aplikacji przez OTA/build.

## Obowiązkowy przegląd UI/UX przed implementacją

Ta zasada obowiązuje wszystkie przyszłe zadania, ekrany aplikacji, widgety, formularze i stany interakcji. Dla drobnych zmian stosuj uproszczoną ścieżkę powyżej; dla większych zmian pełny proces poniżej. Przed każdą zmianą UI/UX przeczytaj [docs/ui-review/README.md](docs/ui-review/README.md).

1. Najpierw zaktualizuj przeglądalne makiety i macierz przypadków dla dotkniętych ekranów. Pokaż wszystkie istotne stany, warianty danych i interakcje, nie tylko happy path. Na makietach podawaj stałe nazwy/ID ekranów, sekcji i elementów, aby użytkownik mógł napisać np. „increase padding of W4.taskRow”.
2. Udostępnij konkretną rewizję makiet (obrazy/PDF i galeria) oraz krótki opis zmian. **Poczekaj na wyraźną akceptację użytkownika tej rewizji, zanim zmienisz produkcyjny UI/UX lub opublikujesz taką zmianę.** Sama prośba o funkcję, cisza, wcześniejsza akceptacja innego projektu ani zielone CI nie są akceptacją makiety.
3. Wyjątek tylko wtedy, gdy użytkownik wyraźnie zwolni z makiet/akceptacji w danym promptcie. Zapisz zakres i dosłowną instrukcję zwolnienia; nie traktuj jej jako stałej zgody na kolejne zadania.
4. Zapisz rzeczywistą akceptację/zwolnienie i zakres w rejestrze przeglądu. Nie wpisuj zgody w imieniu użytkownika. Istotna zmiana zaakceptowanej koncepcji wymaga aktualizacji i ponownej akceptacji.
5. Po akceptacji wykonaj implementację, testy, commit/push/PR/CI i zgodny deployment. Porównaj rezultat z zaakceptowanymi makietami; zaktualizuj referencje, przypadki, katalog zmian i wersję makiet, aby dokumentacja nie została w tyle.

Jedynym źródłem dokumentacji produktu jest RoutineLog Reference (`docs/index.html`, generowany z `src/features/changeRequests/`). Makiety, nazwy komponentów, przypadki i źródła utrzymuj w `src/features/changeRequests/reference/`; nie twórz dodatkowych decków/PDF/Markdown/galerii. Decyzje i weryfikację zapisuj w `docs/ui-review/registry.json`; wcześniejsze rewizje pozostają w Git. Zachowuj ID sekcji z katalogu `src/features/changeRequests/catalog.ts`; rozróżniaj ID stanu (np. `W06`) od ID sekcji (np. `W4`). Dokumentacja/prototypy mogą powstawać przed akceptacją, ale nie wdrażaj niezatwierdzonego projektu do aplikacji. Zmiany bez wpływu na UI/UX nie wymagają tej bramki. Bieżący status każdej rewizji odczytuj z `docs/ui-review/registry.json`; zapisanie tej polityki nie stanowi akceptacji projektu.

- Zaczynaj od sprawdzenia repo, main i bieżącego diffu. Zachowuj cudze zmiany.
- Używaj branchy feat/, fix/, chore/ i logicznych commitów. Push oraz PR są częścią zadania.
- Przed commitem/deployem: npm ci (po zmianach lockfile), npm run check,
  EXPO_OFFLINE=1 npx expo install --check (mapa wersji z zainstalowanego SDK), npx expo config --type public, npm run export:android.
- Po pushu odczytaj Actions. Napraw czerwone checks i poczekaj na wynik.
- Nie publikuj OTA ani buildu po nieudanych testach, lint lub typecheck.
- Sprawdzaj dokumentację Expo przed zmianą SDK, native konfiguracji lub EAS workflow.
- Obecnie SDK 57. Ekrany działają w Expo Go; widget Android wymaga APK 1.2.0 (versionCode 3) lub nowszego.
- Zachowuj rejestrację widgetu przed Expo Router w index.ts oraz osłony importów native dla Expo Go/web. Widget używa tego samego store/repozytoriów; stosuj te same zasady Must/Should i odstępów po wykonaniu. Checklisty są wycofane.
- Pliki bridge.tsx i bridge.android.tsx muszą mieć to samo rozszerzenie. Metro wybiera rozszerzenie przed wariantem platformy; bridge.ts przesłania bridge.android.tsx. CI eksportuje Android z --source-maps i uruchamia node scripts/check-widget-bundle.mjs, aby odrzucić taki błąd. Sprawdź to również przed commitem zmian widgetu.
- Kliknięcia widgetu muszą sprawdzać dzisiejszą datę i wyświetlony status; stare kliknięcia tylko odświeżają widok.
- Strzałki jasnego widgetu przeglądają daty osobno dla każdej instancji. Poza dzisiaj widok jest tylko do odczytu; wybór wraca do dzisiaj po lokalnej północy. Nie mieszaj preferencji widgetu z repozytoriami rutyn/logów.
- EAS Update wyłącznie do zgodnego fingerprint runtime. Skrypt check-runtime to bramka.
- Native build tylko dla pierwszej instalacji lub zmiany runtime, przez workflow dispatch.
- Brak EXPO_TOKEN nie może psuć zwykłego CI. Po dodaniu tokenu uruchom Link Expo project.
- Nigdy nie wypisuj ani nie commituj sekretów. EXPO_TOKEN tylko GitHub/EAS/zarządzane środowisko.
- Czysta domena w src/domain; UI nie używa AsyncStorage bezpośrednio.
- Notion v2: definicje w bazie Routines, stabilne Routine ID, zakres start/end i częstotliwości w obie strony. Legacy checklisty są tylko archiwalne; nie wymagaj kolumny Checklist. Miesięczne kolumny są projekcją; ich usunięcie nigdy nie usuwa rutyny. Zachowuj archiwalne kolumny, tombstone Archived i jednorazową migrację. Nigdy nie przenoś ponownie starych ustawień miesięcznych po Migration: complete.
- Widget wypełnia całą wysokość launchera. Nawigacja zmienia tylko jedną instancję jednym renderem; status odświeża pozostałe bez powtarzania tego samego. Nie zmieniaj natywnej biblioteki bez omówienia złożoności z użytkownikiem.
- Dzienne notatki są osobnymi rekordami po dacie. Zachowuj puste rekordy jako tombstone, kolejkę zapisów i niezapisane drafty. Kolumna Notion z markerem RoutineLog daily notes (v1) nie jest rutyną; scalaj notatki trójstronnie i nigdy nie nadpisuj edytowanego draftu z synchronizacji.
- Zachowuj historię, lokalne daty i rozróżnienie pending/overdue/missed.
- Tasks: opis bez tytułu/checklisty/harmonogramu; data z wybranego dnia Today/widgetu. Today ma osobne sekcje Routines, Tasks i Daily note z własnym +, bez globalnego FAB. Niewykonane taski pojawiają się w każdym późniejszym dniu bez kopiowania ani zmiany daty; oznaczaj zaległe bursztynowo. Done kończy przenoszenie widoku, a zapis wykonania zostaje przy pierwotnej dacie. Jawne Postpone przenosi ten sam rekord na dzień po późniejszej z dat: dzisiaj/termin; chronione Undo przywraca pierwotną datę. Taski nie zmieniają statystyk rutyn. Payload widgetu rozdziela wyświetlony dzień date i pierwotny taskDate, zachowując osłony przed starymi kliknięciami. Usunięcia zachowują tombstone; Notion Tasks jest osobną bazą ze stabilnym Task ID.
- Cele elastyczne rozliczaj po zamknięciu okna tygodniowego.
- Testuj logikę i istotne przepływy; bez testów kopiujących JSX i zbędnych snapshotów.
- Do testów web używaj Chromium instalowanego przez Playwright (`npx playwright install chromium`), zgodnie z CI; starszy systemowy Chromium może powodować timeouty.
- Przy zmianach ekranów/logiki aktualizuj zwięzły katalog src/features/changeRequests/catalog.ts, zachowuj stabilne ID sekcji i uruchom npm run guide:build. Nie edytuj ręcznie generated/guide.ts ani docs/change-requests/index.html; CI sprawdza ich aktualność. Guide jest lokalnym HTML w WebView, draft jest osobnym rekordem UI i nie synchronizuje się z Notion.
- Aktualizuj README przy zmianach workflow, runtime, modeli lub architektury.
- Końcowy komunikat krótki: wynik, commit/PR, testy/CI, deploy i jedna konkretna
  czynność telefonu tylko jeśli jest konieczna. Nie oznaczaj testów na urządzeniu jako
  zakończonych bez rzeczywistej weryfikacji.

- Aktywne częstotliwości: daily, weekdays, weeklyTarget z days, interval z afterCompletion=true. Pozostałe typy pozostają tylko do odczytu dawnych rewizji. Każde done resetuje odstęp X lokalnych dni; skip/missed nie resetują. Weekly target: Should na wybranych dniach, Must gdy pozostałe wybrane dni są nie większe od brakujących wykonań; brak dziennych missed w otwartym tygodniu.

- Quick composer: widget Tasks + and Daily note + use routinelog-composer://compose (kind/date). Keep this private scheme out of Expo config.scheme and MainActivity to avoid an Android resolver chooser; legacy routinelog://compose belongs to the Router fallback. APK 1.5.0/code 7 adds a separate translucent ReactActivity with its own task affinity and RoutineLogComposer root, registered before Router. Never make MainActivity translucent or bypass repositories. Core Expo Go/web use the card over the app; native launcher transparency requires a matching APK. Keep in-app inline editing, note drafts/conflict checks, confirmed clearing and the single refresh flush. Native source stays in the config plugin for fingerprinting; run scripts/check-composer-prebuild.mjs before shipping plugin changes.

- Approved compact UI: Today tools are calendar, legend and Settings; routine search/filter is inside its section. Notion/widget setup is in Settings. Routine rows collapse their week/actions; edit pencil stays visible. Icon/category/advanced routine fields are disclosures. Daily note preview is replaced while editing. All widget sizes show Routines, Tasks and Daily note in one stacked scrolling list without tabs. Keep the date header fixed and full launcher height; date navigation renders one instance once without broadcasting or writing results. Keep task/note overlay links and runtime unchanged for UI-only OTA.

- Po zmianach Reference opublikuj ten sam wygenerowany `docs/index.html` przez Sites do projektu z `src/features/changeRequests/reference/publication.json`. Zachowaj jego audience i adres. Repozytorium GitHub pozostaje jedynym edytowalnym źródłem; repo Sites jest wyłącznie lustrem artefaktu. Zrób to po checkach; nie twórz drugiej ręcznej dokumentacji.
