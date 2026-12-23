# Postęp: atuty do kompendium (poza gitem)

Plan: C:\Users\luczy\.claude\plans\przygotuj-si-na-prowadzanie-hashed-phoenix-of-1e6919b4-1bcc-4815-b7f7-0e72e4ac5a45.md
W repo (po partii przygotowania): docs/ATUTY-PLAN.md, docs/ATUTY-STAN.md.

## Obowiązujące decyzje
- Wszystkie atuty; kolejność: mechanizmy poz.1 → poz.2 → poz.3 → proste (0/T/F) → magia.
- Nowy rodzaj efektu dla wielu atutów: edycja w oknie atutu w Foundry. Atut z jednorazowym rozbudowanym działaniem: skrypt w kodzie (`skrypt: nazwa`), bez ustawień w oknie.
- Warianty: osobny atut na wariant.
- Push na main po każdej partii (zgoda przez zatwierdzenie planu). Bez tagu, bez wersji, bez Foundry.
- Pracują agenci; główna sesja: diff --stat, npm test, build-packs, commit, push. Kod i treść czyta reviewer na koniec etapu.

## Wpisy
- Przygotowanie: gotowe, commit+push. Otwarte: nazwy folderów (Zdolności użytkowe), Tatuaż Skorpiona vs „Tatuaż Mazari: …”, dodatkowe rozbite warianty (Akt Brawury, Łzy Svara, Lęk, Łatka, Śluby, Empatyczne Skupienie), 4 skrócone opisy.
- 1.1 darmowe: commit+push. Pytania 9,10 do autora. Dwa Sztychy czekają na 2.3.
- 1.2 premia z liczby: commit+push. Pytania 11,12. Do przeglądu: pozycje z liczbą zaśmiecają każde okno (Kontra, Łabędzi Taniec, W Ogniu Walki).
- 1.3 stan po trafieniu: commit+push. Pytania 13-15. Do przeglądu: 'Brak' = każdy typ w polu typu; 'stan' wybieralny w czasowy; warunki Obalenia itp. do zaznaczenia przy każdym ataku.
- 1.4 Celowanie: commit+push. Pytania 16-19. Rozpoznanie Gruntu czeka na 2.3. Do przeglądu: zdjęte max 3 Celowania w data/actor.mjs; Celna Obrona tylko z karty ataku.
- 1.5 koszt rozwoju: commit+push. Pytania 20-21. Stary czeka na 1.6 (Splendor).
- 1.6 Splendor/Inicjatywa: commit+push.
- 1.7 Hart: commit+push. Do przeglądu: kara nie przechodzi przez menu-sporu.
- 1.8 inna umiejętność: commit+push. Pytania 22-25. Do przeglądu: zamiana atrybutu + umiejętności naraz daje złą pulę.
- 1.9 obrona: commit+push. Pytania 26-29.
- 1.10 premia=atrybut: commit+push. Pytania 30-32.
- 1.11 sytuacja: commit+push. Pytania 33-36. CSS zmieniony (arkusz-postaci) — przegląd: czytelność.
- 1.12-1.15: commit+push. Pytania 37-43. Etap 1 kod gotowy → przegląd etapu (zakres becbb7b..HEAD).
- 2.1 kara/skrypt: commit+push. Pytania 44-45.
- Przegląd etapu 1: brak krytycznych; 104/104 opisów zgodnych. Do poprawy po 2.2 (worker afe): (1) actor.mjs:534 dodajCel bez limit → ucina Celowanie do 3; (2) zawsze:false przy statystyka/limit/ochrona poza atutem postaci — ukryć/odrzucić; (3) zawsze przy zamiana:szermiercza — ukryć, nie importować; (4) zaKazde + naPoziom naraz w oknie/imporcie, poziom stanu > max; (5) heroizm.sesji niewidoczne po usunięciu Szczęściarza; (6) pula:obrona z atak — pomijać/ukryć; (7) pytanie do autora: koszt rozwoju wstecz i przy wyłączeniu atutu. Plus docs etapu 1: PLAN.md, POSTEPY.md, ATUTY-OCENA.md.
- 2.2 pamięć: commit+push. Pytania 46-50. Uwaga: zapis pamięci w 2 krokach (unset+set) — wyścig.
- Poprawki przeglądu 1 + docs: commit+push. Etap 1 zamknięty.
- 2.3 wynik ataku: commit+push. Pytania 52-55.
- 2.4 preparaty: commit+push. Pytania 56-59. Żagiew czeka na obszary (etap 3 projekt).
- 2.5 gdy: commit+push. Etap 2 kod gotowy → przegląd 8e713b7..HEAD. Etap 4: atuty z warunkiem Szał/Powalony/Unieruchomiony → pole gdy.
- Przegląd etapu 2: 12/12 opisów zgodnych, testy OK. Do poprawy po 3.1: (1) Salamandra: Nałóż na chybionych celach (kazdyCel); (2) Wybicie/Ropucha: wiadomość „Nałóż” bez odnośnika do karty ataku → Heroizm odwraca wynik; dać odnośnik {wiadomosc,cel} i liczyć z aktualnej karty; (3) wyścig dwukliku: Zadaj obrażenia i Celowanie +1 przez wKolejceKart, oznaczać zastosowano przed await; (4) Rozpoznanie Gruntu: cel nietrafiony dla nakładania; (5) Miecznik premia na każdym celu karty → tylko pierwszy; (6) Podpalona Broń w cudzej turze trwa za długo → pytanie albo koniec tury bieżącej; (7) Dwa Sztychy/Tysiąc Cięć: drugi typ i Oburącz; (8) Rozpoznanie Gruntu: bez premii za Oznaczenie.
- 3.1 Brawura/Łzy: commit+push. Pytania 60-65. Do poprawy: licznik Brawury ukryty u postaci bez limitu (wcześniej widoczny) — pokazywać też przy atucie z zasob.
- Poprawki przeglądu 2: commit+push. Etap 2 zamknięty.
- 3.2 wiele celów: commit+push. Pytania 66-69.
- 3.3 mutacje/kalectwa: commit+push. Pytania 70-74. Etap 3 kod gotowy (bez towarzyszy i obszarów).
- Start równolegle: przegląd etapu 3 (9facdfe..b472f53), projekt poziom 3 → docs/ATUTY-PROJEKT-POZIOM-3.md, 6 workerów 4.1–4.6 (bez build-packs, bez ATUTY-STAN; pytania w raportach → dopisać ja). Potem: build-packs, odhaczenie (worker-sonnet), commit per partia.
- 4.3 zdolności ogólne: commit+push (bez odhaczenia STAN i pytań — na koniec etapu 4). Pytania 4.3: Doliniarz (Ukrywanie czy Kradzież; przyjęte Ukrywanie); Jak ryba w wodzie (kilka razy na różne środowiska? przyjęte 1); Pieśniarz (wszystko jak Instrument Prosty, też Koncentracja Barda? przyjęte tak, system +1 Występy); Mówca/Szlachetne Usta/Uwodziciel/To co chcą usłyszeć (test Charyzmy = wszystkie umiejętności Charyzmy? przyjęte tak); To co chcą usłyszeć (Empatia kosztuje akcję? 1 test czy rozmowa? przyjęte 1 test, bez akcji).
- 4.2 cechy negatywne: commit+push. Częściowe: Nadpobudliwość, Ślub Wstrzemięźliwości w Jedzeniu, Nałóg. Pytania 4.2: Osłabiona Odporność = Podatność na Trucizny (różny bonus)?; Kurza/Księżycowa Ślepota a Obrona (przyjęte bez Obrony); Paraliż Bojowy poziom Unieruchomienia (przyjęte 1, Siła 3 pamięta MG); Lęk przed Magią/Alchemią „reakcja Ucieczki” — Odskok?; Nadpobudliwość akcje z rzędu przez tury?; Ślub Wstrzemięźliwości test regeneracji = Krzepa przy Odpoczynku?; błędy tekstu na stronie: wstęp Ślubów urywa się na „postaraj się”, w Wykluczeniu powtórzony fragment.
- 4.4 bojowe A–P: commit+push. Częściowe: Droga Leoryty, Druga Skóra, Krwawe Wyrwanie, Mistrzostwo w Tarczy, Pewne Oko, Pomoc, Półmiecz, Przewodzenie. Pytania 4.4: Halabarda Kolna bez atutu?; Mistrzostwo w Tarczy +1 do Zasłony i Parowania, tarcze bez premii Parowania?; Droga Leoryty Pawęż+Włócznia −1 każda?; Druga Skóra −1 na część czy całość?; Pomoc jeden test, też atak?; Bezpośrednie Trafienie Ogłuszające=Obuchowe?. Pomysł: gdy „po Szarży”, „broń dobyta w tej turze”, „kara za zasłonę”.
- 4.5, 4.6, projekt poziom 3: commit+push. Pytania 4.5: Szermiercza warunek premii; Wszystko pod kontrolą — wszystkie reakcje?; Specjalizacja w Tarczy każda tarcza?; Hajduk Forkiet +1 do +2?; Strażnik zawieszona tarcza = atak drzewcową?. Pytania 4.6: Koszt 20 Szkoła Proporca vs Tylko Włócznia; Atak z Zaskoczenia = atak na Zaskoczonego?; Łasica premia do następnej tury?; Czapla Ataki Okazyjne?; Pętla czas Unieruchomienia. Kod do rozważenia: Wyczulone Zmysły (sąsiedztwo do Intuicji metrów przy Oślepieniu). Projekt: 9 pytań do użytkownika + 6 do autora (w docs/ATUTY-PROJEKT-POZIOM-3.md).
- 4.1: commit+push; build-packs: 435 atutów, 240 testów. Pytania 4.1: Licencjonowany Mag „Magia”=Arkana?; Trening Magiczny zabiera tylko umiejętność bojową 2 i Specjalizację?; Oburęczność „wręcz”=bez broni?; Zastępcze Zmysły kara Ślepoty do Percepcji?; Sokół zasłonięty=Przeszkoda −3?; Jak na psie 2 punkty życia/tydzień kiedy?; Maski ciężar zwykłej=1?; Nastrok „wszystkie testy” z Obroną? (przyjęte bez). Kod do rozważenia: wierszeStatystyki przekazuje cel statystyki (Ślad po Stryczku); bronie Ukąszenie (Żmija) i Plucie trucizną (Żaba).
- Przegląd 3: brak poważnych, 55/55 zgodnych; poprawki 1-7 + B (wierszeStatystyki) + C-E (STAN, pytania, docs) zlecone workerowi afe. Przegląd 4 uruchomiony (e2155a7^..8ca7615, porównanie bezpośrednio z HTML). Potem etap 5 magia.
- Poprawki przeglądu 3 + porządki 4: commit+push. Pytania 75-111. Do przejrzenia przez użytkownika: założenia przy Łasicy, Czapli, Ataku z Zaskoczenia, tarczach, ciężarach.
- Przegląd 4: 435/435 zgodnych z HTML, nic nie brakuje; poprawki (Pewne Oko, szermiercza w 2 szkołach, Dziecko*) commit+push. Pozostałe uwagi (Ślepoty a Obrona, pula charyzma, poziomAtrybutu a koszt PD) = pytania do autora już/ewentualnie.

## Etap 5
- Commit 025d329: rodzaj magiczna, 49 atutów magicznych, cele magia (pula, trudnosc), zamiana zaslona. npm test 244/244, build-packs 484 atuty. Pushed.
- Przegląd etapu 5 (reviewer) uruchomiony.
- 88f2fc7 poprawki z przeglądu etapu 5, potem odhaczenie przeglądów. Wszystkie etapy zrobione. ATUTY-PLAN i ATUTY-STAN zostają do decyzji o Towarzyszach i obszarach (otwarte sprawy).
- Decyzje użytkownika o Towarzyszach/obszarach zapisane w ATUTY-PROJEKT-POZIOM-3, folder Zdolności ogólne, kolejka prac w PLAN etap 7.
