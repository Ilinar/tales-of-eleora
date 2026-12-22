# Bestiariusz: lista kontrolna

Plan i zasady pracy: `docs/BESTIE-PLAN.md`. Pracę zaczyna się od pierwszej nieodhaczonej partii. Po partii
odhacz ją i jej bestie. Bestia odhaczona jest w `content/bestiariusz/` z cechami, które system liczy, a resztę opisuje
dopisek „W Foundry: …” w opisie cechy. Ścieżki plików są względem `content/bestiariusz/`.

Pełną listę bestii ze strony z grupą, plikiem i wynikiem kontroli bloku pokazuje
`npm run bestie-ze-strony -- --lista`. Szkielety jednej grupy zapisuje `npm run bestie-ze-strony -- --grupa <grupa>`.
Gdy blok z podręcznika nie zgadza się z zasadami liczenia, bestia czeka na odpowiedź autora
(`docs/PYTANIA-DO-AUTORA.md`), a liczby się nie poprawia.

## Etap A: cały Bestiariusz

- [x] A1–A4 kod: narzędzie `bestie-ze-strony`, foldery grup w kompendium, efekty cech bestii, przyciski Akcji
  Dodatkowych na karcie bestii
- [x] A5.1: Gady (11)
  - [x] Błocień: `gady/blocien.md`
  - [x] Stalownik: `gady/stalownik.md`
  - [x] Żmija Mleczna: `gady/zmija-mleczna.md`
  - [x] Żytnik: `gady/zytnik.md`
  - [x] Salamandrzyn: `gady/salamandrzyn.md`
  - [x] Czerenica: `gady/czerenica.md`
  - [x] Turiańska Śmieszka: `gady/turianska-smieszka.md`
  - [x] Kolczeń Leśny: `gady/kolczen-lesny.md`
  - [x] Złocień Królewski: `gady/zlocien-krolewski.md`
  - [x] Damokosz: `gady/damokosz.md`
  - [x] Wiła: `gady/wila.md`
- [x] A5.2: Psowate (8)
  - [x] Pies: `psowate/pies.md`
  - [x] Chart Luborski: `psowate/chart-luborski.md`
  - [x] Brzeżyk Stróżujący: `psowate/brzezyk-strozujacy.md`
  - [x] Dusiwołk: `psowate/dusiwolk.md`
  - [x] Wilk: `wilk.md`
  - [x] Hiena: `psowate/hiena.md`
  - [x] Wilk Alfa: `psowate/wilk-alfa.md`
  - [x] Warg: `psowate/warg.md`
- [x] A5.3: Kotowate (4)
  - [x] Ryś: `kotowate/rys.md`
  - [x] Pantera: `kotowate/pantera.md`
  - [x] Lew: `kotowate/lew.md`
  - [x] Wargin: `kotowate/wargin.md`
- [x] A5.4: Ptaki (9)
  - [x] Kruk: `ptaki/kruk.md`
  - [x] Puszczyk: `ptaki/puszczyk.md`
  - [x] Orzeł: `ptaki/orzel.md`
  - [x] Sokół Turiański: `ptaki/sokol-turianski.md`
  - [x] Puchacz: `ptaki/puchacz.md`
  - [x] Krugar: `ptaki/krugar.md`
  - [x] Orzeł Biały – Srebrzyc: `ptaki/orzel-bialy-srebrzyc.md`
  - [x] Strzyga: `ptaki/strzyga.md`
  - [x] Płanetnik: `ptaki/planetnik.md` (strona zasad ma pusty blok, bestia bez liczb i cech)
- [x] A5.5: Robactwo (4)
  - [x] Utopiec: `robactwo/utopiec.md` (blok niezgodny z zasadami liczenia, pytanie do autora)
  - [x] Kikimora: `robactwo/kikimora.md`
  - [x] Dorosła Kikimora: `robactwo/dorosla-kikimora.md` (blok niezgodny z zasadami liczenia, pytanie do autora)
  - [x] Królowa Kikimor: `robactwo/krolowa-kikimor.md` (blok niezgodny z zasadami liczenia, pytanie do autora)
- [x] A5.6: Naznaczeni (3)
  - [x] Wąpierz: `naznaczeni/wapierz.md`
  - [x] Upiór: `naznaczeni/upior.md`
  - [x] Ognista Salamandra: `naznaczeni/ognista-salamandra.md`
- [x] A5.7: Hybrydy (3)
  - [x] Czad: `hybrydy/czad.md`
  - [x] Czart: `hybrydy/czart.md`
  - [x] Gryf: `hybrydy/gryf.md`
- [x] A5.8: Odmieńce (1)
  - [x] Bazyliszek: `odmience/bazyliszek.md`
- [x] Przegląd etapu A
- [ ] Ikony bestii: ścieżki `icons/creatures/…` i `icons/magic/…` w plikach bestii wpisano bez Foundry, więc mogą nie
  istnieć. Na komputerze z Foundry sprawdź każdą ikonę i podmień brakujące (bez ikony Foundry pokazuje pusty obrazek).
- [x] A6 typy Władcy Bestii: odnośniki do grup Bestiariusza w opisach typów (Psubrat, Pan Kotów, Sokolnik,
  Żmijołap, Asan, Mistrz Stada, Treser); Wierzchowiec dla Asana

## Etap B: Zwierzęcy Towarzysze

- [x] B1: miejsce „Towarzysze” na karcie postaci (przeciągnięcie bestii zapisuje powiązanie)
- [x] B2: Komendy jako przyciski na liście akcji właściciela, z oknem ataku bestii
- [x] B3: obrażenie z więzi (przycisk „Zadaj” dla drugiej strony) i test Woli przy śmierci jednej strony
- [x] B4: koszt więzi wpisywany ręcznie w PD
- [x] B5: zdolności Władcy Bestii, jego typów i atutów towarzyszy z efektami (Komendy z ramek, premie w oknach
  rzutu towarzysza, premia do Komendy Broń się)
- [ ] Zdolności tylko z opisem i dopiskiem „W Foundry” (ruch żetonów, warunki z kolejności zdarzeń w turze, darmowe
  Komendy i Reakcje, Ataki Okazyjne innych postaci, zmiany u przeciwnika): Trening Towarzysza, Trening Obronny,
  Wyostrzone Zmysły, Bez Słów; Asan: Na grzbiet, Z dwóch nóg, Przygotowany Bieg, Rozgniatanie; Mistrz Stada: Więź
  Stada (limit), Taktyka Obronna, Wspólny Trening, Kontratak, Trening Stada; Pan Kotów: Odskok, Zespół, Znikające,
  Przygotowane Natarcie, Kleszcze; Psubrat: Podmiana, Goń!, Karcenie, Osaczenie, Przygotowany Atak, Krwawa Pogoń,
  Gotowość!; Sokolnik: Wspólny Cel, Wyrok, Lot śmierci, Do nieba, Kleszcze z nieba; Treser: Odsłonienie, Kontrola,
  Trening Towarzysza (poziom 9), Rozproszenie; Żmijołap: Skrycie, Powrót, Uścisk, Pożarcie; atuty: Sfora (limit),
  Komendy Bojowe, Bezpieczny Splot, Pomocne Przeczucie. Flanki (Zwierzęca, Kocia, Wężowa, Przynęta) gracz zaznacza
  w oknie ataku.
- [x] Przegląd etapu B
