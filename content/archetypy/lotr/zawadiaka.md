---
typ: typ
nazwa: Zawadiaka
archetyp: Łotr
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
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
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 5 – Rytm: Atak Okazyjny po Uniku w tej samej turze liczy się jak Przygotowanie.
  - skrypt: rytm
    odPoziomu: 5
---
## Poziom 1 – Zamiana

**Zamiana **(reakcja Uniku)
Tej reakcji możesz użyć, gdy przeciwnik atakuje sąsiadującego z tobą sojusznika. Zamieniasz się miejscami z tym sojusznikiem i stajesz się celem tego Ataku.

## Poziom 2 – Wymuszenie

Możesz Przemykać przez pola, na których stoją wrogowie. Jeśli pierwszy przeciwnik, przez którego pole przeszedłeś, ma wolną reakcję, musi wykonać na ciebie Atak Okazyjny.

## Poziom 3 – Riposta

Zawsze gdy twój Unik się powiedzie, możesz wykonać Atak Okazyjny na atakującego cię przeciwnika.

## Poziom 4 – Gibkość

Po każdym Uniku otrzymujesz premię 1 kostki do Obrony do końca rundy.

*W Foundry: okno obrony ma pozycję „Gibkość” z liczbą twoich Uników w tej rundzie i dodaje 1 kość za każdy. Liczbę możesz poprawić w oknie.*

## Poziom 5 – Rytm

Zawsze gdy wykonasz Atak Okazyjny po Uniku, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: gdy w tej samej turze wykonasz Atak Okazyjny po Uniku, czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 6 – Mignięcie

Podczas Wymuszenia jesteś traktowany tak, jakbyś wykonał Unik.

## Poziom 7 – Rozproszenie

Przeciwnik, który nie trafi cię swoim Atakiem, zostaje Rozproszony.

## Poziom 8 – Zawadiacki Przygotowanie

Zawsze gdy aktywujesz Rytm, możesz wykonać Podstawowy Ruch.

## Poziom 9 – Moja Kolej

Zawsze gdy prowokujesz Atak Okazyjny, a przeciwnik z jakiegoś powodu go nie wykonuje, możesz wykonać przeciw niemu Atak Okazyjny.

## Poziom 10 – Odruch

W każdej rundzie możesz wykonać jeden darmowy Unik.

*W Foundry: w oknie Uniku jest pozycja „Odruch: Darmowa”. Przy pierwszym Uniku w rundzie jest zaznaczona sama i Unik nie zużywa Reakcji. Jeśli wolisz zostawić darmowy Unik na później, odznacz ją i zaznacz przy następnym Uniku.*
