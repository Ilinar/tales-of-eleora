# Postęp: podręcznik w Foundry

## Obowiązujące decyzje
- Plan: docs/PODRECZNIK-PLAN.md (zatwierdzony), lista: docs/PODRECZNIK-STAN.md, wątpliwości: docs/DO-DECYZJI.md.
- Zakres: zdolności typów bez magii z trudnymi (etapy 0–4), magia w obecnym kształcie (5), czas wolny/podróż/test ciągły/Oddanie inicjatywy (6), ekwipunek i zioła (7); obszary na mapie (8) na drugim komputerze.
- Mapa: system sam sprawdza sąsiedztwo, flankę, zasięg broni białej; zaznacza w oknie, gracz może odznaczyć.
- Magia: każde Słowo Mocy = przedmiot jak atut; formuła = przedmiot z kompendium o różnej budowie; po wypowiedzeniu całej formuły karta czatu z efektami wszystkich słów do „Nałóż”; Wiara: efekty w trakcie wypowiadania; każda forma ma własną sekcję na karcie.
- Push na main po każdej partii, bez tagu i wersji.
- Wątpliwości nie zatrzymują pracy: rozsądny wybór + wpis w docs/DO-DECYZJI.md; pytam tylko o rzeczy nieodwracalne.
- Strony zasad pobrane do C:/Users/luczy/AppData/Local/Temp/claude/s/444193694721/scratchpad/strona/ (postac.html, i-zasady.html, x-ksiega-bestii-i-ziol.html); serwer zwraca 429 przy częstych zapytaniach.
- Build-packs uruchamia tylko główna sesja.

- 2026-12-24 noc: użytkownik daje wolną rękę (licencja Foundry, tokeny, czas), praca autonomiczna bez zatrzymywania. Kolejność: 1) testy w Foundry wg docs/PLAN-TESTOW-ODPOWIEDZI-GRACZY.md (automat e2e), 2) wykonanie planu „Poprawki po uwagach testerów (Sowa)” (~/.claude/plans/i-mo-e-jaki-komunikat-piped-curry-of-e2cd32e0-a104-4f3d-acdb-0be76e62c4b6.md), 3) porcje listy: reszta magii (5.4a, 5.4d, treść 5.2d–f, 5.3b–c, 5.4b–c, 5.5, przegląd etapu 5) → 4.10b–r + przegląd etapu 4 → etap 6 + przegląd. Porcjami: po każdej sprawdzenie w Foundry automatem.
- Wątpliwości na później: docs/WATPLIWOSCI-NA-RANO.md (osobny plik). Bez push: zostajemy na tym komputerze do końca prac (użytkownik, 24.12). Tylko commity lokalne.

## Wpisy
- Start: plan i pliki w docs/, CLAUDE.md i docs/PLAN.md bez „magia wstrzymana”.
- Commit 499f0ed (plan, push). Agenci w toku: ocena zdolności typów (worker), projekt magii (general-purpose opus high), broń i pancerze 7.1 (worker).
- Commit cff07a8: etap 7.1 broń i pancerze (push). Dodana partia 7.5 Niezwykła Broń i Artefakty. STAN z odhaczeniem 7.1 czeka na commit z oceną.
- Ocena etapu 0 gotowa (510 zdolności: etap 1: 44, 2: 54, 3: 37, 4: 342, 8: 33). Odesłana do poprawki: pamięć zdarzeń w turze jako nowa partia 2.6 (automatycznie, zgodnie z planem), Berserker według strony. Pytania 52–55 dopisane do PYTANIA (bez commita, idą z oceną).
- Agent 7.1 dostał partię 7.2 (przedmioty, receptury, okrzyki).
- Projekt magii gotowy: docs/MAGIA-PROJEKT.md (158 słów, 10 formuł, Wiara 5 Inwokacji + 60 Wezwań + 60 Litanii, 131 Emanacji, 12 Pieśni; nowe typy slowo/formula/modlitwa/litania/emanacja/piesn; 4 nowe kompendia w core/; partie 5.1, 5.2a–f, 5.3a–c, 5.4a–d, 5.5a–d; narzędzie magia-ze-strony). Zgodny z założeniami użytkownika. Pytania (22) i wybory (14) przepisuje worker-sonnet.
- Kolejność kodu: etap 1 → 2 → 3 → 5 → 6 po kolei (jeden worker naraz). Treść etapu 7 równolegle. Etap 4 po etapach 1–3 (te same pliki archetypów).
- Commit 0855908: etap 7.2 (push). STAN: 7.2 odhaczone lokalnie (commit z następną partią). Agent 7.x dostaje 7.3+7.4. Etap 1 (partia 1.1) i 7.5 w toku.
- Partia 1.1 zacommitowana i wypchnięta (0a73efc): pole `czasowy` z `odPoziomu` w archetypie i typie, 8 zdolności. 288/288 testów, build OK.
- Etapy 7.3 i 7.5 zacommitowane i wypchnięte (c6fcc27): 16 wierzchowców i pojazdów, 24 bronie, Kaczątko, Trupi Dech; pliki płasko (import-tresci nie zna podfolderów broni i przedmiotów). 7.4: strona nie ma ziół, czeka na autora. Magiczna Księga → etap 5. Nowa partia 1.8 (pole `modyfikatory` broni w plikach treści).
- Pytania 56–60 i część „Ekwipunek ze strony” w PYTANIA-DO-AUTORA; wybory zdolności i ekwipunku w DO-DECYZJI.
- Agent od kodu (ae46d8e9a1c654e6b) robi teraz 1.2 + 1.3 (Mazari, skrypty), raport razem. Przegląd etapu 7: reviewer a5f77850580fc122f.
- Partie 1.2–1.3 zacommitowane i wypchnięte (84f61ff): pole `droga`, lista `skrypty`, skrypt w zdolności; 290/290, build OK. Pytania 61–63, wybory (Zatrzymanie/Rozproszenie, drogi w oknie typu). Agent od kodu dostał 1.4+1.5+1.6 (z drugą częścią Skorupy).
- Przegląd etapu 7 (reviewer): 1 błąd widoczny w grze (Dusiwo „Nałóż” po każdym trafieniu → dopisek), 7 drobnych; wszystko poprawione sam, 290/290, build OK, commit wypchnięty. Etap 7 zamknięty poza 7.4 (zioła czekają na autora).
- Partie 1.4–1.6 zacommitowane i wypchnięte (1625023): cele ciezarPancerza i zasiegDystansowy, efekty opcji plemienia, przełącznik sytuacji w zdolności (`warunki`); 293/293, build OK. Pytania 64–66, wybory w DO-DECYZJI. Agent od kodu dostał 1.7 + 1.8 (ostatnie etapu 1). Potem: pełne bramki i przegląd etapu 1 (reviewer, Opus, high).
- Partie 1.7–1.8 zacommitowane i wypchnięte (0f92a16); etap 1 kompletny; pełne bramki: 298/298, build OK, node --check modułów OK. Pytania 67–69, wybory w DO-DECYZJI.
- Przegląd etapu 1: reviewer a0952f5957e3e1e69 (tylko commity 0a73efc, 84f61ff, 1625023, 0f92a16). Równolegle etap 2: nowy worker ac0680cf0ebb1d8ee na partię 2.1 (stary agent etapu 1 ae46d8e9a1c654e6b zakończony; poprawki z przeglądu etapu 1 dam agentowi etapu 2 albo zrobię sam).
- Przegląd etapu 1 (reviewer a0952f5957e3e1e69): 298/298, tekst 37 zdolności zgodny ze stroną, poważnych błędów brak. Do poprawy (dać agentowi etapu 2 razem z 2.2, po raporcie 2.1):
  1. actor.mjs ~540: czat „Oznacza cele: A, B”, choć bez wieleOznaczen Oznaczony zostaje tylko ostatni → wymienić tylko Oznaczonego, resztę jako Celowanie.
  2. templates/item/przedmiot.hbs:96 i 176: `{{localize EL.Atut.sytuacjaDomyslna}}` bez cudzysłowów → `'EL.Atut.sytuacjaDomyslna'`.
  3. module/postac/rozwoj.mjs `dane()`: `sytuacja` zostaje true po zmianie Drogi Mazari → reset, gdy zmienia się nazwa, warunek albo efekty; test.
  4. rozwoj.mjs ~539: Kości Brawury nie maleją po zmianie pochodzenia → przyciąć do nowego maksimum; test.
  5. actor.mjs `celuj({ wszystkie })` bez celów: „dowolny cel” i zużyta akcja → ostrzeżenie i przerwanie przed zużyciem.
  6. templates/actor/czesci/poziom.hbs: przełącznik sytuacji w <span>, skracanie długiej nazwy może nie działać (styles/eleora.css 375–377).
  Brak testów: efektyAtutow z sytuacja na zdolności; poAtaku jedenZnacznik ponad limit.
  Na koniec pracy do docs/POSTEPY.md: postacie trzymają kopie archetypu, typu i plemienia; nowe efekty dostanie postać po podmianie przedmiotu z kompendium.
- Partia 2.1 zacommitowana i wypchnięta (71696b5): `darmowe: okrzyk|okrzykReakcja|preparatReakcja`, nowy rodzaj efektu `ulga` (module/rules/ulgi.mjs, module/walka/ulgi.mjs), pamięć `zdarzenia`; 308/308, build OK. Pytania 70–74, wybory w DO-DECYZJI. Agent etapu 2 (ac0680cf0ebb1d8ee) dostał poprawki przeglądu etapu 1 (punkty 1–8) + partię 2.2. Po poprawkach odhaczyć „Przegląd etapu 1” w STAN.
- Partia 2.2 + poprawki przeglądu etapu 1 zacommitowane i wypchnięte (51354cd); „Przegląd etapu 1” odhaczony; 318/318, build OK. Pytania 75–79, wybory w DO-DECYZJI. Agent etapu 2 (ac0680cf0ebb1d8ee) dostał 2.3+2.4+2.5 i drobiazg z zaplac() przed celuj. Potem 2.6 (49 zdolności, pamięć zdarzeń) — rozważyć nowego agenta, bo ten ma długą rozmowę.
- Partie 2.3–2.5 zacommitowane i wypchnięte (3434e73): naPoziom z karty używającego (parowanie, zaslona, zaslonaPolowa), koniec `turaBiezaca`, 14 skryptów, przyciski Ataku Okazyjnego; 329/329, build OK. Pytania 80–82, wybory w DO-DECYZJI. Agent etapu 2 (ac0680cf0ebb1d8ee) dostał 2.6 (pamięć zdarzeń, 49) + automatyczny warunek „po Przygotowaniu” dla ulg z 2.1 + Taniec Stalomiota i Krwią i Blizną z 1.6. Potem pełne bramki i przegląd etapu 2.
- Partia 2.6 zacommitowana i wypchnięta (cff8df1); etap 2 kompletny; pełne bramki: 342/342, build OK, node --check OK. Pytania 83–84, wybory w DO-DECYZJI. Odhaczone w STAN (lokalnie, wejdzie z następnym commitem): Etap 1, Etap 2.
- Przegląd etapu 2: reviewer a9a0db71876275295 (commity 71696b5, 51354cd, 3434e73, cff8df1). Równolegle etap 3.1: nowy worker a11ff386eb0e6ed41 (położenie żetonów); poprawki z przeglądu etapu 2 dam jemu po 3.1 albo zrobię sam. Stary agent etapu 2 (ac0680cf0ebb1d8ee) zakończony.
- Przegląd etapu 2 (reviewer a9a0db71876275295): poważnych błędów brak; Wściekły Atak (tekst) poprawiony sam i wypchnięty (commit „Berserker: Wściekły Atak…”). Do poprawy — dać agentowi etapu 3 (a11ff386eb0e6ed41) po raporcie 3.1:
  2. module/walka/atak.mjs:601 `stanObroncy` → `migawkaObrony(aktor, reakcja)` bez atakującego (linia 672 podaje): Krwawe Rany i W Punkt nie liczą wcześniejszych trafień, gdy obronę rzucono z karty i połączono z menu.
  3. module/walka/efekty-czasowe.mjs:89 `liczy` ustalane przy tworzeniu karty, nie przy kliknięciu „Nałóż” (turaBiezaca) → ustalać w `nalozNaAktora`.
  4. module/czat/karty.mjs `podepnijKarte`: przycisk kontry widzą tylko właściciel atakującego i MG; „przekieruj” widzi obrońca → spójnie: kontra dla właściciela obrońcy? (albo zostawić i wpisać w DO-DECYZJI — obecny wpis mówi „atakujący albo MG”).
  5. RYZYKO: module/data/actor.mjs:166 → documents/actor.mjs:653 `stanPamieciWalki` w prepareDerivedData przegląda game.combats i combatant.actor (niepołączone żetony: kolejność/rekurencja, koszt). Rozważyć przeniesienie/ochronę.
  6. rozwoj.mjs `przytnijBrawure`: czy aktor jest przeliczony przed hookiem updateItem (inaczej stary limit).
  7. module/walka/pamiec.mjs:79–81, :105 zapis przez gniazdo do MG bez kolejki: dwa zapisy naraz nadpisują się → przez `wKolejceKart` albo kolejkę na aktora.
  8. Zbędne zapisy: Zasłona z listy zapisuje flagę 2× (actor.mjs:750 i walka/zdolnosci.mjs:183/228); atak: update kosztu i osobny zapis flagi → jedno update.
  9. Brak `uzycie:<nazwa>` przy Zamęcie z listy i Komendzie darmowej z natury (towarzysze.mjs `uzyjKomendy`).
  Do sprawdzenia w Foundry (POSTEPY): pamięć walki z niepołączonym NPC, metryWTurze, przycisk kontry.
- Partia 3.1 zacommitowana i wypchnięta (130c661): module/rules/polozenie.mjs, module/walka/polozenie.mjs, warunki i liczniki z mapy, Atak z Zaskoczenia, zasiegWrecz, skrypt przedmiotu; Trofeum z Dzika według strony (3 m); 355/355, build OK. Pytania 85–88, wybory w DO-DECYZJI (położenie). Agent etapu 3 (a11ff386eb0e6ed41) dostał poprawki przeglądu etapu 2 (1–8) + resztki 3.1 (Półmiecz/Obrona/Cięcie ostrzeżenia, atuty z Pchnięciem). Potem 3.2 i 3.3, przegląd etapu 3.
- Poprawki przeglądu etapu 2 + ostrzeżenia z mapy zacommitowane i wypchnięte (c08511d): jestWalczacym (bez sięgania po aktora syntetycznego), kolejka na aktora w pamięci, jeden zapis Zasłony/Ataku, trafieniaMigawki w polaczTesty, koniecWChwiliNalozenia, aktor.reset() przed przycięciem Brawury, kontra widoczna dla obrońcy; 356/356, build OK. „Przegląd etapu 2” odhaczony. Agent etapu 3 (a11ff386eb0e6ed41) dostał 3.2 + 3.3 + celObok dla Rozbicia.
- Etap 4 ruszył równolegle z 3.2–3.3 na plikach, których etap 3 nie dotyka: worker a416feb779c794f4b (4.8 plemiona + 4.9 Władca Bestii, potem 4.6 + 4.7; też Trofeum Przewodnika Luborian według strony → po nim usunąć wpis z „Tekst różni się od strony” w STAN), worker a2e852c2780eef31c (4.2 Łotr + 4.5 Herold, potem 4.1, 4.3, 4.4). Agenci odhaczają tylko swoje pozycje w STAN; pytania i wybory dopisuję ja. Commit każdej partii osobno, `git add` tylko jej plików.
- Commity wypchnięte: 6721c80 (3.2–3.3: „Rzuć”, ataki specjalne, Rozbicie; pytania 89–92), 73b7ba8 (4.8–4.9 plemiona, Władca Bestii, Trofeum Przewodnika), 9523ab5 (4.2 Łotr, 4.5 Herold; pytania 93–95; partia 4.10 i spis „Kandydaci do nowego kodu z etapu 4” w STAN). 370/370, build OK, node --check OK. Etap 3.1–3.3 odhaczony. STAN przy równoległych agentach commituję częściowo: skrypt scratchpad/stan-czesciowy.mjs + git hash-object/update-index.
- Przegląd etapu 3: reviewer ac0cac143baff4b67 (130c661, część c08511d, 6721c80). Poprawki: dać agentowi etapu 3 (a11ff386eb0e6ed41, zna kod) albo nowemu workerowi, gdy agenci etapu 4 nie ruszają tych plików (oni tylko content/).
- Agent a2e852c2780eef31c dostał 4.1 + 4.3 + 4.4 (z oceną Wściekłego Ataku). Agent a416feb779c794f4b dostał 4.6 + 4.7 + trofea Ryś/Niedźwiedź/Jeleń + budowę Tatuażu w Drodze Węża i Żaby (po niej usunąć wpis z „Tekst różni się od strony”).
- Dalej: 4.10 (kod dla kandydatów, worker), przegląd etapu 4, etap 5 (magia), etap 6, zamknięcie.
- Etap 5.1 (wspólne zasady magii): worker a195f937104d0c265, równolegle z treścią etapu 4 i przeglądem etapu 3. Po 5.1: temu agentowi poprawki z przeglądu etapu 3, potem 5.2a. migrateData → przegląd od razu.
- Przegląd etapu 3 (reviewer ac0cac143baff4b67): 370/370, tekst 26/36 zdolności zgodny, import cykliczny bezpieczny. Do poprawy — dać agentowi 5.1 (a195f937104d0c265) po raporcie 5.1:
  1. atak.mjs:195-197: Przynęta + Półflanka z mapy → jedenZGrupy zostawia Półflankę; liczyć fl = przyneta ? "pelna" : fl przed pozycjami.
  2. walka/polozenie.mjs:66 zetonySceny: ukryte żetony (document.hidden) liczą się u gracza (podpowiedzi Młyńca itp., Osaczenie, flanka) → pomijać ukryte (poza samym atakującym i wskazanym celem); wybór do DO-DECYZJI.
  3. rules/polozenie.mjs:86 wZasiegu + walka/polozenie.mjs:19: skala sceny (1,5 m albo 5 ft na pole) → sąsiad zawsze w zasięgu broni białej; jednostki inne niż metry: liczyć w polach albo ostrzec; wybór do DO-DECYZJI.
  4. atak.mjs:384: Na Przestrzał działa też przy „Rzuć”/Zmyłce w kilku celów → tylko atak bronią (bez bron.rzut).
  5. atak.mjs:368: uwagiAtakuNaWielu tylko w if (wrecz) → Nacięcie dystansowe bez ostrzeżeń; wywołać poza tą gałęzią.
  6. atak.mjs:394: Przyczajona Czapla przy dystansie: brak instrukcji (pytanie 85 przyjęło: tylko wręcz) → dopisek w mazari.md: zrobię sam po agencie 4.7 (albo pozycja niezaznaczona).
  7. karty.mjs:54: cel na linii strzału może wydać Reakcję na obronę, która się nie liczy → tylko „Bez obrony” albo bez pobrania Reakcji.
  Drobiazgi: „Druga broń” w oknie Rzuć; odznaczenie Flanki/Zaskoczenia zostawia zależne pozycje; Wylot bierze surowe z nadwyżką i karami atutów (ma być połowa samych obrażeń ataku); naLinii próg 0,5 pola pomija skos przez róg (0,71); uwagiAtakuNaWielu bez Wypadu, polozenieAtaku z Wypadem; odchylenie rzutu nie zmienia się po Heroizmie; żeton 0,5 bez siatki środek jak 1×1; duży cel 2×2: Półflanka zamiast Pełnej na wprost (wybór do DO-DECYZJI); testy: sąsiad przy skali ≠1 m, Przynęta z Półflanką.
  Do POSTEPY (sprawdzić w Foundry): movementHistory w v14, ukryte żetony u gracza, heksy, towarzysz z niepołączonym żetonem (zetonAktora null → flanki BB się nie zaznaczą), wygląd „Rzuć” w ciemnym motywie.
- Commit 315fea1 (wypchnięty): 4.1, 4.3, 4.4, 4.6, 4.7 + trofea + Tatuaż Węża i Żaby (wpis „Tekst różni się od strony” usunięty, sekcja zniknęła) + Szarża 5 m w content/akcje/ruch.md + tryb rozkazujący (Pełna Moc, Zawsze pod ręką) + Przyczajona Czapla przy dystansie (punkt 6 przeglądu etapu 3 załatwiony). Pytania 96–104. „Etap 4” odhaczony. Treść sprawdzona na czystym HEAD w tymczasowej kopii repo (worktree + junction node_modules; junction usuwać przed `git worktree remove`): 370/370, build OK. W głównym drzewie 2 testy padają przez niedokończoną 5.1.
- Agenci etapu 4 (a416feb779c794f4b, a2e852c2780eef31c) zakończeni.
- Projekt partii 4.10: general-purpose opus a1d1b601f970e685f, tylko zapis części „Kandydaci…” w STAN jako partie 4.10a… Potem kod 4.10 robi worker po 5.1 i poprawkach etapu 3 (albo między partiami magii).
- Commit 0d8a245 (wypchnięty): magia 5.1 (MAGIA w config, śledzenie zaklęcia, Zerwanie, Ofiarowanie, obrażenia w „Nałóż”), bez migracji danych; 386/386, build OK; pytania 32–33 w „Zasady ogólne, walka i magia”, wybory w DO-DECYZJI/Magia. Etap 5.1 odhaczony.
- Agent a195f937104d0c265 dostał poprawki z przeglądu etapu 3 (1–5, 7 i drobiazgi). Potem 5.2a (Arkana: kod).
- Commit a3d7615 (wypchnięty): poprawki po przeglądzie etapu 3 (Przynęta, ukryte żetony, skala sceny, Na Przestrzał przy rzucie, przycisk „Na linii strzału”, Na Wylot, naLinii, Wypad, żeton 0,5, flanka przy dużym celu); 394/394, build OK. „Przegląd etapu 3” odhaczony. Wpisy w DO-DECYZJI (położenie, ataki specjalne).
- Agent a195f937104d0c265 dostał 5.2a (kod Arkanów, narzędzie magia-ze-strony, kompendium arkana z podfolderami i import-tresci z podfolderami). Po 5.2a: treść 5.2b–f u 2–3 agentów od treści równolegle; kod 5.3a dalej u tego agenta. STAN nie rusza (4.10 projektuje a1d1b601f970e685f).
- Commit (wypchnięty): projekt 4.10 w STAN (18 partii 4.10a–r, 85 zdolności). Wybory projektowe i lista „po partii usuń” w .superpowers/sdd/podrecznik/4.10-wpisy.md (dopisywać do DO-DECYZJI po zrobieniu partii).
- Kolejność kodu (jeden agent kodu naraz): 5.2a → 5.3a → 5.4a → 5.4d (każda odblokowuje treść dla agentów od treści) → 4.10a–r → 5.5. Treść magii równolegle u 2–3 agentów.
- Commit f9ff9f5 (wypchnięty): magia 5.2a (kod Arkanów, narzędzie magia-ze-strony, 5 wzorów), pytania 34–35 o magię, wybory, w STAN kolejność dalszej pracy i wybory z projektu 4.10 (plik 4.10-wpisy.md przeniesiony do STAN), POSTEPY: część „Zdolności typów, mapa i magia” i aktualne kompendia. 414/414, build OK (arkana: 5). Agenci zakończeni.
- Użytkownik przenosi pracę na drugi komputer. Dalej według docs/PODRECZNIK-STAN.md (na górze kolejność). Ten plik zostaje tylko tutaj.
- Noc: start 3 agentów: e2e Foundry wg PLAN-TESTOW-ODPOWIEDZI-GRACZY (general-purpose opus, worktree, serwer 30001), Sowa A+C (worker), Sowa B (worker). Push zablokowany przez auto mode i niepotrzebny.
- fae3407: Sowa A+B+C zacommitowane (549 testów). Start: reviewer Sowa (migracja zasłony!), worker 5.4a kod Dzikiej Magii, worker 5.2d, worker 5.2e. e2e odpowiedzi graczy nadal trwa.
- eb4c5e7: 5.2d zacommitowana. Start worker 5.2f.
- a8835cd 5.2e, ce99381 poprawki po przeglądzie Sowy (pkt 1-4,8; 5-7 w WATPLIWOSCI), c2dbcd0 5.2f — Arkana komplet (168). Start worker 5.3b, worker 5.3c. Trwa: 5.4a kod, e2e.
- f5a4516: Wiara 5.3b–c (125 wpisów, 550 testów w czystej kopii). Czekam na 5.4a kod i e2e.
- dc76cb5: 5.4a kod Dzikiej Magii (567 testów). Start worker 5.4d Bard, 5.4b, 5.4c. e2e trwa. Potem: 5.5 (a–d) i przegląd etapu 5, test Foundry porcji magii.
- dcb14c8: poprawki 2 błędów z e2e (keepId towarzysza, #kluczeZdarzen). e2e plan odpowiedzi graczy: 25/25 działa. UWAGA: wcześniej przez pomyłkę usunąłem worktree 'wt' agenta e2e (komenda po ';'); używać unikalnych nazw (wt-sesja).
- d8bee03: 5.4c. Do zrobienia po 5.4b/5.4d: Wzmocnienia z przypisania od max(poziom, suma wymagań) w rules/emocje.mjs.
- 5ab21c7: 5.4b (131 Emanacji razem, 567 testów w czystej kopii). Czeka: 5.4d Bard, e2e Sowa. Potem: poprawka Wzmocnień Emanacji, 5.5a–d, przegląd etapu 5, e2e magii.
- 764d52d 5.4d Bard, c83b4d0 poziom bazowy Emanacji (579 testów). Start worker 5.5-kod (inkantacja, rozladowanie, przedmioty, obszary zaklęć, wzory). Potem treść 5.5a–d (3 naraz), przegląd etapu 5, e2e magii.
- e2e Sowa + 4.10a + regresje: 83/83 działa (zestaw 150-sowa.mjs). Drobne do zrobienia po 5.5-kod: ramka pola liczby w oknie testu w ciemnym motywie (styles/eleora.css, okno testu, zrzut out/150-13-okno-ciemne.png).
- 3658275 kod 5.5 (589 testów), 0baa7a7 ramka pola liczby. Start: 5.5a1 (mag _archetyp+biali,blekitne,brazowi,fioletowi), 5.5a2 (granatowi,karmazynowi,roza,szarzy,wolni,zieloni), 5.5b (kaplan, guslarz). Brief: scratchpad/brief-55.md. Potem 5.5c Czarownik, 5.5d 49 atutów, 5.5e obszary zaklęć w treści, przegląd etapu 5, e2e magii.
- 9c72201 5.5a1, ab298d2 5.5a2 (Mag komplet). Start 5.5c Czarownik, 5.5d atuty magiczne (50). Trwa 5.5b Kapłan+Guślarz. Potem 5.5e obszary zaklęć w treści.
- 6a25c29 5.5b. Start 5.5e obszary w treści. Trwa 5.5c, 5.5d.
- ea57ce6 5.5c Czarownik.
- 00d57b8 5.5e obszary.
- de78544 5.5d atuty; etap 5 treść i kod komplet. Start: reviewer kod etapu 5, reviewer treść etapu 5, e2e magii (wt-e2e-magia). Równolegle zaczynam porcję 2: 4.10b (worker).
- 4.10b gotowe (Czyste Cięcia, Mordercza Celność, skrypt zabiSkok); worker: 596 testów; commit poniżej. Przegląd kodu etapu 5: 1 poważne (przedmioty poziomów przy kolizji nazw), 1 średnie (Koncentracja), 4 drobne — poprawiam sam.
- Poprawki przeglądu kodu etapu 5 (1–4) w commicie; 5 i 6 do WATPLIWOSCI.
- Przegląd treści etapu 5: teksty 440/440 zgodne ze stroną; 3 średnie (wielokrotne Nałóż na tę samą postać w ~15 dopiskach, Nałóż na siebie przy nakładaniu samoczynnym, Prześladowca bez Oszołomienia) + drobne. Decyzja: poprawiam dopiski (wzór Drzazgi), nie kod — worker w toku.
- 4.10c (Przyjęcie) i 4.10d (Przedłużenie Pięści, W drzazgi!) gotowe, 603 testy, commit poniżej.
- Worker 4.10: wysłane 4.10e i 4.10f.
- Dopiski magii po przeglądzie treści: 35 plików + DO-DECYZJI, commit poniżej. Pnącza Krwawnicy zostały (format nie pozwala).
- 4.10e (Okrzyk: zasięg, cele, wOkrzyku) i 4.10f (ulgi akcji podstawowych) gotowe, 610 testów, commit poniżej. Wpisy (4.10f) przeniesione do DO-DECYZJI.
- Worker 4.10: wysłane 4.10h i 4.10i.
- Testy e2e magii (c88a79d, ~190 sprawdzeń): 2 błędy, oba poprawione w 428cd30 i sprawdzone na 2b5d172. Przegląd etapu 5 odhaczony.
- Zlecony projekt partii etapu 6 (general-purpose opus, tylko odczyt, wynik scratchpad/projekt-etap6.md).
- 4.10h (nokaut, Mistrzowska Szermierka) i 4.10i (Ataki Okazyjne z karty) gotowe, 619 testów; wpisy (4.10h), (4.10i/k) przeniesione; Karcenie usunięte z DO-DECYZJI.
- Worker 4.10: wysłane 4.10g i 4.10j.
- Pytania 79–83 przeniesione do części Atuty i zdolności jako 113–117 (każda część ma własną numerację; nowe pytania o zdolności typów dopisuj tam).
- Projekt etapu 6 wpisany do PODRECZNIK-STAN (## Etap 6: partie, 6.1–6.7), pytania 79–93 w części Zasady ogólne. 6.1 (sama treść) zlecam obok 4.10.
- 6.1 gotowe (3 dzienniki zasad, tekst Oddania inicjatywy, etykieta „Zasady”), commit poniżej.
- 4.10g (Dziki Ruch) i 4.10j (Zaskoczenie z przebiegu walki) gotowe, 631 testów; wpisy przeniesione, wpis o Zaskoczeniu z HUD-u usunięty; pytania 118–119.
- Worker 4.10: wysłane 4.10k i 4.10l.
- Zlecone testy e2e 4.10b–j w Foundry (general-purpose opus, kopia 5265361, zestaw 170-zdolnosci-410.mjs).
- 4.10k (okazje ze sceny) i 4.10l (liczniki Okrzyków) gotowe, 642 testy.
- Worker 4.10: wysłane 4.10m i 4.10n.
- 4.10m (skutki Okrzyków) i 4.10n (Okrzyki z poziomu przez pole przedmioty) gotowe, 651 testów; naprawa flagi przedmiotów poziomu teraz jednorazowa (flaga przedmiotyPoziomowNaprawione).
- Worker 4.10: wysłane 4.10o i 4.10p.
- 4.10o (Rogi, Uścisk raka) i 4.10p (darmowy poziom: Trening Bojowy, Wzrost Mocy, też magiczne archetypy) gotowe, 659 testów; wpis Wzrost Mocy usunięty z DO-DECYZJI.
- Worker 4.10: wysłane 4.10q i 4.10r (ostatnie).
- Testy e2e 4.10b–j (5265361): 94/94, konsola czysta. Do poprawy po 4.10r: (1) napis „wykorzystana” w pytaniu o koszt mówi „w tej turze albo rundzie” także przy okresie walka (lang/pl.json ~963, module/walka/ulgi.mjs:16); (2) Flanka zaznacza się przy ataku z daleka (module/walka/polozenie.mjs ~110–131, też Wężowa Flanka).
- 4.10q (Zatrucie z preparatów) i 4.10r (dawki trucizny) gotowe, 672 testy. Wszystkie partie 4.10 zrobione; część Wybory z projektu 4.10 usunięta. Następnie: dwie drobne poprawki z testów e2e, potem przegląd etapu 4.
- Uruchomione: reviewer kodu etapu 4 (4.10, kopia e5b90de), reviewer treści etapu 4, worker etapu 6 (6.2, brief scratchpad/brief-6.md). Stary worker 4.10 zakończony.
- 6.2 (Podróż) gotowe, 679 testów, commit poniżej.
- Przegląd etapu 4: kod 0 poważnych, 1 średnie (Celowanie na wszystkich wielokrotnie), 3 drobne; treść: wszystkie zdolności porównane, Władca Bestii niezgodny z obecną stroną (Osowiały, Wyraźna Komenda), 2 cechy plemion. Poprawki: worker 'Poprawki po przeglądzie etapu 4' (Władca Bestii, nokaut, Szermierka, trucizny, dopiski); Podnieś + plemiona → worker 6.3. Po poprawkach: testy e2e w Foundry (4.10k–r + Władca Bestii + 6.2).
- Poprawki po przeglądzie etapu 4 w ef26c9d (czysta kopia: 683 testy). Dokumenty: BESTIE-STAN, POSTEPY, pytanie ZT-2 rozstrzygnięte stroną, nowe pytanie Osowiały, DO-DECYZJI. Listy dla autora (LISTA-DLA-AUTORA*) nie zmieniane z zasady. Przegląd etapu 4 zamknięty po testach e2e.
- 6.3 (Czas wolny, Odpoczynek według strony, Opieka, cechy plemion Okna; poprawka podwójnego Podnieś; teksty Panorian i Leorian) gotowe, 690 testów. Na 6.5: Tołhaj, Polowanie, Trochę boli, Krąg Walki, Bagienna Alchemia, receptury Alchemika, Hukówka.
- Worker etapu 6: wysłane 6.4.
- 6.4 (test ciągły) gotowe, 696 testów.
- Worker etapu 6: wysłane 6.5.
- 6.5 (Praca w Oknie + cechy plemion do Okna, Arcyalchemia) gotowe, 706 testów; Receptury Alchemika i Hukówka zostają opisem. Następne: 6.6, potem 6.7.
- Worker etapu 6: wysłane 6.6.
- Testy e2e 4.10k–r + Władca Bestii + 6.2 (93c1f90): 108/110; błąd 4.10k (okazje ze sceny przeciw sojusznikowi) poprawiony w commicie poniżej. Przegląd etapu 4 zamknięty.
- 6.6 (Trening; poprawka cofania sakiewki z 6.5) gotowe, 715 testów.
- Worker etapu 6: wysłane 6.7 (ostatnia). Potem: przegląd etapu 6 (kod + treść), poprawki, testy e2e 6.3–6.7 w Foundry.
- Zlecone testy e2e 6.3–6.6 (kopia 4b040ac, zestaw 190-czas-wolny.mjs).
- 6.7 (Oddanie inicjatywy) gotowe, 726 testów. Lista kroków do e2e: scratchpad/kroki-6.7.md. Wszystkie partie etapu 6 zrobione.
- Uruchomione przeglądy etapu 6 (kod na 170f669, treść). Testy e2e 6.3–6.6 trwają; po nich e2e 6.7 według kroki-6.7.md.
- Przegląd kodu etapu 6: 3 poważne + 3 średnie (głównie 6.7: usunięcie celu oddania, okno otwarte przy zmianie tury, pomijaj pokonanych, następna runda w środku, łańcuch a druga tura; test ciągły prawy klik poza kolejką) + drobne → worker etapu 6 poprawia.
- Testy e2e 6.3–6.6 (4b040ac): 128/128, konsola czysta. Uwagi: okno Opieki pokazuje wszystkie postacie graczy (89 w świecie testowym); POSTEPY „trening Woli (20 PD za poziom)” do doprecyzowania (20 × nowy poziom).
- Przegląd treści etapu 6 (170f669): tekst ze strony zgodny słowo w słowo; 2 średnie (dopiski Leorian i Turian nieaktualne po 6.5–6.6: Praca i Trening same dodają kość), 17 drobnych (odmiana „tego wierzchowca”, dopiski czas-wolny/podroz/oddanie/test-ciagly, lang Panorianie, DO-DECYZJI 514/516/525/535, POSTEPY). Do zlecenia workerowi po poprawkach kodu.
- 66e056e: poprawki po przeglądzie kodu etapu 6 (punkty 1–9), 730 testów. Wysłane: testy e2e 6.7 z czystej kopii 66e056e (kroki w scratchpad/kroki-6.7.md) i poprawki treści 1–19 (worker-sonnet).
- Poprawki treści etapu 6 (1–19) zrobione, 730 testów; dodatkowo POSTEPY: nazwa pozycji Rzemiosła.
- Testy e2e 6.7 i poprawek (66e056e): 102/102, konsola czysta. Etap 6 i przegląd etapu 6 odhaczone, POSTEPY nagłówki, WATPLIWOSCI, CLAUDE.md status. Porcja 3 zamknięta.
- Wydanie 0.12.0 (24cfe08, tag v0.12.0): push main + tag, Action OK. Decyzje użytkownika 24.12 rano: Flanka tylko w zasięgu + Pięściarz (83be763); bez cofania oddania, Opieka z bieżącej sceny (fc893b2); Władca Bestii zostaje wg nowej strony.
