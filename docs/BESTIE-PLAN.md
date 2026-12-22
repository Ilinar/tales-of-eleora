# Plan: Bestiariusz i Zwierzęcy Towarzysze

## Po co

Wszystkie atuty są już w kompendium (etapy 1–5 w `docs/ATUTY-STAN.md` odhaczone). Magia jest wstrzymana, bo autor
ją przebudowuje. Następne w `docs/PLAN.md` (etap 7) są: Bestiariusz, Zwierzęcy Towarzysze, obszary na mapie
i „pusty” atut z wyborem wariantu.

Rozdział „V – Księga Bestii i Ziół” (https://talesofeleora.com/x-ksiega-bestii-i-ziol/)
ma ok. 50 bestii w 8 grupach (Gady, Psowate, Kotowate, Ptaki, Robactwo, Naznaczeni, Hybrydy, Odmieńce; Utopiec leży w Robactwie)
w równym układzie: Typ, Występowanie, atrybuty, Trudność, Atak, Obrażenia, Obrona, Pancerz, Ruch, Życie, Akcje,
Reakcje, Poziom Umiejętności, Cechy i Akcje Dodatkowe. Ziół na stronie nie ma. W systemie jest tylko Wilk
(`content/bestiariusz/wilk.md`), a cechy bestii są samym opisem: budowanie (`dokumentBestii` w `tools/pola.mjs`)
nie przyjmuje `efekty`, choć karta bestii liczy już premie z atutów (`policzPochodneBestii` w
`module/rules/pochodne.mjs`). Bestie nie mają też listy akcji (`docs/PLAN.md`, etap 3, punkt 2).

Bez Bestiariusza nie da się zrobić Zwierzęcych Towarzyszy, a decyzje do nich użytkownik już podjął
(`docs/ATUTY-PROJEKT-POZIOM-3.md`, wariant 2). Obszary na mapie czekają: trzeba je najpierw podejrzeć w WFRP4e na
drugim komputerze.

## Decyzje użytkownika

- Zakres: etap A (cały Bestiariusz z działającymi cechami) i etap B (Zwierzęcy Towarzysze), bez pytania po drodze.
- Push na `main` po każdej skończonej partii; bez tagu `v*` i bez podnoszenia wersji.
- Plan i lista kontrolna leżą w repozytorium, bo praca może skończyć się na drugim komputerze.

## Etap A: cały Bestiariusz

1. **Narzędzie `npm run bestie-ze-strony`** (`tools/bestie-ze-strony.mjs`, wzór: `tools/atuty-ze-strony.mjs`
   i `tools/html.mjs`): czyta rozdział Księgi Bestii i zapisuje `content/bestiariusz/<grupa>/<bestia>.md`
   (atrybuty, `sprawdz` z wartościami z bloku, cechy i Akcje Dodatkowe z opisem słowo w słowo). Opcje jak
   w narzędziu atutów: `--lista`, `--grupa`, `--nazwy`, `--plik`, `--cel`; istniejących plików nie nadpisuje.
   Test na zapisanej stronie w `test/`.
2. **Wilk zostaje pod obecną ścieżką** (`content/bestiariusz/wilk.md`), bo z niej powstaje identyfikator w świecie;
   narzędzie go pomija. Kompendium Bestiariusz dostaje foldery według grupy (tak jak atuty według rodzaju, przez
   `tools/build-packs.mjs`), pliki nowych bestii od razu w podkatalogach grup.
3. **Cechy bestii z działaniem:** `dokumentBestii` przyjmuje przy cesze `efekty`, `warunek`, `czasowy` i `skrypt`
   tak samo jak atut (te same sprawdzenia z `tools/pola.mjs`), a `import-tresci` je zapisuje i odczytuje (test
   w `test/import-tresci.test.mjs`). Sprawdzić w `module/documents/actor.mjs`, że efekty cech działają na karcie
   bestii i w oknie ataku i obrony bestii; brakujące miejsca dopiąć.
4. **Lista akcji na karcie bestii:** Akcje Dodatkowe z rodzajem akcji („akcja Ataku”, „reakcja”) jako przyciski
   jak na zakładce Bitwa postaci (`module/rules/lista.mjs`), z odejmowaniem Akcji i Reakcji bestii.
5. **Treść partiami po grupach** (9 partii, mogą iść równolegle po zrobieniu punktów 1–4): szkielet narzędziem,
   efekty istniejącymi rodzajami tam, gdzie się da (Twarde Łuski → Pancerz, jady → stan po trafieniu, Nocny Łowca,
   Tropienie → premia do zaznaczenia, Zamaszysty Atak → atak na kilka celów), reszta opisem z dopiskiem
   „W Foundry: …”. Każdy plik przechodzi kontrolę `sprawdz` przy budowaniu; niezgodność bloku z zasadami liczenia
   to pytanie do autora, nie poprawka liczby na oko.
6. **Typy Władcy Bestii:** w opisie każdego typu (Psubrat, Pan Kotów, Sokolnik, Żmijołap, Asan, Mistrz Stada,
   Treser) odnośnik do pasujących grup Bestiariusza. Asan potrzebuje Wierzchowca, a koni w Księdze Bestii nie ma:
   sprawdzić rozdział o ekwipunku na stronie, inaczej pytanie do autora.
7. Lista kontrolna `docs/BESTIE-STAN.md` (jak `docs/ATUTY-STAN.md`), pytania w `docs/PYTANIA-DO-AUTORA.md`, lista
   do sprawdzenia w Foundry w `docs/POSTEPY.md`, wiersz o cechach bestii w `CONTRIBUTING.md`.

## Etap B: Zwierzęcy Towarzysze (wariant 2 z decyzjami użytkownika)

Według `docs/ATUTY-PROJEKT-POZIOM-3.md`, sekcja A:
1. Miejsce „Towarzysze” na karcie postaci: przeciągnięcie bestii z Bestiariusza albo listy aktorów zapisuje
   powiązanie (pole w `module/data/actor.mjs`). Bestia bez własnego miejsca w inicjatywie; żetonem rusza właściciel.
2. Komendy (Atakuj, Ruszaj, Broń się i Komendy typów) jako przyciski na liście akcji właściciela: odejmują Akcję
   albo Reakcję właściciela i otwierają okno ataku bestii; przy kilku towarzyszach wybór bestii w oknie.
3. Obrażenie z więzi: po „Zadaj obrażenia” jednej stronie czat pokazuje przycisk „Zadaj” dla drugiej (system nie
   zadaje sam); przy śmierci jednej strony przycisk testu Woli.
4. Koszt więzi gracz wpisuje ręcznie w PD.
5. Zdolności typów Władcy Bestii (ok. 72) jako treść z efektami istniejących rodzajów; warunki z mapy (sąsiaduje,
   flanka) jako pozycje do zaznaczenia w oknie rzutu.

## Podział pracy

- Główna sesja zleca, sprawdza (`git diff --stat`, `npm test`, `npm run build-packs` uruchomione samodzielnie),
  odhacza, commituje i pushuje po każdej partii. Bez tagu `v*`, bez podnoszenia wersji, bez uruchamiania Foundry.
- Kod (etap A punkty 1–4, etap B) robi po kolei jeden agent `worker` (Opus, wysiłek medium), bo zmienia te same pliki.
- Treść bestii: równolegle agenci `worker` po 2–3 grupy, każdy w swoich plikach.
- Jeden przegląd na etap (`reviewer`, Opus, wysiłek high): pełne testy, porównanie co najmniej co piątej bestii ze
  stroną zasad, poprawki, commit.
- Plik postępu `.superpowers/sdd/bestiariusz/progress.md` poza gitem.

## Sprawdzanie

- Po każdej partii `npm test` i `npm run build-packs` bez błędów; każda bestia przechodzi kontrolę `sprawdz`.
- Nowe pola cech bestii: test budowania i test zapisu i odczytu przez `import-tresci`.
- Na koniec lista w `docs/POSTEPY.md` do sprawdzenia przez testerów w Foundry: import bestii z każdej grupy,
  przyciski Akcji Dodatkowych, efekty cech w oknie ataku, przypięcie towarzysza, Komendy i przycisk „Zadaj”.

## Jak wznowić na innym komputerze

1. `git pull`.
2. Przeczytaj ten plik i `docs/BESTIE-STAN.md` (gdy już jest).
3. Zacznij od pierwszej nieodhaczonej partii.
