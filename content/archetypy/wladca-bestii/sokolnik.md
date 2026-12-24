---
typ: typ
nazwa: Sokolnik
archetyp: Władca Bestii
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu). „towarzysz: rzut” = efekt w oknach rzutu
# Zwierzęcego Towarzysza (bestii), nie w twoich.
efekty:
  # Poziom 6 – Wyrok: po Przygotowaniu Atak Okazyjny na przeciwnika w zasięgu z 3 znacznikami Celowania (przycisk
  # podświetlony, gdy masz na którymś przeciwniku 3 znaczniki).
  - reakcja: Wyrok
    atak: okazyjny
    opis: Po akcji Przygotowania, na przeciwnika w twoim zasięgu, który ma 3 znaczniki Celowania.
    gdy: przeciwnikZTrzemaCelowaniami
    odPoziomu: 6
  # Poziom 2 – W Niebo (reakcja): karta w czacie z opisem z ramki.
  - komenda: opis
    nazwa: W Niebo
    koszt: reakcja
    odPoziomu: 2
  # Poziom 3 – Pikowanie: Pikuj (reakcja), karta w czacie.
  - komenda: opis
    nazwa: Pikuj
    koszt: reakcja
    odPoziomu: 3
  # Poziom 4 – Sokole Oko: trafienie towarzysza daje znacznik Odsłonięcia.
  - stan: odsloniecie
    towarzysz: rzut
    odPoziomu: 4
  # Poziom 5 – Oślepienie (Komenda Ataku): okno ataku ptaka i Oślepienie po trafieniu (do zaznaczenia).
  - komenda: atakBezLimitu
    nazwa: Oślepienie
    odPoziomu: 5
  - stan: oslepienie
    zawsze: false
    towarzysz: rzut
    odPoziomu: 5
  # Poziom 9 – Do nieba: darmowe W Niebo na końcu tury (do wyboru przy Komendzie).
  - ulga: komenda
    nazwa: W Niebo
    koszt: darmowa
    okres: tura
    zawsze: false
    opis: Na końcu tury.
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 1 – Wspólny Cel: okno ataku ptaka liczy twoje Celowanie na celu i go nie zużywa.
  - skrypt: celowanieTowarzysza
    odPoziomu: 1
  # Poziom 2 – W Niebo: po tej Komendzie atak inny niż dystansowy na ptaka ostrzega, że ptak jest w powietrzu.
  - skrypt: wNiebo
    odPoziomu: 2
  # Poziom 7 – Przynęta: po twoim trafieniu w tej turze okno ataku ptaka ma zaznaczoną Flankę.
  - skrypt: przyneta
    odPoziomu: 7
  # Poziom 8 – Lot śmierci: pierwszy atak ptaka po Komendzie Pikuj to atak z Zaskoczenia (pozycja w oknie ataku ptaka).
  - skrypt: lotSmierci
    odPoziomu: 8
---
*W Foundry: Ptasiego Towarzysza weź z kompendium Bestiariusz, z folderu Ptaki. Przeciągnij bestię na ramkę „Zwierzęcy Towarzysze” w zakładce Archetyp karty postaci.*

## Poziom 1 – Wspólny Cel

> Twój Ptasi Towarzysz otrzymuje bonusy wynikające ze znaczników Celowania na przeciwniku. Jego ataki nie konsumują ich.

*W Foundry: okno ataku ptaka ma pozycję „Wspólny Cel (twoje imię)” z premią za twoje znaczniki Celowania na celu, razem z jego własnymi najwyżej do limitu Celowania. Twoje znaczniki zostają po jego Ataku.*

## Poziom 2 – W Niebo

> **W Niebo** (reakcja)
> Tej reakcji możesz użyć na końcu swojej tury. W ramach tej reakcji twój Ptasi Towarzysz wzlatuje w niebo – pozostając poza zasięgiem ataków innych niż Dystansowe.

*W Foundry: przycisk „W Niebo” na liście akcji (reakcja Komendy) ogłasza je w czacie. Do początku twojej następnej tury, póki nie użyjesz Pikuj, okno ataku innego niż dystansowy na twojego ptaka ostrzega, że go nie sięga (w walce).*

## Poziom 3 – Pikowanie

> **Pikuj **(reakcja)
> Po użyciu tej reakcji w ramach następnego ataku możesz przesunąć swojego Ptasiego Towarzysza na pole sąsiadujące z atakowanym przeciwnikiem.

*W Foundry: przycisk „Pikuj” na liście akcji (reakcja Komendy) ogłasza je w czacie. Żeton przesuń sam.*

## Poziom 4 – Sokole Oko

Zawsze gdy Atak twojego Towarzysza trafi przeciwnika, otrzymuje on znacznik Odsłonięcia.

*W Foundry: okno ataku ptaka ma zaznaczoną pozycję „Sokole Oko (twoje imię)”: przy zadaniu obrażeń z karty ataku przeciwnik dostaje znacznik Odsłonięcia.*

## Poziom 5 – Oślepienie

> **Oślepienie** (Komenda Ataku)
> Wykonaj Atak Ptasim Towarzyszem – jeśli trafisz, przeciwnik jest Oślepiony do początku twojej następnej tury. Przebicia w tym Ataku są Obrażeniami.

*W Foundry: na liście akcji jest przycisk „Oślepienie” (Komenda): otwiera okno ataku ptaka. Zaznacz w nim pozycję „Oślepienie (twoje imię)”, a przeciwnik dostanie stan Oślepienie przy zadaniu obrażeń. Zdejmij go na początku swojej następnej tury. Zasady „Przebicia w tym Ataku są Obrażeniami” system nie liczy: karta ataku liczy zwykłe obrażenia, więc różnicę popraw ręcznie na karcie przeciwnika.*

## Poziom 6 – Wyrok

Gdy używasz akcji Przygotowania, a przeciwnik w twoim zasięgu ma na sobie 3 znaczniki Celowania, możesz natychmiast wykonać przeciw niemu Atak Okazyjny.

*W Foundry: na liście reakcji jest przycisk „Wyrok”, który otwiera okno Ataku Okazyjnego. W walce jest podświetlony, gdy masz na którymś przeciwniku 3 znaczniki Celowania; bez nich użycie tylko ostrzega. Tego, czy użyłeś Przygotowania i czy przeciwnik stoi w zasięgu, system nie sprawdza.*

## Poziom 7 – Przynęta

Jeśli twój Atak trafi przeciwnika, do końca tury wszystkie Ataki twojego Ptasiego Towarzysza są traktowane tak, jakby atakował z Pełnej Flanki.

*W Foundry: gdy w tej turze trafisz przeciwnika, okno ataku ptaka ma już zaznaczoną pozycję „Flanka”. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*

## Poziom 8 – Lot śmierci

Po użyciu Pikowania następny Atak twojego Ptasiego Towarzysza będzie Atakiem z Zaskoczenia.

*W Foundry: po Komendzie „Pikuj” okno następnego ataku ptaka ma zaznaczoną pozycję „Atak z Zaskoczenia”: cel broni się jak Zaskoczony, a premie do ataków z Zaskoczenia zaznaczają się same. Działa to, gdy ptak jest na liście walki. Inaczej zaznacz tę pozycję sam.*

## Poziom 9 – Do nieba

Na końcu każdej tury możesz wykonać za darmo akcję W Niebo.

*W Foundry: po kliknięciu W Niebo okno pyta o koszt. Na końcu tury wybierz „Do nieba: Darmowa”; wtedy Komenda nie zużywa Reakcji.*

## Poziom 10 – Kleszcze z nieba

> Możesz użyć akcji Kleszcze, nawet gdy przeciwnik nie sąsiaduje z twoim Ptasim Towarzyszem – w takiej sytuacji twój Ptasi Towarzysz automatycznie użyje Pikowania.

*W Foundry: system tego nie liczy. Przesuń żeton ptaka sam.*
