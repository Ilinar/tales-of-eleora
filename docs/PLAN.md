# Tales of Eleora — system dla Foundry VTT: plan

Status: **etapy 1, 2, 2b, 3 i 6 wydane** (rdzeń; kreator postaci; archetypy, typy, plemiona, stany; reszta starej karty
z Roll20; lista akcji i reakcji; poprawki broni), sprawdzone automatem w Foundry v14, czekają na testy przy stole
(postępy dla testerów: `docs/POSTEPY.md`). Wzór karty z Roll20 (HTML z sheetworkerami, bez CSS) jest w `_ref/roll20/sheet.html`.

## Cel

Własny **system** Foundry VTT (nie moduł). Działa na czystym Foundry, bez żadnych dodatkowych modułów.
Ma odciążyć stół z liczenia w pamięci: pule kości, sukcesy, Przebicie, Obrona, pancerz, stany, akcje.

Założenia:
- **UX wzorowany na WFRP4e**: okno testu z modyfikatorami, karta wyniku w czacie, test sporny rozstrzygany
  przyciskiem, „zadaj obrażenia” jednym kliknięciem, stany z poziomami w HUD tokena. Wzorujemy się na działaniu,
  nie kopiujemy kodu.
- Dopasowanie do Eleory i miejsce na dalsze dopracowywanie zasad przez autora.
- **Teksty edytowalne przez autora strony** (zna HTML/WordPress, nie musi znać JS ani Foundry).
- Wykorzystanie istniejącej **karty postaci z Roll20**: jej układu, nazw pól i wyliczeń.
- Repo publiczne `github.com/Ilinar/tales-of-eleora`. Autor zasad ma dostęp jako collaborator, a później
  ewentualnie transfer repo.
- Treść: mieszana. Podstawy (umiejętności, broń, stany, tabele) wprowadza Ilinar/Claude, atuty i magię uzupełnia autor.

## Ocena złożoności

| Element | Trudność | Uwagi |
|---|---|---|
| Atrybuty, 24 umiejętności, pula = atrybut + umiejętność, koszty PD | łatwe | `Nd6cs>=4` liczy sukcesy natywnie |
| Dwa rodzaje obrażeń (Fizyczne / Ogłuszające) | średnie | Pancerz działa na Fiz., Odporność na Ogł.; Ogł. zamieniają się w Fiz. u Oszołomionego; leczenie magiczne osobno; Odpoczynek |
| 2 Akcje + 1 Reakcja + darmowe działania | średnie | Licznik przy uczestniku walki, log, reset na początku tury; **śledzi, nie blokuje** |
| Atuty | **trudne** | Około 1/4–1/3 to proste premie (Active Effects). Reszta zmienia zasady: typ obrażeń, użyta umiejętność/atrybut, nowe reakcje, dodatkowe akcje, znaczniki na celach, Zwierzęcy Towarzysze |
| Magia (3+ formy) | **najtrudniejsze** | Arkana: formuły ze Słów Mocy. Wiara: Litanie. Dzika Magia / Emanacje: zapasy mocy dla emocji, Przesycenie, Wybuch Mocy |

### Atuty: punkty zaczepienia
Zamiast pisać osobny kod dla każdego atutu, wzorem WFRP4e system udostępnia nazwane punkty zaczepienia, które atut
może deklaratywnie zmieniać (w YAML):
- `pula` (±kostki, warunkowo),
- `umiejetnosc` / `atrybut` (zamiana użytej cechy),
- `obrazenia` (typ, wartość),
- `limity` (akcje, reakcje),
- `poczatekTury` / `koniecTury`,
- `reakcja` (nowa reakcja na liście).

Najdziwniejsze atuty dostają krótki skrypt.

### Magia: najważniejsze elementy
> **Zapowiedziana przebudowa magii (informacja od użytkownika, 2026-12-17).** Autor przebudowuje magię, dlatego
> systemu magii nie ruszamy bardziej, niż to konieczne. Zasady mają w większości zostać. Zmiany, o których wiadomo
> (nieoficjalnie, „podobno”):
> - każde Wzmocnienie podnosi Trudność o **2**, a nie o Poziom zaklęcia;
> - zmienią się liczby w zaklęciach (Poziomy, Trudności), więc nie wprowadzamy kompendium słów ani zaklęć
>   ze starych danych;
> - Koncentracja wpływa na Moc **tylko wtedy, gdy jest ujemna**. Obecny kod (`rules/magia.mjs`, wzór z Roll20)
>   dolicza do Mocy całą Koncentrację, więc przy przebudowie trzeba to zmienić.
>
> Etapy 4 i 5 czekają na nowe zasady. Do tego czasu tylko poprawki błędów.

- **Wspólne dla wszystkich form**: Koncentracja = Wola; −1 za każdą akcję lub reakcję Inkantacji (już działa),
  −1 za turę bez Inkantacji; po rzuceniu lub zerwaniu wraca do wartości wyjściowej; poniżej 0 bez Inkantacji
  w turze zaklęcie zrywa się na końcu tury; ujemna Koncentracja zmniejsza Moc. Skutek porażki zależy od formy.
- **Arkana**:
  - formuła = Intencja > Projekcja > Alokacja (+ Zamknięcie), z wariantami kolejności zależnymi od zakonu;
  - każde słowo to osobny test o Trudności = poziom słowa, a każde Wzmocnienie zwiększa Trudność o poziom;
  - Zerwanie zadaje 3 nieuniknione Fiz.;
  - około 130 słów.
- **Wiara**:
  - Litania = Inwokacja > Wezwania > Doksologia;
  - Kapłan musi trzymać kolejność, Guślarz nie;
  - efekty powtarzają się co turę;
  - Świętokradztwo (nieudana Inkantacja) zrywa zaklęcie i kosztuje 1 Zmęczenia.
- **Dzika Magia / Emanacje**:
  - Skupiona Moc dla każdej emocji (Gniew, Strach, Radość, Smutek…) i Przesycenie;
  - akcje Skupienie, Wyzwolenie, Wyładowanie oraz Rozładowanie i Oczyszczenie jako reakcje;
  - porażka wywołuje Wybuch Mocy z losowymi szkodami.
- Wymaga: kreatora formuły, licznika Koncentracji na turę, szablonów obszaru (MeasuredTemplate), efektów trwałych.

## Etapy

### Duże prace do zrobienia, w kolejności

1. **Poprawki i życzenia z testów** (`docs/UWAGI-Z-TESTOW.md`) oraz sprawy, które strona zasad rozstrzyga inaczej
   niż system (`docs/PYTANIA-DO-AUTORA.md`, część „Do poprawki w systemie”, np. Hart).
2. **Obszary na mapie** (etap 7): najpierw przycisk „Rzuć” przy preparatach, potem obszar, który gracz kładzie na
   mapie z karty czatu albo karty postaci; żetony w środku stają się celami, efekt nakłada „Nałóż”. Wzór z WFRP4e
   trzeba najpierw podejrzeć na komputerze, na którym ten system jest. Projekt: `docs/ATUTY-PROJEKT-POZIOM-3.md`.
3. **Wybór wariantu po przeciągnięciu atutu** (etap 7): jeden „pusty” atut, który pyta o wariant, jak specjalizacje
   w WFRP4e (też podejrzeć na tamtym komputerze).
4. **Składanie formuł magii** (etap 4): można przygotować bez nowych zasad, z łatwą podmianą poziomów i Trudności.
5. **Reakcja „Oddanie inicjatywy”** (część „Otwarte sprawy”).
6. **Magia Arkanów, Wiary, Dzika Magia i Emanacje** (etapy 4 i 5): czekają na przebudowę magii u autora. Po niej
   przejrzeć też atuty magiczne (opisy sprzed przebudowy).

Przed kolejnymi etapami: poprawki i życzenia z testów, spisane w `docs/UWAGI-Z-TESTOW.md`.

Kolejność ustalona z użytkownikiem 2026-12-16:
1. **Rdzeń**: karta, testy, walka, dwa rodzaje obrażeń, licznik akcji, stany, szkielet atutów (zbudowany, 0.2.1).
2. **Archetypy, Typy, Plemiona, Stan** (zbudowany, opis niżej).
   **2b. Wszystkie funkcje starej karty z Roll20** (dodane 2026-12-17, zbudowane, opis niżej).
3. ~~Okrzyki i alchemia~~: wchłonięte przez etap 2b. W to miejsce (decyzja użytkownika 2026-12-17):
   **Lista akcji i reakcji** na zakładce Bitwa (zbudowana, opis niżej).
4. **Magia Arkanów** (na bazie przedmiotu `zaklecie` z etapu 2b). **Wstrzymane do przebudowy magii u autora**
   (zob. „Magia: najważniejsze elementy”). Gdy przyjdą nowe zasady, na start: Wzmocnienie = Trudność +2
   (`trudnoscZaklecia` w `rules/magia.mjs`, test w `test/rules.test.mjs`, opis w `lang/pl.json` i `CONTRIBUTING.md`)
   oraz Koncentracja w Mocy tylko poniżej 0.
   Bez czekania na nowe zasady można przygotować samo **składanie formuł**, jako osobną pracę po poprawkach z testów
   (decyzja użytkownika). Poziomy i Trudności muszą dać się łatwo podmienić; kompendium słów i zaklęć dalej czeka.
5. **Magia Wiary + Dzika Magia / Emanacje**. Też wstrzymane do przebudowy. Wspólne dla form, czego kod jeszcze nie ma: spadek Koncentracji
   w turze bez Inkantacji, kara do Mocy przy ujemnej Koncentracji, skutki nieudanej Inkantacji według typu magii
   (Arkana: Fiz., Wiara: Zerwanie i Zmęczenie, Emanacje: Wybuch Mocy). Przed etapem przeczytać na stronie Emanacje,
   Dziką Magię i Barda.
6. **Kreator postaci** (wydany): okno z ośmioma krokami (imię, punkty i limity → plemię → stan → archetyp i typ → atuty →
   atrybuty i umiejętności → ekwipunek → podsumowanie). Okno: `module/apps/kreator-postaci.mjs`, zasady: `module/rules/tworzenie.mjs`.
   Decyzje użytkownika:
   - trzy limity PD: Cechy (plemienne i pozytywne), Zdolności (ogólne, bojowe i magiczne) i wspólny, na start po 50;
   - PD na start i limity MG ustawia dla świata, nowa postać je dostaje, a w kreatorze można je zmienić dla niej jednej;
   - przekroczenie limitu tylko ostrzega;
   - przycisk „Stwórz postać” na liście aktorów (`module/postac/nowa-postac.mjs`) tworzy własną postać i otwiera kreator.
     Za gracza bez uprawnienia tworzy ją aktywny MG. Zwykłe „Utwórz aktora” otwiera kartę bez kreatora;
   - PD na start i limity może w kreatorze zmienić i gracz, i MG;
   - plemię daje cechy plemienne i przedmioty: Khar ma Czekotę, Luborianin wybiera łuk, Maz zna wszystkie receptury 1 poziomu;
   - trofeum to przedmiot z efektem. Trofeum z narodzin działa zawsze i nie wlicza się do trzech noszonych;
   - zakupy liczą się do limitu ze stanu, także rzeczy dodane ręcznie na kartę; sakiewka jest osobno
     (`module/rules/plemie.mjs`, `module/rules/zakupy.mjs`);
   - atut może na początku gry dać albo zabrać pieniądze, rzeczy i umiejętności (pole `poczatek`, `module/rules/poczatek.mjs`).
     W trakcie tworzenia robi to od razu, u gotowej postaci po pytaniu. „Bogaty” podnosi kwotę na zakupy, nie sakiewkę;
     „Wydziedziczony” dostaje ekwipunek kmiecia i Szablę.

   Każdy wybór zapisuje się od razu na karcie. Niewydane PD przepadają po zakończeniu tworzenia (wpis w „Ręcznych poprawkach”,
   pole do odznaczenia). Zaklęcia i receptury dodaje się na karcie.
7. **Mechanika zdolności typów razem z atutami**: punkty zaczepienia `efekty` z `module/rules/atuty.mjs` działają
   też w zdolnościach archetypów i typów (w plikach pole `odPoziomu`) i plemionach; przykłady: Wojownik, Smołycze i atuty
   w `content/atuty/`. Działają już:
   - rodzaje efektów z `EFEKTY_ATUTOW` w `module/config.mjs` (kości, statystyki, limity, typ i zmniejszenie obrażeń,
     działanie broni, reakcje i darmowe działania, zamiana atrybutu i umiejętności, Celowanie, koszt rozwoju, Hart
     przeciwnika, stan po trafieniu, Potężny Atak, łatwiejszy test, pierwszy stan i pierwsze trafienie w walce,
     Pancerz zamiast zbroi, Zamach, mutacje i poziom atrybutu);
   - automatyczne warunki (pole `gdy`: postać w Szale, cel Powalony albo Unieruchomiony);
   - inny wynik ataku (obrażenia przy chybieniu, same Przebicia, trafienie bez obrażeń) i preparaty alchemiczne w walce;
   - Kości Brawury i Łzy Svara (liczniki na zakładce Bitwa, wydawanie z czatu i listy akcji);
   - ataki na kilka celów jednym rzutem (Zamach, Młyn, Zamaszysty Atak, Macki): cele to zaznaczone żetony, okno
     ostrzega przy zbyt wielu;
   - mutacje Dotkniętego Mgłą (Zdrowie i Splendor z sumy poziomów) i kalectwa;
   - przełącznik sytuacji przy atucie na karcie postaci (pole `warunek`) dla stałych premii z `zawsze: false`;
   - efekt nakładany na cel przyciskiem „Nałóż” (pole `czasowy`) i skrypty dla atutów o jednorazowym działaniu
     (pole `skrypt`, lista `SKRYPTY_ATUTOW`);
   - pamięć walki (`module/rules/pamiec.mjs`): pierwsze trafienie, pierwszy poziom stanu, trafienia w turze;
   - cały Bestiariusz z Księgi Bestii (cechy bestii z efektami, przyciski Akcji Dodatkowych, narzędzie
     `npm run bestie-ze-strony`) i Zwierzęcy Towarzysze (ramka na karcie postaci, Komendy na liście akcji, obrażenia
     z więzi przyciskiem, efekty działające u towarzysza). Co zostało opisem i co czeka: `docs/BESTIE-STAN.md`.

   Wszystkie atuty są w kompendium (stan: `docs/ATUTY-STAN.md`), także magiczne (rodzaj `magiczna`, osobna sekcja na
   karcie). Atuty magiczne liczą tylko to, co już ma okno zaklęcia i obrony: kości i Trudność testów Magii (cel `magia`),
   Charyzmę zamiast premii Tarczy w Zasłonie (`zamiana: zaslona`), reakcje z ramek i darmowe działania. Reszta to opis
   z dopiskiem, że tekst pochodzi sprzed przebudowy magii; po przebudowie trzeba je przejrzeć razem z etapami 4 i 5.
   Do zrobienia, w tej kolejności (decyzje i projekt: `docs/ATUTY-PROJEKT-POZIOM-3.md`):
   - przycisk „Rzuć” przy preparatach, potem obszar kładziony na mapie przez gracza z karty czatu albo karty postaci
     (jak w WFRP4e: żetony w obszarze stają się celami, efekt nakłada „Nałóż”, obszar może zostać na mapie);
   - atut z wariantami jako jeden „pusty” atut, który po przeciągnięciu na kartę pyta o wariant (jak specjalizacje
     w WFRP4e); dziś każdy wariant to osobny atut i tak zostaje do tej pracy.

   Rzeczy z WFRP4e (obszary, wybór wariantu) trzeba najpierw podejrzeć na komputerze, na którym jest ten system. Jak dodawać:
   `docs/ATUTY-PROGRAMISTA.md`; co ile kosztuje i w jakiej kolejności: `docs/ATUTY-OCENA.md`. Premie zależne od sytuacji na start jako pozycja
   do zaznaczenia w oknie rzutu (`zawsze: false`), automatyczny warunek tylko dla częstych przypadków (decyzja
   użytkownika).
   Tu wraca **Eksperyment** z Roll20 (Inkantacja z dodatkowymi kośćmi równymi Wzmocnieniom) jako zdolność typu,
   nie osobny przycisk (decyzja użytkownika 2026-12-17).
   **Stany przy trafieniu** z atutów, typów i magii (np. Powalenie, Zmrożenie) działają jednym wspólnym mechanizmem,
   tak jak stany z rodzaju broni: na karcie ataku osobny przycisk „Nałóż: …” z poziomem, bez nakładania z automatu.

Testy przy stole są możliwe już po etapie 1.

## Struktura repo (docelowa)

```
system.json
module/            JS (ESM): DataModels, dokumenty, testy, karty czatu, ekonomia akcji
templates/         Handlebars (.hbs): karta postaci, okna, karty czatu
styles/            CSS
lang/pl.json       teksty interfejsu
content/           ŹRÓDŁO PRAWDY dla treści: Markdown + nagłówek YAML, jeden plik na pozycję
  umiejetnosci/ stany/ bron/ pancerze/ atuty/ tabele/
tools/build-packs.mjs   content/** -> packs/ (kompendia systemu) i core/packs/ (kompendia modułu), przez @foundryvtt/foundryvtt-cli
packs/             generowane: kompendia systemu (akcje, zasady)
core/module.json   moduł tales-of-eleora-core z treścią zasad; core/packs/ generowane
_ref/roll20/       karta z Roll20 (materiał referencyjny, nie trafia do zipa)
docs/              plan, notatki z zasad
.github/workflows/release.yml
```

Przykład pliku treści (`content/umiejetnosci/bron-lekka.md`):

```markdown
---
typ: umiejetnosc
nazwa: Broń lekka
atrybut: zrecznosc
---
Opis w zwykłym Markdown albo HTML…
```

- Autor może edytować `content/` w przeglądarce na GitHubie (ikona ołówka). Instrukcja w `CONTRIBUTING.md` po polsku.
- `build-packs` waliduje pliki i zgłasza błędy po polsku, z nazwą pliku.
- Release jak w modułach WFRP4e użytkownika:
  - tag `v*` uruchamia Action: build packs → system.zip i module.zip → GitHub Release;
  - manifesty: `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json` i `…/module.json`;
  - testerzy instalują system przez link manifestu i dostają auto-aktualizacje.
- Foundry: kompatybilność minimum v13, zweryfikowane v14.
- Licencja: kod MIT (Ilinar); treść zasad © autor systemu.

## Zakres etapu 1 (rdzeń)

1. **DataModels**:
   - Actor `postac` / `bn`: 7 atrybutów (1–6), 24 umiejętności, Splendor, Zmęczenie (0–5), Kości Heroizmu
     (max = Wola), Pancerz / Odporność.
   - Wyliczane: Zdrowie max = 9 + Krzepa², Obrona = Zręczność + Intuicja + Pancerz, Hart, Koncentracja = Wola, Inicjatywa.
   - Itemy: `umiejetnosc`, `bron`, `pancerz`, `atut`.
2. **Okno testu**:
   - pula = atrybut + umiejętność (sam atrybut: ×2);
   - ±kostki z modyfikatorów i stanów, każda pozycja z nazwą źródła;
   - Trudność, Wsparcie;
   - karta czatu: sukcesy, Przebicie, opis z tabeli wyników, krytyczna porażka/sukces;
   - „Użyj Kości Heroizmu” w menu prawego przycisku (+Wola sukcesów).
3. **Atak / test sporny**:
   - atak vs Obrona celu;
   - reakcje obrońcy jako przyciski (Unik, Parowanie, Zasłona);
   - modyfikatory walki w oknie: dystans, celowanie, flanka, płaz, dwie bronie, broń improwizowana.
4. **Obrażenia**:
   - broń + Przebicie − Pancerz (Fiz.) / − Odporność (Ogł.);
   - dwa liczniki na jednym pasku Zdrowia;
   - konwersja przy Oszołomieniu, leczenie magiczne osobno;
   - przycisk „zadaj obrażenia”;
   - Odpoczynek: kasuje Ogł., test Krzepy leczy Fiz.;
   - przy Zdrowiu ≤ 0: utrata przytomności i tabela ran k6 dla części ciała.
5. **Ekonomia akcji**:
   - licznik 2 Akcje + 1 Reakcja + darmowe działania w trackerze walki i na karcie;
   - reset na początku tury, log w czacie;
   - przekroczenie tylko podświetla, nic nie blokuje;
   - limity modyfikowalne przez atuty.
6. **Stany**:
   - statusy tokena z poziomami i limitami: Krwawienie ×3, Osłabienie, Powalenie, Oślepienie, Unieruchomienie,
     Zmrożenie, Oszołomienie, Podpalenie, Szał, Inspiracja, Zmęczenie…;
   - kary wchodzą do puli automatycznie;
   - Krwawienie i Podpalenie zadają obrażenia na koniec tury.
7. **Szkielet atutów**: punkty zaczepienia (patrz wyżej), zademonstrowane na 3–5 atutach (np. tatuaż Skorpiona:
   ataki wręcz zadają Fizyczne).
8. **Karta postaci** wg układu z Roll20 (`_ref/roll20/sheet.html`): zakładki jak w karcie, czyli Postać / Bitwa /
   Archetyp / Ekwipunek / Doświadczenie, plus widok „Wszystko”, po polsku.

## Etap 1a: wersja grywalna (zbudowana 2026-12-16)

Wycinek etapu 1 do pierwszych testów przy stole, oparty na karcie z Roll20.

**Decyzje użytkownika:**
- Obrona: przełącznik w ustawieniach świata. „Rzut sporny” (domyślnie, jak w Roll20: obrońca rzuca pulą Obrona +
  reakcja) albo „stały próg” (Obrona to liczba). W obu trybach remis wygrywa atakujący (0 : 0 to chybienie), a Przebicie to nadwyżka sukcesów.
- Pula Obrony przytomnej postaci to zawsze co najmniej 2 kości. Obronę można też rzucić z karty, bez ataku.
- Drugi typ obrażeń nazywa się **Obuchowe** (jak w Roll20, choć strona zasad mówi „Ogłuszające”).
- Umiejętności to **stałe pola na aktorze** (25, z Obrządkami pod Charyzmą), a nie Itemy jak w WFRP. Lista jest
  w `module/config.mjs`.

**Zrobione:**
- Karta postaci z zakładkami jak w Roll20 (Wszystko / Postać / Bitwa / Archetyp / Ekwipunek / Doświadczenie);
  wzory Zdrowia, Obrony, Zasłony, Parowania, Uniku, Zatrucia, Prędkości, Ciężaru, Splendoru i PD z sheetworkerów.
- Okno testu w stylu WFRP: każde źródło puli z nazwą, do odznaczenia lub zmiany; nazwane bonusy umiejętności;
  Trudność, Wsparcie, dodatkowe kości. Shift+klik pomija okno. Kość Heroizmu w menu prawego
  przycisku na rzucie.
- Atak z celem: modyfikatory walki w oknie (flanka, dystans, płaz, druga broń, rodzaje broni); na karcie
  przyciski obrońcy (Obrona, Unik, Parowanie, Bez obrony); wynik z rozbiciem obrażeń, miejscem trafienia, przyciskiem
  „Zadaj obrażenia” i propozycją stanu (Obuchowa → Oszołomienie, Sieczna → Krwawienie). Gracze bez uprawnień działają
  przez socket systemu (wykonuje aktywny MG), bez socketlib.
- Akcje i Reakcje na karcie i w trackerze walki, reset na początku tury, Przygotowanie, Zasłona, Celowanie.
- 20 stanów z karty Roll20 (plus „Martwy”) z poziomami (HUD: lewy klik +1, prawy −1), kary do puli, Krwawienie i Podpalenie na koniec tury.
- Kompendia: broń (37), pancerze i tarcze (13), przedmioty (36), zasady (stany, rodzaje broni), z `content/`
  przez `tools/build-packs.mjs`. Dane wyciągnięte jednorazowo z sheetworkera karty Roll20.

**Założenia** (zaznaczone też w kodzie), przyjęte przez użytkownika 2026-12-16; autor zasad może je jeszcze zmienić:
1. Odpoczynek: każdy sukces testu Krzepy leczy 1 obrażenie Fizyczne.
2. Krwawienie: najwyżej 3 nałożenia, każde z własnym poziomem i czasem (zwykle 3 tury); razem zadają na koniec tury
   sumę poziomów, najwyżej 3 obrażenia (decyzja użytkownika 2026-12-18). Czwarte się nie nakłada.
3. Obuchowe zadane Oszołomionemu: najpierw redukcja Odpornością, potem liczą się jako Fizyczne.
4. Zaskoczony cel dostaje +1 obrażenie (zasada „bez wolnej reakcji”), bez sprawdzania, czy reakcja była wolna.
5. Typ obrażeń broni z kompendium: Obuchowe, gdy broń jest Obuchowa i nie jest Sieczna ani Kolna; inaczej Fizyczne.
6. W trybie progu modyfikatory i stany obniżają próg Obrony tak samo, jak w trybie spornym obniżają pulę.
7. Bonus do Inicjatywy dodaje się do wyniku, jak w Roll20 (decyzja użytkownika 2026-12-16). Podręcznik mówi
   „rzucamy tyloma kośćmi, ile wynosi poziom Inicjatywy (z uwzględnieniem modyfikatorów)”, co sugeruje kości.
   Do zapytania autora.

**Inicjatywa i Zaskoczenie** (dodane 2026-12-16, zgodnie z podręcznikiem, „Walka / Rozpoczęcie Walki”):
- Rzut: suma (Intuicja)k6 + bonus, bez części dziesiętnych. Remisy rozstrzyga sortowanie w trackerze: Intuicja,
  Zręczność, los (stały pseudolosowy skrót z id uczestnika). Logika jest w `module/rules/inicjatywa.mjs` i ma testy.
- Ustawienie świata „Tryb Inicjatywy” przywraca wariant z Roll20 (części dziesiętne Intuicja/10 + Zręczność/100).
- Zasada domowa (ustawienie `zaskoczenieNaStart`, domyślnie wyłączone, decyzja użytkownika): od startu walki każdy
  uczestnik jest Zaskoczony do początku swojej pierwszej tury. Stan ma flagę `auto`,
  więc walka zdejmuje tylko te Zaskoczenia, które sama nałożyła.
- Tura Zaskoczenia: flaga walki i znacznik „nieprzygotowany” przy uczestniku (MG, w trackerze). W rundzie 1
  przygotowani mają 1 Akcję i 1 Reakcję, nieprzygotowani 0/0 i są Zaskoczeni, niezależnie od zasady domowej.

## Dokończenie etapu 1 (zbudowane 2026-12-16)

**Atuty: punkty zaczepienia.** Atut to Item `cecha` z polami `koszt`, `wymagania`, `aktywna` i listą `efekty`
(logika: `module/rules/atuty.mjs`, rodzaje: `config.EFEKTY_ATUTOW`, instrukcja dla autora: `CONTRIBUTING.md`):
- `pula` (atak / obrona / test / atrybut / umiejętność; `zawsze: false` = do zaznaczenia w oknie);
- `statystyka` (Pancerz, Odporność, Obrona, Zdrowie, Zasłona, Parowanie, Unik, Ruch, Zatrucie, limit Heroizmu;
  `naPoziom` = razy pula atrybutu);
- `limit` (Akcje / Reakcje na turę);
- `obrazenia` (bez broni / wręcz / każdy atak → typ; wiersz w oknie ataku);
- `ochrona` (−N otrzymanych Fizycznych / Obuchowych);
- `reakcja` (przycisk na zakładce Bitwa).
Odłożone, dopóki żaden atut tego nie potrzebuje: `poczatekTury` / `koniecTury`, znaczniki na celach, skrypty.
Kompendium „Atuty”: 8 przykładów z /postac/ („Atuty”). Opisy Oburęczności i Szczęściarza są skrócone, do
uzupełnienia przez autora.

**Tabela ran** (`module/rules/rany.mjs`, `module/czat/rana.mjs`). Decyzje użytkownika (2026-12-16):
- wiersz = ujemne Zdrowie (0 i −1 → 1 … ≤ −6 → 6 Śmierć), liczone z najniższego Zdrowia w czasie umierania;
- 0 Zdrowia od Fizycznych: Nieprzytomność + Krwawienie, które nie wygasa po 3 turach (krwawi do zatamowania albo
  uleczenia); tabelę sprawdza się dopiero po zdjęciu Krwawienia albo uleczeniu powyżej 0;
- same Obuchowe: tylko Nieprzytomność. Ustawienie „Tabela ran” wyłączone = postać od razu ginie.

**Test sporny poza walką** (`module/walka/spor.mjs`): wybór testu przeciwnika w oknie testu, przycisk „Odpowiedz”,
remis dla inicjatora, 0 : 0 nie (założenie spójne z atakiem). Dwa gotowe rzuty, także atak z rzutem obrony, łączy menu
pod prawym przyciskiem na czacie (`module/czat/menu-sporu.mjs`, wzór WFRP4e); wynik jest na karcie pierwszego rzutu
(decyzja użytkownika). Przed testem umiejętności na cel (np. Alchemia) można się też bronić Obroną, Unikiem albo
Parowaniem, jak przed atakiem (decyzja użytkownika).

**Wspieranie** (`module/walka/wsparcie.mjs`): przycisk „Wesprzyj” na karcie testu (decyzja użytkownika: pomocnik rzuca
po teście, rachunek ten sam), sukcesy pomocnika → dodatkowe k6, jego krytyczna porażka oblewa test. Ustawienie
„Limit wspierających” (domyślnie 1).

**Dla autora:** `CONTRIBUTING.md` i workflow „Sprawdź treść” (`.github/workflows/sprawdz.yml`): testy i próbne
budowanie kompendiów przy każdym pushu.

**Poza etapem 1** (etap 2 i dalej): magia, alchemia, okrzyki, dane archetypów (`DANE` z sheetworkera), plemiona,
tworzenie postaci.

## Etap 2: Archetypy, Typy, Plemiona, Stan (zbudowany 2026-12-16)

**Decyzje użytkownika:** treść ze strony https://talesofeleora.com/postac/, nie z karty Roll20 (ma przestarzałe
dane, np. Wolni Magowie); jeden plik Markdown na archetyp, typ, plemię i stan; zdolności z poziomów tylko jako tekst
(mechanika w etapie 7); koszt poziomu typu ×10 z opcją ×5 w ustawieniach; stare pola tekstowe (plemię, stan,
archetypy) usunięte bez migracji.

**Zrobione:**
- Itemy `archetyp`, `typ` (poziom 1–10, poziomy, drogi Mazari, wybrana droga), `plemie` (języki, umiejętności
  startowe, premie), `stan` (koszt, sakiewka, limit Gryfów, ekwipunek). Modele: `module/data/items.mjs`.
- Treść: `content/archetypy/<archetyp>/` (11 archetypów, 56 typów), `content/plemiona/` (9), `content/stany/` (3).
  Parser poziomów i Markdown: `tools/markdown.mjs` (testy w `test/rozwoj.test.mjs`). Kompendia „Archetypy i Typy”
  (foldery według archetypu) i „Plemiona i Stany”.
- Karta: zakładka Archetyp (kolumny poziomów archetypu i typu, wspólny poziom, droga, poziom na czat), sloty Plemię
  i Stan na zakładce Postać (wybór z listy), wydane PD liczone z karty na zakładce Doświadczenie.
- Hook `createItem` (`module/postac/rozwoj.mjs`): zastąpienie drugiego plemienia, stanu albo typu tego samego
  archetypu (poziom zostaje), archetyp dochodzi z kompendium do typu, umiejętności startowe i premie plemienia,
  ekwipunek i sakiewka stanu.
- Koszty (`module/rules/rozwoj.mjs`): poziom typu = mnożnik × nowy poziom, drugi archetyp 50 PD, każdy następny
  o 50 więcej, stan według Itemu. Ustawienie świata „Koszt poziomu Typu”.

**Założenia:**
1. Poziom N archetypu i poziom N typu przychodzą razem (wspólny poziom, jak w Roll20 i na stronie).
2. Premie plemion są przypisane tylko tam, gdzie strona wprost wymienia umiejętność. Reszta (np. „długie marsze”,
   „odnajdywanie drogi”) zostaje w opisie.
3. Zmiana typu w tym samym archetypie zachowuje poziom.

## Etap 2b: wszystkie funkcje starej karty z Roll20 (zbudowany 2026-12-17)

**Decyzje użytkownika:** przed etapem 4 przenieść wszystko, co miała karta Roll20. Zaklęcie, okrzyk i receptura to
przedmioty (Itemy) przeciągane na kartę, jak zaklęcia i modlitwy w WFRP4e; gracz może też utworzyć własny przyciskiem
„+”. Eksperyment nie dostaje przycisku (wraca w etapie 7). Tabeli „Tworzenie Postaci” nie odtwarzamy (zastąpi ją
kreator z etapu 6). Okrzyki i receptury mają kompendia z danymi starej karty, więc etap 3 jest wchłonięty.

**Zrobione:**
- Hart (Intelekt + Wola + Splendor), Zwinność (Siła + Zręczność), Odskok (Zwinność, zużywa Reakcję) z rzutami i
  bonusami, rzut Biegu, Brawura. Statystyki mają klucze `s:<statystyka>` w teście spornym i we Wsparciu
  (`config.STATYSTYKI_TESTU`, `walka/testy.mjs`).
- Obrona warunkowa i opis obrony, specjalne właściwości ataku (wiersze do zaznaczenia w oknach).
- `zaklecie` (typ magii, poziom, Trudność, Wzmocnienia, mod) i ustawienia magii aktora (`system.magia`). Wzory w
  `rules/magia.mjs`, rzut w `walka/magia.mjs`. Okno testu ma pole Wzmocnień, które przelicza Trudność.
- `receptura` (rodzaj, poziom, Zatrucie, ilość, cena) i Poziom Alchemii; kompendium 108 receptur z `RECEPTURY`
  (`content/receptury/<rodzaj>/`).
- `okrzyk` (atrybut, umiejętność, wymagane sukcesy, sukcesy automatyczne, `przeciw: hart`); kompendium 9 okrzyków z
  `OKRZYKI`. Karta czatu pokazuje „Zaliczenia: N”.
- Reset modyfikatorów zeruje to samo co w Roll20. Notatki schowka.

**Założenia:**
1. Magiczne Gesty (Mag, poziom 1) to reakcja z listy reakcji na zakładce Bitwa, nie pole w oknie zaklęcia
   (decyzja użytkownika 2026-12-17). Kliknięta przed Inkantacją sprawia, że ta nie zmniejsza Koncentracji, i dodaje
   Kości Gestów z ustawień magii (jak na Roll20). Przepada z nową turą. Każda inna Inkantacja zabiera 1 Koncentracji.
2. Obrona warunkowa dodaje kości do puli obrony (w Roll20 była rzucana osobnymi pulami obok wyniku).
3. Okrzyk sporny liczy efekt z sukcesów okrzyku, a wynik sporu pokazuje przewagę (Omamienie mówi o „przebiciach”;
   pytanie do autora). Wygrany przy 0 Zaliczeń nakłada samą część efektu, która nie rośnie z wynikiem (decyzja
   użytkownika).
4. Efekt nakładany na cel może mieć część rosnącą z wynikiem: okrzyk mnoży ją przez Zaliczenia, zaklęcie przez
   Wzmocnienia, atak przez przebicia (co `coIle`), a użycie bez rzutu przez liczbę wpisaną przy „Nałóż”.

## Etap 3: lista akcji i reakcji (zbudowany 2026-12-17)

Pomysł z pf2e i dnd5e w Foundry (podsunięty przez znajomego użytkownika): lista dostępnych akcji i reakcji zbierana
z karty. Wzorujemy się na działaniu, kodu nie kopiujemy.

**Decyzje użytkownika:**
- Lista jest **żywa**: liczona przy każdym odświeżeniu karty z tego, co postać ma teraz. Dodanie albo usunięcie
  broni, typu, archetypu, atutu, okrzyku, zaklęcia albo awans od razu zmienia listę. Nic nie jest zapisywane na aktorze.
- Kliknięcie: karta czatu z opisem i zużycie Akcji albo Reakcji (śledzi, nie blokuje). Przy „akcja lub reakcja” okno
  z pytaniem; darmowe nic nie zużywają.
- Podstawowe akcje z zasad osobną grupą (jak „Basic Actions” w pf2e), edytowalne przez autora w `content/akcje/`.

**Zrobione:**
- `module/rules/zdolnosci.mjs`: zdolności czytane w locie z HTML opisów, wzór `> **Nazwa** (koszt)` (ramka albo
  akapit). Koszty: akcja (z nazwą: Ataku, Ruchu…), reakcja (z nazwą), darmowa, „akcja lub reakcja” oraz „akcja Ataku
  bądź Ataku Okazyjnego” (wybór). Źródła: archetyp i typ (opis + poziomy do osiągniętego, z drogą Mazari), plemię,
  stan, atuty (ramki w opisie + efekty `reakcja`), broń (pole `reakcje` z Roll20 + opis), okrzyki (akcja Okrzyku),
  zaklęcia (akcja Inkantacji), inne przedmioty (opis), własne przedmioty `akcja`. Test sprawdza, że wszystkie
  ramki z treści archetypów są rozpoznane.
- Typ przedmiotu `akcja` (`koszt`, `wywolanie`) i kompendium „Akcje i reakcje”: 22 podstawowe akcje i reakcje
  ze strony zasad (rozdział Walka), opisy streszczone, do podmiany na dosłowne przez autora.
- `module/walka/zdolnosci.mjs`: użycie. Zdolności ataku (koszt „Ataku…”) otwierają okno ataku z wyborem broni,
  z tytułem i opisem zdolności na karcie; Atak Okazyjny zużywa Reakcję (`atakuj(…, { koszt })`). Wywołania
  (`config.WYWOLANIA`) uruchamiają istniejący kod: Przygotowanie, Zasłona, Celowanie (`aktor.celuj()`), Unik
  i Parowanie (rzut Obrony), Odskok i Bieg (rzuty statystyk), Magiczne Gesty. Okrzyk i zaklęcie otwierają swój rzut.
- Karta: sekcja „Akcje i reakcje” na zakładce Bitwa w trzech kolumnach (Akcje / Reakcje / Darmowe), ikona kosztu,
  źródło („Cień, poziom 4”), opis w podpowiedzi, filtr źródła, podstawowe akcje zwinięte. Zastępuje dawne przyciski
  reakcji atutów i Magicznych Gestów.

**Założenia:**
1. Zdolność z opisu typu albo archetypu (przed „## Poziom 1”) jest dostępna od poziomu 1.
2. Bestie nie mają jeszcze listy (ich cechy to opisy na karcie bestii).
3. Receptury nie są na liście: to przepisy, nie gotowe preparaty. Wrócą, gdy będą preparaty w ekwipunku
   (Alchemik: preparat w ramach reakcji).
4. Podstawowe akcje wczytują się z kompendium przy starcie świata; zmiany w kompendium widać po przeładowaniu.

## Celowanie na wybranych przeciwnikach (zbudowane 2026-12-17)

Pomysł kolegi (jak w WFRP4e: karta pokazuje, kogo postać atakuje). Celowanie daje +1 kość „do ataku na wybranego
przeciwnika”, a postać może celować w kilku naraz.

**Decyzje użytkownika:** ramka „Celowanie” w zakładce Bitwa (nie osobna zakładka); Celowanie przepada tylko przy
ataku na ten cel; Oznaczenie i Precyzja per cel; Odsłonięcie celu liczone w ataku; lista czyści się po końcu walki.
Przeciwnik trafia na listę tylko przez zaznaczenie żetonu + Celuj albo przeciągnięcie aktora na kartę.

**Zrobione:**
- `system.walka.cele` (token, aktor, nazwa, img, poziom 0–3, oznaczenie, precyzja) zamiast pól `celowanie`,
  `oznaczenie`, `precyzja`; `migrateData` zamienia stare pola na wpis „dowolny cel” (pusty token i aktor).
- `module/rules/celowanie.mjs` (z testami): dopasowanie wpisu do celu ataku, dodawanie z limitem 3, Oznaczenie
  (jedno albo wiele), premia z Odsłonięciem w limicie 3, zużycie po ataku.
- `aktor.celuj({ oznaczenie, koszt })`, `aktor.precyzja()`: cel z zaznaczonych żetonów (kilka: okno wyboru).
  Wywołanie `oznaczenie` dla zdolności „Oznaczenie” Strzelca (Łowca w ramach reakcji: koszt z listy).
- Okno ataku: Celowanie, Odsłonięcie i Precyzja z wpisu pierwszego celu. Odsłonięcie zdejmuje właściciel celu
  przy obronie.
- Hook `deleteCombat` czyści listy uczestników.
- Kości z Precyzji (`modDomyslne.precyzja`, z zasad 1) ustawia się na karcie postaci, bez ustawienia świata (decyzja
  użytkownika). Pierwsza to zwykłe Celowanie w limicie 3, następne dolicza okno ataku ponad limit (`kosciPrecyzji`).

**Założenia:** przy ataku na kilka celów premię liczy pierwszy cel (pula jest jedna). Zwiadowca („sojusznicy mają
jedno Celowanie na Oznaczonym”) i Łowca („dowolnie wielu Oznaczonych”) nie są zautomatyzowane: ręcznie na liście.

## Przeładowanie i zacięcie broni

**Decyzje użytkownika:** broń śledzi stan naładowania (śledzi, nie blokuje). Nowa broń jest nienaładowana. Gracz
ustawia stan klikiem na znaczku w ramce Ataki bez kosztu. Atak i ładowanie
mają w ramce Ataki po dwa przyciski: A zużywa Akcję, R Reakcję (Atak Okazyjny, Przeładowanie za Reakcję). R jest przy
każdej broni, bez sprawdzania uprawnień. Nienaładowana broń ma przyciski ładowania zamiast ataku.

**Jak działa:** pola broni `przeladowanie` (akcje), `naladowanie`, `zacieta`, `progZaciecia` (0 = 3), pochodne
`ladowanie`; logika z testami w `module/rules/bron.mjs`. Strzał rozładowuje, palna zacina się poniżej progu.
Zacięcie wymaga dodatkowego, pełnego Przeładowania (2×N akcji): tak czytamy „potrzebne dodatkowe przeładowanie”,
bo zdolność Harcownika „Oczyszczenie” (wystarczy jedna akcja) ma sens tylko przy dłuższym oczyszczaniu; do
potwierdzenia z autorem. Kość Heroizmu, która podniesie wynik strzału do progu, zdejmuje zacięcie. Bestie nie
śledzą ładowania. Zdolności archetypów zmieniające ładowanie: etap 7.

## Weryfikacja (etap 1)

- **Offline**:
  - testy jednostkowe wyliczeń i rozstrzygania testu (vm + mocki, wzorem `Projekty\_bb-test`);
  - `build-packs` na `content/`.
- **Lokalny Foundry** (kopia do `AppData\Local\FoundryVTT\Data\systems\tales-of-eleora`), nowy świat testowy:
  - postać + BN;
  - test z Trudnością;
  - atak z pancerzem;
  - oba typy obrażeń;
  - stany;
  - licznik akcji w walce.
  - **Przed startem serwera zapytać o licencję.** Opcjonalnie E2E Playwright (`Projekty\_e2e`).
- **Release v0.1.0**: instalacja przez manifest na czystej instancji, zaproszenie autora jako collaborator.

## Otwarte sprawy

- [x] HTML karty z Roll20 → `_ref/roll20/sheet.html`.
- [x] CSS karty z Roll20 → `_ref/roll20/sheet.css`. Wygląd karty i czatu jest na nim wzorowany.
- [ ] Imię lub nick autora zasad do `authors` oraz jego login GitHub (collaborator).
- [ ] Dokończyć lekturę: koniec rozdziału magii (Wiara, Alokacje, Dzika Magia, Emanacje), Statystyki dosłownie,
      Ekwipunek (cechy broni, pancerze).
- [ ] Niejasności do wyjaśnienia z autorem: `docs/PYTANIA-DO-AUTORA.md`.
- [ ] Reakcja „Oddanie inicjatywy” (obniża Inicjatywę do końca rundy, reszta tury za wybraną postacią):
      najpierw przeczytać jej tekst dosłownie, potem wdrożyć.
- [ ] Opisy podstawowych akcji (`content/akcje/`) są streszczeniem strony zasad: autor może wkleić tekst dosłowny.
- [ ] Moduł przygody do pf2e od znajomego użytkownika: wzór struktury przygody (Adventure + kompendia), jeśli go udostępni.
- [ ] Potwierdzić z autorem zgodę na publiczne repo z treścią zasad (README już ją deklaruje).
- [ ] Hosting do testów: kto stawia serwer Foundry dla grupy (u siebie czy płatny hosting, np. The Forge).
      Licencję potrzebuje tylko MG (jednorazowo, ok. 50 USD), gracze grają za darmo.
