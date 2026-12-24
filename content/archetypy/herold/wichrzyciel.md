---
typ: typ
nazwa: Wichrzyciel
archetyp: Herold
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 9 – Zawsze w Ruchu: pierwszy Ruch w turze bez Akcji (sam, przy przycisku „Ruch” na liście akcji).
  - ulga: akcja
    nazwa: Ruch
    koszt: bezAkcji
    okres: tura
    odPoziomu: 9
  # Poziom 6 – Wieczny Zamęt: pierwszy Zamęt w turze darmowy (pozycja kosztu w oknie Okrzyku z Zamętu).
  - ulga: zdolnosc
    nazwa: Zamęt
    koszt: darmowa
    okres: tura
    odPoziomu: 6
  # Poziom 1 – Rozdwojony Język: Okrzyki na Blef testowane Zastraszaniem i na odwrót, tylko w oknie Okrzyku (pozycja do zaznaczenia).
  - zamianaUmiejetnosci: blef
    umiejetnosc: zastraszanie
    wOkrzyku: true
    zawsze: false
    odPoziomu: 1
  - zamianaUmiejetnosci: zastraszanie
    umiejetnosc: blef
    wOkrzyku: true
    zawsze: false
    odPoziomu: 1
  # Poziom 7 – Przygotowanie do Ruchu: po Przygotowaniu w tej turze Ruch o 2 metry dłuższy (włącza się sam w walce).
  - statystyka: ruch
    wartosc: 2
    zawsze: false
    gdy: poPrzygotowaniu
    odPoziomu: 7
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Szansa: trafienie przeciwnika przez sojusznika daje na karcie ataku przycisk twojego Ataku Okazyjnego.
  - skrypt: szansa
    odPoziomu: 3
  # Poziom 2 – Zamęt: pierwszy ruch żetonu po Zamęcie wypisuje w czacie mijane postacie.
  - skrypt: zamet
    odPoziomu: 2
  # Poziom 4 – Zagubienie: po „Nałóż” twojego Okrzyku postać ma Osłabienie równe liczbie twoich Okrzyków na niej (najwyżej 3).
  - skrypt: zagubienie
    odPoziomu: 4
  # Poziom 5 – Podtrzymanie: po trafieniu z karty ataku efekty twoich Okrzyków trwają o turę dłużej (raz na turę).
  - skrypt: podtrzymanie
    odPoziomu: 5
  # Poziom 10 – Rozbrojenie: po „Nałóż” twojego Okrzyku postać z 4 różnymi Okrzykami dostaje Oszołomienie.
  # Poziom 8 – Połączenie: karta Okrzyku z co najmniej dwoma celami ma przycisk „Połączenie: skopiuj Okrzyk”.
  - skrypt: polaczenie
    odPoziomu: 8
  - skrypt: rozbrojenie
    odPoziomu: 10
---
## Poziom 1 – Rozdwojony Język

Możesz używać Okrzyków wymagających Blefu za pomocą Zastraszania i na odwrót.

*W Foundry: okno Okrzyku opartego na Blefie ma pozycję „Rozdwojony Język” z różnicą kości między Zastraszaniem a Blefem, a okno Okrzyku opartego na Zastraszaniu odwrotnie. Zaznacz ją, gdy druga umiejętność daje więcej kości. W zwykłych testach Blefu i Zastraszania tej pozycji nie ma.*

## Poziom 2 – Zamęt

**Zamęt** (reakcja)
W ramach reakcji możesz wykonać Okrzyk – dotknie on każdej postaci (wskazanej w opisie Okrzyku), którą miniesz (przejdziesz po polach sąsiadujących lub zajmowanych przez nią) podczas następnego Ruchu.

*W Foundry: przycisk „Zamęt” na liście reakcji otwiera wybór Okrzyku, a rzut zużywa Reakcję. Gdy potem przesuniesz żeton, czat wypisze postacie, które minąłeś (pola obok nich albo ich pole). Zaznacz te, których dotyczy Okrzyk, jako cele albo nałóż na nie efekt z czatu. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie).*

## Poziom 3 – Szansa

Gdy przeciwnik zostaje trafiony przez twojego sojusznika, prowokuje twój Atak Okazyjny.

*W Foundry: gdy sojusznik (żeton o tym samym nastawieniu na mapie) trafi przeciwnika atakiem z karty, karta ataku ma po obronie przy trafionym przycisk „Atak Okazyjny” z nazwą tej zdolności. Zużywa to twoją Reakcję. Czy przeciwnik stoi w twoim zasięgu, system nie sprawdza. Bez żetonów na mapie kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Zagubienie

Zawsze gdy twój Okrzyk dotyka jakiejś postaci, połóż na niej znacznik Osłabienia za każdy twój Okrzyk, który na nią wpływa.

*W Foundry: gdy nałożysz efekt swojego Okrzyku przyciskiem „Nałóż” na postać, która nie jest twoim sojusznikiem, dostaje ona tyle poziomów Osłabienia, ile twoich Okrzyków na nią działa (najwyżej 3). Osłabienia, które już ma, system nie zmniejsza. Sojusznik to postać, której żeton ma to samo nastawienie co twój. Okrzyk bez efektu do nałożenia tego nie robi: wtedy dodaj Osłabienie z HUD-u żetonu.*

## Poziom 5 – Podtrzymanie

Gdy trafiasz przeciwnika Atakiem, efekt twoich Okrzyków zostaje przedłużony do następnej tury.

*W Foundry: gdy w walce zadasz obrażenia przyciskiem z karty ataku, efekty twoich Okrzyków na wszystkich postaciach potrwają o turę dłużej. System robi to raz na turę i pisze o tym w czacie. Efektów bez liczby tur nie zmienia.*

## Poziom 6 – Wieczny Zamęt

Pierwsza reakcja Zamętu w turze jest darmowa.

*W Foundry: okno Okrzyku z przycisku „Zamęt” ma pozycję „Wieczny Zamęt: Darmowa”. Przy pierwszym Zamęcie w turze jest zaznaczona sama i Okrzyk nie zużywa Reakcji.*

## Poziom 7 – Przygotowanie do Ruchu

Po użyciu Przygotowania twój Ruch nie prowokuje Ataków Okazyjnych i jest o 2 metry dłuższy.

*W Foundry: po Przygotowaniu w tej turze karta sama doda 2 metry do Ruchu, ale tylko w trakcie walki. Że ten Ruch nie prowokuje Ataków Okazyjnych, pilnujesz sam z MG.*

## Poziom 8 – Połączenie

Jeśli twój Okrzyk dotyka co najmniej dwóch celów, możesz skopiować efekt jednego z twoich Okrzyków z jednego celu na pozostałe.

*W Foundry: gdy karta twojego Okrzyku w czacie ma co najmniej dwa cele, pod przyciskami „Nałóż” jest przycisk „Połączenie: skopiuj Okrzyk”. Wybierz w oknie efekt jednego z twoich Okrzyków na jednym z tych celów: system skopiuje go na pozostałe cele z karty, z tym samym czasem trwania, a ten sam Okrzyk na celu zastąpi. Najpierw nałóż efekt choć na jeden cel.*

## Poziom 9 – Zawsze w Ruchu

Pierwszy ruch w każdej turze jest darmowy.

*W Foundry: pierwszy Ruch w turze wykonaj przyciskiem „Ruch” na liście akcji. W trakcie walki nie zużyje on Akcji, a żeton przesuń sam.*

## Poziom 10 – Rozbrojenie

Przeciwnik pod wpływem 4 różnych Okrzyków jest Ogłuszony.

*W Foundry: gdy nałożysz efekt swojego Okrzyku przyciskiem „Nałóż” na przeciwnika, a działają na niego już 4 Okrzyki o różnych nazwach, dostaje on Oszołomienie. Liczą się też Okrzyki innych Heroldów. Strona pisze „Ogłuszony”, a takiego stanu nie ma: pytanie do autora.*
