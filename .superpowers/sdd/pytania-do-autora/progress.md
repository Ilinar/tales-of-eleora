# Postęp: odpowiedzi na pytania do autora z podręcznika

Plan: `.superpowers/sdd/pytania-do-autora/plan.md` (zatwierdzony 2026-12-22, przegląd jeszcze nieuruchomiony).

## Obowiązujące decyzje
1. Odpowiedź przez jednoznaczny podobny przypadek (np. inny atut opisuje ten sam ruch dokładniej) liczy się
   jako odpowiedź. W raporcie oznaczona osobno („z podobnego przypadku”).
2. Gdy podręcznik mówi co innego niż „Przyjęte”: najpierw raport, poprawki kodu i treści dopiero po przejrzeniu
   przez użytkownika, osobnym krokiem z testami.
3. Pytania bez odpowiedzi idą do autora jako osobna lista napisana dla niego (bez szczegółów Foundry, z cytatem
   ze strony i tym, jak gramy do czasu odpowiedzi). `docs/PYTANIA-DO-AUTORA.md` zostaje roboczą listą.
4. Przed commitem zmian w docs i przed pokazaniem wyniku: jeden niezależny przegląd całości (krok 5a planu).
5. Decyzje użytkownika o „Do poprawki w systemie”: poprawić Szpony (każdy atak bez broni: pięści,
   Kły, Szczypce, Łapa; nigdy bronią), Atak Okazyjny z atutu zużywa Reakcję, gdy opis nie mówi inaczej, Wyrwanie,
   Rozpoznanie Gruntu (bazowe obrażenia 0, Przebicia zadają), Lwia Brawura (darmowy Popis + od razu okno wyboru
   Popisu), tarcze (z tarczą premia tarczy zastępuje podstawowe 1 w Zasłonie i Parowaniu; Puklerz ma osobną premię
   do Parowania), Trening Magiczny (cały Trening Rycerski), Szkolenie Strażnika, Rozpraszający Krzyk, Zamaszysty
   Atak Lwa, Królowa Kikimor 2 tury, nogi 3–5, receptury. Pieśniarz czeka na magię.
   Do autora: Wydziedziczony (system bez zmian), Taniec Wiły (użytkownik: „to w sumie okrzyk”, a Zaskoczenie do
   autora), Hart (Splendor liczymy zawsze, system bez zmian; do autora tylko Przerażenie).
   Bez zmian i usunąć z listy: Zaskoczenie na początku walki (chodzi o brak reakcji, już poprawione, nie ruszać).
6. Lista dla autora jest zamknięta: nic do niej nie dopisywać, żeby nie pomieszały się numery odpowiedzi.
   Pytania dopisane później zostają w `docs/PYTANIA-DO-AUTORA.md` do następnej listy.
7. Lista dla autora, mapa i spis są w `docs/LISTA-DLA-AUTORA*.md` (w gicie), nie w `tmp/`. Starsze wpisy
   poniżej podają dawne ścieżki w `tmp/pytania-do-autora/`.

## Wpisy
- 2026-12-22: plan napisany. Strona zasad ogranicza zapytania (po kilku szybkich każe czekać 300 s),
  dlatego plan pobiera ją raz i szuka lokalnie.
- 2026-12-22: wykonanie rozpoczęte. Krok 0 zrobiony (`tmp/` w `.git/info/exclude`). Krok 1: 121 stron pobranych
  przez spis WordPressa (`tmp/pytania-do-autora/surowe/strony-1.json`, `strony-2.json`) i zamienionych na tekst
  w `tmp/pytania-do-autora/strona/` (skrypt w katalogu tymczasowym sesji). PDF-a podręcznika nie ma.
  Krok 2: `tmp/pytania-do-autora/spis-pytan.md`, 192 pytania (AT 117, ZO 12, AR 10, RE 6, KB 33, ZT 8, P3 6).
  Wspólne zlecenie agentów: `tmp/pytania-do-autora/ZLECENIE.md`.
- 2026-12-22: kompletność sprawdzona: każdy akapit z HTML stron „Postać” i „Księga Bestii” (pokazują treść wszystkich
  podstron) jest w pobranym tekście. Narzędzia `atuty-ze-strony` i `bestie-ze-strony` nadal działają (strony
  główne pokazują podstrony). Wpisów na stronie brak. Strona ogranicza zapytania mocno (kilka odmów po 5 min).
- 2026-12-22: krok 3: uruchomionych 6 agentów (1–5 general-purpose opus high, 6 sonnet medium), wyniki do
  `tmp/pytania-do-autora/wyniki/agent-<n>.md`. Skrypt sprawdzania cytatów: `cytaty.mjs` w katalogu tymczasowym sesji
  (jeśli zniknie, napisać od nowa: każde ID ze spisu ma wynik, każdy cytat „…” występuje na stronach).
- 2026-12-22: agent 6 skończył (`wyniki/agent-6.md`), sprawdzone przeze mnie: 100/108 receptur i 9/9 okrzyków
  zgodnych; różnice: Maść z Zakrzypu (strona: 3 PZ i „nie leczysz Zatruć”, u nas 2), Pył Śnieżny (tabela poz. 2,
  opis poz. 1, u nas 1), Napar z Morskiej Rosy bez opisu na stronie, 5 nazw z inną pisownią (Śluzu Damokosza,
  Wadeszu, Jaryły, Szrapnel, Szałwii Wieszczej). Brak w content/ trzech okrzyków Herolda (Do Sztandaru,
  Do Obrony, Do Ataku; są w opisie typu).
- 2026-12-22: agent 4 skończył (`wyniki/agent-4.md`), cytaty sprawdzone skryptem, odpowiedzi ZO-1, ZO-4, ZO-6.3, ZO-10
  przeczytane w kontekście: zgadzają się. Niezgodne z systemem: ZO-10 (Zaskoczenie do pierwszej tury w każdej walce).
  BRAK ze wskazówką przeciw „Przyjęte”: ZO-6.2, ZO-11, RE-4, RE-6. AR-10: limity zależą od Kontekstu (kontekst.md).
- 2026-12-22: agent 2 skończył (`wyniki/agent-2.md`), przeczytane i sprawdzone. Niezgodne z systemem: AT-52
  (Przytłaczająca Siła przy każdym ataku), AT-61 (pierwszy Brawurowy Popis 0 PD), AT-71 (Szpony: każdy Atak Wręcz,
  definicja walka.md:47), AT-77 (Trening Magiczny zabiera cały Trening Rycerski). Pilnować spójności AT-71 z AT-1
  (Pięściarz, to samo „Ataki Wręcz”). BRAK ze wskazówką przeciw „Przyjęte”: AT-51, AT-70.
- 2026-12-22: agenci 1, 3, 5 przeczytani i sprawdzeni (cytaty skryptem, odpowiedzi w kontekście strony). Grupa (b),
  czyli podręcznik inaczej niż system: AT-1, AT-8, AT-9 (+AT-70 ujednolicone: Atak Okazyjny z atutu zużywa Reakcję),
  AT-11, AT-17.2, AT-22 (Szkoła Dębu), AT-26, AT-52, AT-54.1, AT-61, AT-71, AT-77, AT-97, AT-106 (tylko opis),
  AT-111, KB-17, KB-20.1, KB-27.2, ZO-10. ZT-4 i AT-14: Ogłuszenie = Oszołomienie z podobnego przypadku
  (Specjalizacja obniża próg tej samej broni), słowo bez definicji idzie do autora jako sprzeczność.
  KB-26 zgodne z treścią (pole „w turze Zaskoczenia”). Własne szukanie przy BRAK: AT-12, AT-33, AT-83 potwierdzone.
- 2026-12-22: krok 5 w toku. Dodatkowo do (b): KB-3 część 2 (Królowa: 2 tury w rundzie z tabeli Intuicji), ZO-6.3
  (nogi 3–5 = Kalectwa), Pieśniarz (Bard bez premii do Koncentracji, magia wstrzymana), receptury (Zakrzyp, pisownia).
  KB-1..3 część 1: wzór wprost na stronie, liczby w blokach to błędy strony. `tmp/pytania-do-autora/WYNIK.md`
  zbudowany skryptem `wynik.mjs` (scratchpad; klasyfikacja w nim). `docs/PYTANIA-DO-AUTORA.md` przepisany skryptem
  `docnew.mjs` + ręcznie: nowe części „Do poprawki w systemie” i „Błędy i sprzeczności na stronie”; 95 pozycji
  usuniętych, 91 zostało. `docs/ATUTY-PROJEKT-POZIOM-3.md`: P3-5, P3-6 przeniesione do „Co mówią zasady”.
  Bez commita do przeglądu. Listę dla autora pisze agent (general-purpose opus high) do
  `tmp/pytania-do-autora/dla-autora.md` + `dla-autora-mapa.md`.
- 2026-12-22: lista dla autora gotowa: 97 pytań + 54 błędy (151 pozycji), cytaty sprawdzone skryptem
  `cytaty-tekst.mjs` (0 braków), kotwice sprawdzone `kotwice.mjs` (mylące usunięte), poprawione zdanie o Wyostrzonym
  Czeku. Pominięte celowo: AR-5 (wygląd nagłówków), AT-75 (sam odsyłacz). `npm test` 272/272. Krok 5a: przegląd
  `reviewer` (opus high) uruchomiony.
- 2026-12-22: przegląd `reviewer` zrobiony. Przyjęte: Pięściarz+Szpony (AT-1, AT-71 broń biała) i Łabędzi
  Taniec+Zastawa (AT-11, AT-26) do autora, bo strona nie jest jednoznaczna; Pętla (AT-111) do autora jako ogólne
  pytanie o czas Przypadłości przy stanach z własnym końcem; Paraliż Bojowy (AT-86) wraca do pytania o Siłę
  i poziom Unieruchomienia; Inicjatywa połączona z dawnym błędem; nowe pytanie o Puklerz; poprawki brzmień
  (Ropucha, Ucieczka, Zwinność, Celowanie, Nadpobudliwość, Kości Brawury, Szkoła Dębu). Nieprzyjęte: Przesłuchania.
  Pozycja 87 (Redukcja Obrażeń, KB-5) zostaje pytaniem mimo sugestii recenzenta. Lista dla autora: 154 pozycje,
  244 cytaty bez braków. WYNIK.md przebudowany: a 88, b 19, c 1, d 103, f 9. Commit 5112723 (docs).
  Drugi przegląd `reviewer` (opus high) poprawionej listy dla autora uruchomiony (wymóg skilla teksty-dla-klientow).
- 2026-12-22: drugi przegląd `reviewer` listy dla autora: 10 znalezisk, wszystkie sprawdzone u źródła i wprowadzone
  (skrypt scratchpad/popr2.mjs): 2 Inicjatywa, 3 Celowanie (Zamach vs Nacięcie), 4 i 9 rozdzielone (okrzyki vs stany
  z własnym końcem, Skowyt Czarta), 11 adres + brzmienie, 60 opcja Walka Wręcz/Broń Krótka, 70 „Tekst raczej
  wskazuje, że dochodzą”, 104 pytanie o Odskok, 105 odpowiedź tymczasowa Siła+Zręczność, wstęp 84, tytuły w mapie.
  Cytaty 249, 0 braków. Nowe znalezisko: Hart (system dolicza Splendor zawsze, strona tylko przeciw Wpływowi)
  dopisane do „Do poprawki w systemie”. Commit docs po drugim przeglądzie. Uwaga: pozycja 60 „Do czasu odpowiedzi”
  zakłada poprawkę Szponów (Kły, Szczypce) z „Do poprawki”; jeśli użytkownik jej nie przyjmie, zmienić na „tylko pięści”.
  Poprawek po drugim przeglądzie nie oglądał już recenzent.
- 2026-12-22: odpowiedzi użytkownika na „Do poprawki” (decyzja 5). Dwóch `worker` (opus medium) równolegle:
  A atuty i walka (Szpony, Atak Okazyjny, Wyrwanie, Rozpoznanie Gruntu, tarcze, Trening Magiczny, Lwia Brawura),
  B bestie, rany, receptury, Szkolenie Strażnika. Do dopytania: umiejętność bojowa zamiast innej (Szkoła Dębu),
  Puklerz przy Parowaniu (A przyjął na razie 4), Przytłaczająca Siła, Taniec Wiły, Pięściarz.
- 2026-12-22: odpowiedzi użytkownika na pytania: Szkoła Dębu i podobne → Siła + Broń Ciężka (atrybut za umiejętnością),
  Puklerz Parowanie 3 / Zasłona 1, Przytłaczająca Siła bez zmian (tylko przy chybieniu), Taniec Wiły jak okrzyk.
  Użytkownik pytał, czy Zaskoczenie działa na jeden atak: sprawdzone, nie (na jeden atak tylko Rozproszenie;
  Zaskoczenie to Przypadłość bez własnego czasu). Worker B: Rozproszenie, Lew, dwie tury bestii (Intuicja 6+,
  2 reakcje w każdej turze → pytanie do autora), nogi, receptury, Szkolenie Strażnika, Taniec Wiły. Gryf: dopisałem
  sam koniec Rozproszenia jak okrzyk (tury 1, nastepnaTuraUzywajacego). Worker A: Szpony (pole `naturalna`),
  Atak Okazyjny, Wyrwanie, Rozpoznanie Gruntu, tarcze (+ migracja `migrujTarcze`), Trening Magiczny, Lwia Brawura,
  AT-22. npm test 286/286. docs/PYTANIA-DO-AUTORA.md i tmp/.../dla-autora.md (157 pozycji, przenumerowane, mapa
  poprawiona, nowe cytaty 13/13) zaktualizowane. Przegląd `reviewer` (opus high) całej zmiany uruchomiony.
  Otwarte pytanie do użytkownika: Pięściarz tak jak Szpony (każdy atak bez broni) i skreślić pytanie 62?
- 2026-12-22: przegląd `reviewer`: 286/286, identyfikatory bez zmian. Znaleziska: 1 Charyzmatyczna Obrona (bez tarczy
  1+Charyzma > z tarczą) → Charyzma zastępuje „1 albo premię tarczy” (q47 Przyjęte zmienione, lista dla autora 69),
  2 druga tura a „nieprzygotowany”, 3 druga tura hidden/defeated, 4 stary Leorianin z Popisem dostaje drugi darmowy,
  5 napisy lang (zrobione przeze mnie), 6 migracja tarcz kosmetyka (pominięte), 7 przeciąganie atutu do wyboru plemienia,
  8 dwie tury: przypadłości 2× (dopisane do pytania), 9 Rak bez zmian, 10 stare dane w światach (dopisane do POSTEPY).
  1, 4, 7 → worker A; 2, 3 → worker B (wznowieni). Docs: POSTEPY (nowa część „Poprawki zasad według podręcznika”),
  ZASADY-NOTATKI, ATUTY-STAN poprawione.
- 2026-12-22: poprawki po przeglądzie zrobione (Charyzmatyczna Obrona `zaslona.zastepowana`, Popis nie czeka, gdy
  postać ma jakikolwiek Popis, druga tura: znacznik nieprzygotowany z pierwszej, hidden/defeated). Znalezisko 7
  (przeciąganie atutu) nietrafne: okno plemienia nie ma takiej listy. npm test 287/287, build-packs OK.
  Commit 1107c11. Czeka na użytkownika: Pięściarz jak Szpony? (wtedy `atak: bezBroniBialej` w piesciarz.md
  i skreślić pytanie 62 z listy dla autora i 49 z docs). Push/tag tylko na prośbę.
