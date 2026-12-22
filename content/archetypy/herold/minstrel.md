---
typ: typ
nazwa: Minstrel
archetyp: Herold
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Czwarta Nuta: czwarty okrzyk w turze wymaga 1 sukcesu na wzmocnienie (zaznaczany w oknie okrzyku).
  - trudnosc: okrzyk
    wartosc: 2
    zawsze: false
    odPoziomu: 10
  # Poziom 3 – Wolność Artystyczna: Okrzyk w ramach reakcji, jeśli jest inny niż poprzedni.
  - darmowe: okrzykReakcja
    opis: Tylko Okrzyk inny niż poprzedni.
    odPoziomu: 3
  # Poziom 5 – Swobodna Melodia: co trzeci Okrzyk w turze darmowy (pozycja kosztu w oknie Okrzyku).
  - ulga: okrzyk
    koszt: darmowa
    okres: tura
    coIle: 3
    odPoziomu: 5
  # Poziom 7 – Przygotowanie Pieśni: po Przygotowaniu Pieśń jest darmowa (do wyboru przy użyciu Pieśni).
  - ulga: zdolnosc
    nazwa: Pieśń
    koszt: darmowa
    zawsze: false
    opis: Po użyciu Przygotowania.
    odPoziomu: 7
---
## Poziom 1 – Prawdziwy Muzyk

Przy Okrzykach możesz korzystać z Występów zamiast odpowiedniej Umiejętności.

## Poziom 2 – Pieśń

> **Pieśń** (reakcja)
> W ramach reakcji wykonaj test Występów o trudności 3 – jeśli się powiedzie, twoje Okrzyki zadziałają na polach w odległości metra od ciebie. Za każde 3 sukcesy obszar działania Okrzyków zwiększa się o 1 metr.

## Poziom 3 – Wolność Artystyczna

Możesz wykonać Okrzyk w ramach reakcji, jeśli jest inny niż poprzedni.

*W Foundry: na liście reakcji jest przycisk „Wolność Artystyczna”. Wybierasz w nim Okrzyk, a rzut zużywa Reakcję. System nie sprawdza, czy Okrzyk jest inny niż poprzedni.*

## Poziom 4 – Współodczuwanie

Zawsze gdy używasz Okrzyku, jego efekt może – jeśli chcesz – dotyczyć też ciebie.

## Poziom 5 – Swobodna Melodia

Co trzeci Okrzyk w turze jest darmowy.

*W Foundry: w oknie Okrzyku jest pozycja „Swobodna Melodia: Darmowa”. Przy trzecim, szóstym i każdym kolejnym trzecim Okrzyku w turze jest zaznaczona sama i Okrzyk nie zużywa Akcji ani Reakcji. Okrzyki w turze system liczy tylko w trakcie walki.*

## Poziom 6 – Zaplatanie Melodii

Otrzymujesz premię 2 kostek do Okrzyku za każdy inny Okrzyk użyty w tej turze.

## Poziom 7 – Przygotowanie Pieśni

Po użyciu Przygotowania twoja Pieśń jest darmowa.

*W Foundry: po kliknięciu Pieśni na liście reakcji okno pyta o koszt. Wybierz „Przygotowanie Pieśni: Darmowa”, jeśli wcześniej użyłeś Przygotowania; wtedy Pieśń nie zużywa Reakcji. System nie sprawdza, czy Przygotowanie było.*

## Poziom 8 – Celowa Pieśń

Gdy używasz Pieśni, możesz wybrać cel jej działania – to od niego będzie się rozchodzić twój Okrzyk.

## Poziom 9 – Improwizacja

Twoje Zaplatanie przestaje być limitowane do jednej tury – teraz podlicza się aż do momentu powtórzenia Okrzyku.

## Poziom 10 – Czwarta Nuta

Czwarty Okrzyk w turze wymaga tylko 1 sukcesu do Wzmocnienia.
