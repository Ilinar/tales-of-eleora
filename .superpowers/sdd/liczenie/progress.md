# Postęp: system sam liczy warunki, zdarzenia i obszary

Plan: C:\Users\luczy\.claude\plans\co-jest-w-projekcie-radiant-pearl-of-c925c12a-d9de-49e4-ba26-945aa50ccc00.md
(zatwierdzony). Lista kontrolna: docs/LICZENIE-STAN.md.

## Obowiązujące decyzje
- Robimy do końca grupy A (warunki z danych) i B (nowe zdarzenia) oraz obszary w cudzej turze (D).
- Gdy warunek spełniony: przycisk albo pozycja zaznaczona sama, gracz może odznaczyć; bez danych (brak mapy) przycisk jak dziś z dopiskiem.
- Obszary: karta w czacie na początku tury stojącego i przy wejściu, przyciski Nałóż/Zadaj, bez automatu.
- Usuwamy dopisek „Tekst atutu pochodzi sprzed przebudowy magii” (przebudowa tylko zapowiedziana).
- Commit po partii, tylko własne pliki (druga sesja pracuje nad wyglądem); bez push i tagu. build-packs tylko główna sesja.
- Foundry: licencji używać do woli (zgoda użytkownika 24.12), praca autonomiczna, wątpliwości do DO-DECYZJI i PYTANIA.

## Wpisy
- Spis trzech agentów: scratchpad spis/archetypy.md, atuty-plemiona.md, magia-reszta.md (C:\Users\luczy\AppData\Local\Temp\claude\s\289857538429\scratchpad\spis\).
- Użytkownik (24.12, ok. 11:15): licencji Foundry używać do woli, praca autonomiczna, wątpliwości do list (DO-DECYZJI, PYTANIA). „Wydaj to, co jest” → wydanie 0.13.0 (ec4a55c, tag v0.13.0, Action OK: system.json, system.zip, module.json, module.zip). WYDANIE.md: wygląd.
- da763f9: dopisek o przebudowie magii usunięty z 58 atutów, PLAN.md, ATUTY-PLAN.md.
- Wysłani: worker (lista docs/LICZENIE-STAN.md, główne drzewo, tylko ten plik) i worker etapu 3 (obszary, worktree; scalam sam).
- Użytkownik: następny w kolejce plan „Mniej czerwieni i czytelne kompendia” (~/.claude/plans/ca-y-system-warhammera-jest-velvety-creek-of-ffd43cdd-995b-4a88-8161-6dec1336ac8e.md), po nim wydanie (0.13.1). Wysłany worker (tylko styles/pergamin.css i POSTEPY, Foundry z e2e wyglądu).
- ee5c222 wygląd (mniej czerwieni, kompendia, foldery; e2e: 200 37/37, 202 35/37 — dwa niezaliczone to zielone/szare napisy w kartach rzutów 4,35 < 4,5, poza zakresem; zrzuty tmp/wyglad/). Wydanie 0.13.1 (58801a5, tag, Action OK).
- 0bf40dd: konwerter Markdown — nagłówek tuż nad listą i listy numerowane (tabela ran w podręczniku miała surowe „####”). Pójdzie w następnym wydaniu.
- Etap 3 (obszary) scalony: c566a41 + merge 3e0ff34; 743 testy, build OK, worktree usunięty. Pytania 127–133 do autora (lista dla autora zamknięta, nie dopisywać). Otwarte: arkusz przedmiotu bez pól skutkiObszaru (edycja tylko w plikach), klasa .eleora-obszar-skutki bez CSS. Wysłani: reviewer etapu 3 i worker e2e 210-obszary (tylko raport).
- docs/LICZENIE-STAN.md: 499 pozycji (etap 1: 101, etap 2: 277, etap 3: 48 z czego 18 zrobionych, etap 4 nowe rodzaje efektów E: 73), 294 zostaje opisem. Decyzja (moja, wolna ręka): etap 4 wchodzi do pracy na końcu. Niepewne pozycje na początku listy.
- Przegląd etapu 3: 11 znalezisk (Mina przy zejściu, wyścig Żaru, undo, tury pominięte, POSTEPY o starych wpisach, cien.md:81, gwiazdki w 4 oliwach, siatka Miny, Zdejmij ze wszystkich źródeł, walidacja, drobne). E2E 210-obszary: 72/74 (Mina przy zejściu, cofnięcie „Zdejmij” nie przywraca stanu); zestaw scratchpad/e2e/210-obszary.mjs (straznik, NOWE=1). Wysłany worker z poprawkami 1–13; potem powtórka 210 w Foundry. Równolegle worker partii 1.1 (zdarzenia magii) w tym samym drzewie.
- 75e36fc poprawki obszarów 1–13 (panel kładzie obszar z recepturą, cofanie „Zdejmij”, Mina tylko przy wejściu, kolejka ruchów, undo, tury pominięte). 6429a4b partia 1.1 (27 pozycji, zdarzenia magii, 20 skryptów, pytania 134–141). 765 testów.
- Wysłane: partia 1.2 temu samemu workerowi; e2e (powtórka 210 + nowy zestaw 1.1) z czystej kopii 6429a4b.
- a4d107d partia 1.2 (19/19, pytania 142–148), 777 testów. Agent wyczyścił scratchpad (spis/, liczenie/) — treść jest w docs/LICZENIE-STAN.md, e2e/ zostało. Wysłane: partie 1.3+1.4 temu samemu workerowi. E2E (powtórka 210 + 1.1) w toku.
- E2E po poprawkach obszarów: 99/105 + Ctrl+Z 4/4; porażki to błędy testu i oczekiwania sprzed zmian (karta wyjścia tylko, gdy jest co zdjąć; nazwa obszaru tylko w ramce „Nałóż”) — zgodne z zamierzeniem. Etap 3 zamknięty poza treścią z LICZENIE-STAN 3.x, która została. E2E 1.1 niepełne (scratchpad wyczyszczony): potwierdzone B1, B4, B5, B6, B8; reszta 1.1 do pełnego e2e na koniec etapu 1. Zestawy e2e trzymać w tmp/e2e/ projektu (poza gitem). Do sprawdzenia: Czarna Szabla u wroga bez konia sama zaznacza „Kawaleryjska walcząc pieszo −5” (pula 0).
- 623563e partie 1.3–1.4 (18/18, pytania 149–155), 784 testy. Wysłane: 1.5+1.6 temu samemu workerowi (pytania od 156). Worker etapu 3 (reszta 3.1/3.2) w worktree, pytania od 200 — przenumerować przy scalaniu.
- Etap 3 reszta: commit w gałęzi worktree-agent-ad9bd253f5d4b6b14 (worktree .claude/worktrees/agent-ad9bd253f5d4b6b14), 41 pozycji + 7 do opisu, pytania 200–207 → przenumerować przy scalaniu. Scalić po commicie partii 1.5–1.6.
- 19804f5 partie 1.5–1.6 (pytania 156–160). e40122c scalenie reszty etapu 3 (pytania 200–207 → 161–168; LICZENIE-STAN 485 pozycji, 134 zrobione, 308 opisem), 802 testy, build OK, worktree i gałąź usunięte. Dalej: przegląd etapów 1+3 (od 3ef5675) i pełne e2e etapu 1 + reszty etapu 3.
- Wysłani: reviewer etapów 1+3 (75e36fc..HEAD) i worker e2e (zestawy od 230 w tmp/e2e/, zrzuty tmp/liczenie/, deploy z czystej kopii).
- Przegląd etapów 1+3: scalenie bez strat, pola kompletne, 7 znalezisk (znacznik obrony znika przed obroną; znacznik testu zużywany przez atak/obronę; dwa wiersze trucizny przy Żmii; karty zależne od sceny MG; opisy znikają przy braku sąsiadów; Echo 2× w rundzie; Nadpobudliwość a ruch). Wysłany worker z poprawkami 1–7 (bez commita).
- Poprawki po przeglądzie 1–7 (znacznik obrony po obronie; „Zużyj” w oknie testu — atak i obrona to testy wg strony walki; Żmija bez drugiego wiersza; położenie z dokumentu sceny: wrogieNaScenie, zetonWWalce, siatkaSceny(scena); opisy bez sąsiadów zostają; zdarzenia magii raz w rundzie; ruch we własnej turze przerywa serię Nadpobudliwości). 804 testy. Do sprawdzenia w Foundry: karty przy innej scenie MG, Ruch po przesunięciu, „Zużyj” w oknie.
- E2E etapów 1+3 (z 9cc363e): 92/99, zestawy tmp/e2e/231–235. Błędy: aura przypięta działa na właściciela (attachment.token to dokument w v14), Czarna Szabla zaznacza karę pieszo sama, .zastosowano kontrast 4,43. Poprawione sam (--el-sukces #2a6229 → 5,03). Dalej: powtórka e2e poprawek.
- Powtórka e2e (267afbf): 74/77; A, B, C i poprawki przeglądu działają. Nowy błąd D: obsługa ruchu żetonu brała game.combat (walka oglądanej sceny), więc przy MG na innej scenie brak karty Wojskowego Przygotowania, metrów i Ruchu Nadpobudliwości. Poprawione: walkaZetonu (scena żetonu → walczący → bieżąca). Błąd CombatTracker._onRender 'turn' in undefined to rdzeń Foundry.
- Powtórka błędu D (855fa8a): 6/6. Etapy 1 i 3 zamknięte (przeglądy odhaczone w LICZENIE-STAN). Dalej: etap 2.
- Etap 2 start: worker A partia 2.1 (potem 2.2–2.5 przez wiadomość, pytania od 169), worker B partie 2.6+2.7 (pytania w raporcie, dopisuję sam). Ten sam katalog; commituję po raportach z listy plików.
- Worker B: 2.6 25/25, 2.7 20/21 (Pięść Bryzara → opis: Własna Dłoń do usunięcia). Bez commita — wspólne pliki (lang, config, _archetyp.md) z 2.1; commit razem po raporcie 2.1. Test rules.test.mjs:1274 pada przez nowe WARUNKI_GDY 2.1 (poSzarzy, przebyteCzteryMetry, koniecTuryBezPrzeciwnika bez pamiec/polozenie/zaklecie) — sprawa workera A.
- Wysłany worker C: etap 4, partie 4.1+4.2 (pytania w raporcie), ten sam katalog.
- Pytania z 2.7 dopisane jako 169–174. Worker A (2.1) na limicie: 44/78; zaczęte: Trofeum z Dzika (pole skrypt w przedmiocie), Garłacz (blokada Uniku/Parowania), Błyskawica (Zadaj 4), Wyczulone Zmysły, Dotknięty Mgłą: Rogi; brak CONTRIBUTING, POSTEPY, testów okazjeZeSceny. Pada test „pole czasowy w pliku: błędy po polsku” (zmiana workera C). Commit 2.1+2.6+2.7 po raporcie C.
- Raport C: 4.1 25/25, 4.2 21/22 (Litania Przynoszącego Zmianę → opis). Pytania 175–183. Commit 2.1 (44/78) + 2.6 + 2.7 + 4.1 + 4.2: 834 testy, build OK. Lista: 483 pozycje, 268 zrobione, 310 opisem.
- Wysłani: worker D reszta 2.1 + zaległa dokumentacja (CONTRIBUTING, POSTEPY, testy okazjeZeSceny); worker C 4.3–4.6. Pytania obu w raportach. Potem 2.2+2.3, 2.4+2.5, przegląd etapów 2 i 4, e2e.
- Worker D: 2.1 +14 (58/77), Niosący Pył → opis, zaległa dokumentacja zrobiona; zostało 19 — wysłane temu samemu. Pada test premie-sojusznikow.test.mjs:57 (wartosciUzywajacego zwraca pancerz/odpornosc — zmiana workera C).
- Worker C: 4.3–4.6 27/27 (+Nadzieja Żaka). 845 testów. Etap 4 gotowy, bez commita (czeka na D). Wysłany reviewer etapu 4.
- Worker D: 2.1 69/77. Pytania D i C dopisane jako 184–205. Decyzja (moja): Język Ognia, Zdradzieckie Podszepty, Przegrupowanie → opis; Uderzenie Fali, Litania Świętej Włóczni, Jad Bazylisza (efekt „kształt ataku”), Dźwięk Emocji, Radosna Ofiara (inne Nałóż dla części celów) → razem z poprawkami etapu 4. Commit 2.1 reszta + 4.3–4.6.
- Wysłany worker E: 2.2+2.3 (najpierw 3 pozycje 2.1 do opisu). Czeka: przegląd etapu 4 → poprawki + 5 pozycji 2.1 (kształt ataku z efektu, Nałóż dla części celów).
- Przegląd etapu 4: 12 znalezisk (najpoważniejsze: cofnięcie nie przywraca efektu usuniętego w całości; Siła do wygasającego źródła; Koncentracja oddana podwójnie; Zdrowie ≤ 0 po końcu efektu bez skutku). Wysłane workerowi C razem z 5 pozycjami 2.1.
- Worker E: 3 pozycje 2.1 → opis; 2.2 18/32 (Potęga Manipulacji → opis), 14 czeka na pliki efektów (po workerze C); 2.3 0/33 — wysłane temu samemu. 856 testów.
- Pytania E do dopisania (sekcja „Liczenie: stan celu”):
  1. Sowia Pułapka: jak długo po Zasłonie przysługuje Atak z Zaskoczenia? Przyjęte: do końca własnej tury.
  2. Taniec Śmierci: Zaskoczenie w tej samej turze co użycie? Przyjęte: przez całą walkę, przed pierwszym atakiem.
  3. Srebrny Księżyc: co znaczy „Zasłonięty” cel? Przyjęte: cel z aktywną Zasłoną.
  4. Obrona (Obrońca): „nie użył Reakcji obronnej” w tej turze czy rundzie? Przyjęte: w turze.
  5. Wyrok i Ruchome Cienie: kiedy liczy się warunek 3 Celowań? Przyjęte: gdy przeciwnik ma 3 Celowania.
- Worker C: poprawki przeglądu etapu 4 1–12 zrobione; 2.1 zamknięta 73/73 (atakWKsztalcie: Uderzenie Fali, Włócznia; Dźwięk Emocji; Radosna Ofiara; Jad Bazylisza → opis). 857 testów. Wysłane: 14 pozycji 2.2 temu samemu.
- Pytania C (2.1) do dopisania (sekcja „Liczenie: położenie”): Uderzenie Fali — długość stożka? Przyjęte: zasięg broni. Litania Świętej Włóczni — postaci na linii to zwykłe cele ataku? Przyjęte: tak. Radosna Ofiara — czy wymaga wcześniejszego Ofiarowania? Przyjęte: system nie sprawdza, pomija neutralnych.
- Worker E: 2.3 14/31 (Asan Tratowanie, Rozgniatanie → opis); 862 testy. Zostało 17 (część wymaga skryptów w efekcie nakładanym; Rozszarpanie — Nałóż na karcie Komendy).
- Pytania E (2.3) do dopisania (sekcja „Liczenie: wynik ataku”):
  1. Grzmot: Ogłuszenie po 5 obrażeniach Ogłuszających czy dowolnych? Przyjęte: dowolnych.
  2. Trucizna Kikimory: czy 2 Obrażenia Fizyczne trucizny zmniejsza Pancerz? Przyjęte: nie, omija Pancerz i Odporność.
  3. Kietlicz: najwyżej 3 dodatkowe bijaki i czy Pancerz zmniejsza każdy? Przyjęte: najwyżej 3, bez Pancerza, z Odpornością.
  4. Wyczucie Momentu: jak długo trwa Odsłonięcie? Przyjęte: do zdjęcia.
  5. Karniak: chybienie każdego ataku przeciwnika pod Okrzykiem czy tylko na Prowokatora? Przyjęte: każdego.
  6. Litania Łamacza Światów: „do końca rundy” to koniec rundy czy następna tura Kapłana? Przyjęte: do następnej tury Kapłana.
- 20506ca: commit pośredni (poprawki etapu 4, 2.1 koniec, 2.2 18, 2.3 14). Wysłany worker F: reszta 2.3 (17). Worker C: 14 pozycji 2.2 w toku.
- Worker C: 2.2 30/32 (otwarte: Prowadzący do Celu → C razem z 2.4; Strzyga/Trzecie Oko → F, przycisk testu Hartu na karcie ataku). 870/871 (pada import-tresci.test.mjs:143 przez „skrypty” w POLA_CZASOWEGO od F). Wysłane: 2.4 workerowi C.
- Pytania C (2.2) do dopisania (sekcja „Liczenie: stan celu”):
  1. Litania Świętego Ognia: typ obrażeń? Przyjęte: Fizyczne nieuniknione.
  2. Rozszarpanie wilka przy 3 poziomach Krwawienia: 3 obrażenia przez Pancerz? Przyjęte: tak.
  3. Krwawe Gusła: obrażenia nieuniknione? Przyjęte: tak.
  4. Trofeum z Rysia: trzeba użyć na początku walki? Przyjęte: system liczy tylko 3 użycia w walce.
  5. Widzę was: tylko w rundzie Zasłony? Przyjęte: tak, użycie kończy warunek do następnej Zasłony.
- Worker F: 2.3 30/30 (+Strzyga; Przeklęty Dotyk → czeka na autora, pytanie 76). Wybór do pokazania autorowi: Powrót do zdrowia leczy zwykłym leczeniem (inna możliwość typ: leczenie). Pada test plik→wpis→plik na prowadzacy-do-celu.md (rosnie przy darmowe — praca C). Wysłane: 2.5 workerowi F.
- Worker C: 2.2 32/32 (Prowadzący do Celu: rosnie przy darmowym Celowaniu); 2.4 18/45, 27 zostało (brak zdarzeń w pamięci) — wysłane dalej temu samemu. 887 testów. Commit pośredni.
- Pytania C (2.4) do dopisania (sekcja „Liczenie: zapisane zdarzenia”):
  1. Świetlisty Znak: „następna Inkantacja” tylko w tej samej turze? Przyjęte: tak.
  2. Kontratak Mistrza Stada: jak długo działa Przygotowanie? Przyjęte: do następnej tury Mistrza.
  3. Mordercze Tempo: czy „akcje Ataku” to też Ataki Okazyjne? Przyjęte: tak, każdy Atak.
  4. Tu jestem: znów dostępne po kolejnym Okrzyku? Przyjęte: tak.
  5. Pchnięcie: dwa efekty wydłużają zasięg o 2? Przyjęte: tak.
