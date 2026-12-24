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
---
## Poziom 1 – Rozdwojony Język

Możesz używać Okrzyków wymagających Blefu za pomocą Zastraszania i na odwrót.

*W Foundry: okno Okrzyku opartego na Blefie ma pozycję „Rozdwojony Język” z różnicą kości między Zastraszaniem a Blefem, a okno Okrzyku opartego na Zastraszaniu odwrotnie. Zaznacz ją, gdy druga umiejętność daje więcej kości. W zwykłych testach Blefu i Zastraszania tej pozycji nie ma.*

## Poziom 2 – Zamęt

**Zamęt** (reakcja)
W ramach reakcji możesz wykonać Okrzyk – dotknie on każdej postaci (wskazanej w opisie Okrzyku), którą miniesz (przejdziesz po polach sąsiadujących lub zajmowanych przez nią) podczas następnego Ruchu.

*W Foundry: przycisk „Zamęt” na liście reakcji otwiera wybór Okrzyku, a rzut zużywa Reakcję. Postacie, które miniesz podczas Ruchu, wskazujesz sam: zaznacz je jako cele albo nałóż na nie efekt z czatu.*

## Poziom 3 – Szansa

Gdy przeciwnik zostaje trafiony przez twojego sojusznika, prowokuje twój Atak Okazyjny.

*W Foundry: gdy sojusznik trafi przeciwnika, kliknij „Atak Okazyjny” na liście reakcji. System nie sprawdza, czy sojusznik trafił.*

## Poziom 4 – Zagubienie

Zawsze gdy twój Okrzyk dotyka jakiejś postaci, połóż na niej znacznik Osłabienia za każdy twój Okrzyk, który na nią wpływa.

*W Foundry: gdy twój Okrzyk dotknie postaci, dodaj jej z HUD-u żetonu Osłabienie, po jednym poziomie za każdy twój Okrzyk, który na nią działa.*

## Poziom 5 – Podtrzymanie

Gdy trafiasz przeciwnika Atakiem, efekt twoich Okrzyków zostaje przedłużony do następnej tury.

*W Foundry: gdy trafisz przeciwnika, na karcie każdej postaci z twoim Okrzykiem kliknij plus przy efekcie tego Okrzyku: efekt potrwa o turę dłużej. Na kartach postaci, których nie masz, zrobi to MG.*

## Poziom 6 – Wieczny Zamęt

Pierwsza reakcja Zamętu w turze jest darmowa.

*W Foundry: okno Okrzyku z przycisku „Zamęt” ma pozycję „Wieczny Zamęt: Darmowa”. Przy pierwszym Zamęcie w turze jest zaznaczona sama i Okrzyk nie zużywa Reakcji.*

## Poziom 7 – Przygotowanie do Ruchu

Po użyciu Przygotowania twój Ruch nie prowokuje Ataków Okazyjnych i jest o 2 metry dłuższy.

*W Foundry: po Przygotowaniu w tej turze karta sama doda 2 metry do Ruchu, ale tylko w trakcie walki. Że ten Ruch nie prowokuje Ataków Okazyjnych, pilnujesz sam z MG.*

## Poziom 8 – Połączenie

Jeśli twój Okrzyk dotyka co najmniej dwóch celów, możesz skopiować efekt jednego z twoich Okrzyków z jednego celu na pozostałe.

*W Foundry: MG przeciąga efekt Okrzyku z karty jednego celu na karty pozostałych celów. System nie sprawdza, czy Okrzyk dotknął co najmniej dwóch celów.*

## Poziom 9 – Zawsze w Ruchu

Pierwszy ruch w każdej turze jest darmowy.

*W Foundry: pierwszy Ruch w turze wykonaj przyciskiem „Ruch” na liście akcji. W trakcie walki nie zużyje on Akcji, a żeton przesuń sam.*

## Poziom 10 – Rozbrojenie

Przeciwnik pod wpływem 4 różnych Okrzyków jest Ogłuszony.

*W Foundry: gdy przeciwnik ma na sobie 4 różne Okrzyki, dodaj mu z HUD-u żetonu Oszołomienie. Strona pisze „Ogłuszony”, a takiego stanu nie ma: pytanie do autora.*
