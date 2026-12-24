---
typ: typ
nazwa: Minstrel
archetyp: Herold
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Czwarta Nuta: czwarty okrzyk w turze wymaga 1 sukcesu na wzmocnienie (zaznacza się sam).
  - trudnosc: okrzyk
    wartosc: 2
    zawsze: false
    gdy: czwartyOkrzyk
    odPoziomu: 10
  # Poziom 3 – Wolność Artystyczna: Okrzyk w ramach reakcji, jeśli jest inny niż poprzedni.
  - darmowe: okrzykReakcja
    opis: Tylko Okrzyk inny niż poprzedni.
    gdy: innyOkrzyk
    odPoziomu: 3
  # Poziom 5 – Swobodna Melodia: co trzeci Okrzyk w turze darmowy (pozycja kosztu w oknie Okrzyku).
  - ulga: okrzyk
    koszt: darmowa
    okres: tura
    coIle: 3
    odPoziomu: 5
  # Poziom 7 – Przygotowanie Pieśni: po Przygotowaniu w tej rundzie pierwsza Pieśń jest darmowa (sama).
  - ulga: zdolnosc
    nazwa: Pieśń
    koszt: darmowa
    zawsze: false
    gdy: przygotowanieWRundzie
    opis: Po użyciu Przygotowania.
    odPoziomu: 7
  # Poziom 6 – Zaplatanie Melodii: 2 kości do Okrzyku za każdy inny Okrzyk w tej turze.
  - pula: okrzyk
    wartosc: 2
    zaKazde: inneOkrzykiTura
    odPoziomu: 6
  # Poziom 9 – Improwizacja: Zaplatanie liczy też Okrzyki z wcześniejszych tur, aż do powtórzenia Okrzyku.
  - pula: okrzyk
    wartosc: 2
    zaKazde: okrzykiDoPowtorzenia
    nazwa: Improwizacja
    odPoziomu: 9
  # Poziom 1 – Prawdziwy Muzyk: Występy zamiast Perswazji, Blefu i Zastraszania, tylko w oknie Okrzyku (pozycja do zaznaczenia).
  - zamianaUmiejetnosci: perswazja
    umiejetnosc: wystepy
    wOkrzyku: true
    zawsze: false
    odPoziomu: 1
  - zamianaUmiejetnosci: blef
    umiejetnosc: wystepy
    wOkrzyku: true
    zawsze: false
    odPoziomu: 1
  - zamianaUmiejetnosci: zastraszanie
    umiejetnosc: wystepy
    wOkrzyku: true
    zawsze: false
    odPoziomu: 1
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 8 – Celowa Pieśń: Okrzyki z Pieśni rozchodzą się od żetonu wskazanego przy Pieśni.
  - skrypt: celowaPiesn
    odPoziomu: 8
---
## Poziom 1 – Prawdziwy Muzyk

Przy Okrzykach możesz korzystać z Występów zamiast odpowiedniej Umiejętności.

*W Foundry: okno Okrzyku opartego na Perswazji, Blefie albo Zastraszaniu ma pozycję „Prawdziwy Muzyk” z różnicą kości między Występami a tą umiejętnością. Zaznacz ją, gdy Występy dają więcej kości. W zwykłych testach tych umiejętności tej pozycji nie ma.*

## Poziom 2 – Pieśń

> **Pieśń** (reakcja)
> W ramach reakcji wykonaj test Występów o trudności 3 – jeśli się powiedzie, twoje Okrzyki zadziałają na polach w odległości metra od ciebie. Za każde 3 sukcesy obszar działania Okrzyków zwiększa się o 1 metr.

*W Foundry: reakcja „Pieśń” z listy reakcji to test Występów o trudności 3. Po udanym teście postać ma efekt „Pieśń” do początku swojej następnej tury, z promieniem 1 m i 1 m więcej za każde 3 sukcesy. Póki efekt trwa, okno Okrzyku ma zaznaczoną pozycję „Pieśń”: Okrzyk kładzie na mapie obszar wokół ciebie, a karta w czacie ma przyciski „Nałóż” dla wszystkich w nim oprócz ciebie. Odznacz tę pozycję, żeby rzucić zwykły Okrzyk. Poza walką efekt nie mija sam: usuń go z karty postaci.*

## Poziom 3 – Wolność Artystyczna

Możesz wykonać Okrzyk w ramach reakcji, jeśli jest inny niż poprzedni.

*W Foundry: na liście reakcji jest przycisk „Wolność Artystyczna”. Wybierasz w nim Okrzyk, a rzut zużywa Reakcję. W walce przycisk jest podświetlony po każdym twoim Okrzyku, aż go użyjesz, a gdy wybierzesz ten sam Okrzyk co poprzedni, system ostrzega, ale pozwala rzucić.*

## Poziom 4 – Współodczuwanie

Zawsze gdy używasz Okrzyku, jego efekt może – jeśli chcesz – dotyczyć też ciebie.

*W Foundry: gdy chcesz, żeby Okrzyk działał też na ciebie, kliknij na karcie Okrzyku w czacie „Nałóż na siebie”.*

## Poziom 5 – Swobodna Melodia

Co trzeci Okrzyk w turze jest darmowy.

*W Foundry: w oknie Okrzyku jest pozycja „Swobodna Melodia: Darmowa”. Przy trzecim, szóstym i każdym kolejnym trzecim Okrzyku w turze jest zaznaczona sama i Okrzyk nie zużywa Akcji ani Reakcji. Okrzyki w turze system liczy tylko w trakcie walki.*

## Poziom 6 – Zaplatanie Melodii

Otrzymujesz premię 2 kostek do Okrzyku za każdy inny Okrzyk użyty w tej turze.

*W Foundry: okno Okrzyku ma pozycję „Zaplatanie Melodii” z liczbą różnych Okrzyków użytych w tej turze i dodaje 2 kości za każdy. Gdy powtarzasz Okrzyk z tej tury, zmniejsz liczbę o 1.*

## Poziom 7 – Przygotowanie Pieśni

Po użyciu Przygotowania twoja Pieśń jest darmowa.

*W Foundry: po Przygotowaniu w tej rundzie pierwsza Pieśń z listy reakcji sama nie zużywa Reakcji. W innej sytuacji okno pyta o koszt i możesz wybrać „Przygotowanie Pieśni: Darmowa” sam.*

## Poziom 8 – Celowa Pieśń

Gdy używasz Pieśni, możesz wybrać cel jej działania – to od niego będzie się rozchodzić twój Okrzyk.

*W Foundry: przed użyciem Pieśni wskaż klawiszem T jeden żeton. Obszar Okrzyków rozejdzie się od niego i pojedzie razem z nim. Bez wskazanego żetonu albo przy kilku wskazanych obszar rozchodzi się od ciebie.*

## Poziom 9 – Improwizacja

Twoje Zaplatanie przestaje być limitowane do jednej tury – teraz podlicza się aż do momentu powtórzenia Okrzyku.

*W Foundry: okno Okrzyku ma drugą pozycję „Improwizacja”: 2 kości za każdy inny Okrzyk z wcześniejszych tur, od ostatniego powtórzenia Okrzyku. Okrzyki z tej tury liczy dalej Zaplatanie Melodii. Gdy powtórzysz Okrzyk, system zaczyna liczyć od nowa.*

## Poziom 10 – Czwarta Nuta

Czwarty Okrzyk w turze wymaga tylko 1 sukcesu do Wzmocnienia.

*W Foundry: przy czwartym Okrzyku w turze okno Okrzyku ma zaznaczoną pozycję „Czwarta Nuta”: Wzmocnienie wymaga 1 sukcesu. System liczy Okrzyki sam.*
