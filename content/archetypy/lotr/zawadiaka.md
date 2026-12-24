---
typ: typ
nazwa: Zawadiaka
archetyp: Łotr
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 6 – Mignięcie: przycisk wśród darmowych działań: jakby Unik (zdarzenie Uniku dla Gibkości i Rytmu).
  - darmowe: jakUnik
    nazwa: Mignięcie
    opis: Podczas Wymuszenia jesteś traktowany tak, jakbyś wykonał Unik.
    odPoziomu: 6
  # Poziom 10 – Odruch: jeden darmowy Unik w rundzie (pozycja kosztu w oknie Uniku).
  - ulga: unik
    koszt: darmowa
    okres: runda
    odPoziomu: 10
  # Poziom 4 – Gibkość: 1 kość do Obrony za każdy Unik w tej rundzie.
  - pula: obrona
    wartosc: 1
    zaKazde: unikRunda
    odPoziomu: 4
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 7 – Rozproszenie: przeciwnik, który cię nie trafił, jest Rozproszony (do początku twojej następnej tury,
  # jak okrzyk Rozproszenie; znacznik znika też, gdy przeciwnik odpowie na następny atak).
  - odPoziomu: 7
    nazwa: Rozproszenie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    stany:
      - stan: rozproszenie
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Riposta: po udanym Uniku karta ataku ma przycisk Ataku Okazyjnego na atakującego.
  - skrypt: riposta
    odPoziomu: 3
  # Poziom 5 – Rytm: Atak Okazyjny po Uniku w tej samej turze liczy się jak Przygotowanie.
  - skrypt: rytm
    odPoziomu: 5
---
## Poziom 1 – Zamiana

**Zamiana **(reakcja Uniku)
Tej reakcji możesz użyć, gdy przeciwnik atakuje sąsiadującego z tobą sojusznika. Zamieniasz się miejscami z tym sojusznikiem i stajesz się celem tego Ataku.

*W Foundry: przycisk „Zamiana” na liście reakcji zużywa Reakcję i ogłasza zamianę w czacie. Zamień żetony miejscami sam. Ogłoś Zamianę, zanim przeciwnik rzuci, żeby jako cel ataku wskazał ciebie.*

## Poziom 2 – Wymuszenie

Możesz Przemykać przez pola, na których stoją wrogowie. Jeśli pierwszy przeciwnik, przez którego pole przeszedłeś, ma wolną reakcję, musi wykonać na ciebie Atak Okazyjny.

*W Foundry: system tego nie sprawdza. Przesuń żeton sam, a przeciwnik wykonuje Atak Okazyjny ze swojej karty.*

## Poziom 3 – Riposta

Zawsze gdy twój Unik się powiedzie, możesz wykonać Atak Okazyjny na atakującego cię przeciwnika.

*W Foundry: gdy twój Unik się powiedzie, karta ataku przeciwnika ma przycisk „Atak Okazyjny” z nazwą tej zdolności. Zużywa to Reakcję.*

## Poziom 4 – Gibkość

Po każdym Uniku otrzymujesz premię 1 kostki do Obrony do końca rundy.

*W Foundry: okno obrony ma pozycję „Gibkość” z liczbą twoich Uników w tej rundzie i dodaje 1 kość za każdy. Liczbę możesz poprawić w oknie.*

## Poziom 5 – Rytm

Zawsze gdy wykonasz Atak Okazyjny po Uniku, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: gdy w tej samej turze wykonasz Atak Okazyjny po Uniku, czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 6 – Mignięcie

Podczas Wymuszenia jesteś traktowany tak, jakbyś wykonał Unik.

*W Foundry: podczas Wymuszenia kliknij przycisk „Mignięcie” wśród darmowych działań. System zapisze go jak Unik, bez rzutu i bez Reakcji: Gibkość doliczy go w oknie obrony, a Atak Okazyjny po nim w tej turze wywoła Rytm.*

## Poziom 7 – Rozproszenie

Przeciwnik, który nie trafi cię swoim Atakiem, zostaje Rozproszony.

*W Foundry: gdy atak na ciebie chybi, zaznacz atakującego i kliknij przy Rozproszeniu w zakładce Archetyp ikonę „Pokaż na czacie”, a potem „Nałóż”. Rozproszony przy następnym ataku na niego broni się jak Zaskoczony, a znacznik znika, gdy odpowie na ten atak, albo najpóźniej na początku twojej następnej tury.*

## Poziom 8 – Zawadiacki Przygotowanie

Zawsze gdy aktywujesz Rytm, możesz wykonać Podstawowy Ruch.

*W Foundry: gdy czat napisze o Rytmie, przesuń żeton sam.*

## Poziom 9 – Moja Kolej

Zawsze gdy prowokujesz Atak Okazyjny, a przeciwnik z jakiegoś powodu go nie wykonuje, możesz wykonać przeciw niemu Atak Okazyjny.

*W Foundry: system tego nie sprawdza. Atak Okazyjny wykonaj przyciskiem „Atak Okazyjny” na liście reakcji.*

## Poziom 10 – Odruch

W każdej rundzie możesz wykonać jeden darmowy Unik.

*W Foundry: w oknie Uniku jest pozycja „Odruch: Darmowa”. Przy pierwszym Uniku w rundzie jest zaznaczona sama i Unik nie zużywa Reakcji. Jeśli wolisz zostawić darmowy Unik na później, odznacz ją i zaznacz przy następnym Uniku.*
