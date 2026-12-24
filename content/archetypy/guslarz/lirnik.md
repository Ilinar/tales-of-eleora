---
typ: typ
nazwa: Lirnik
archetyp: Guślarz
# Przedmioty z poziomem (z kompendium Wiara).
przedmioty:
  # Poziom 1 – Muzyka Liry: typ daje tę Inwokację.
  - przedmioty: [Muzyka Liry]
    odPoziomu: 1
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 6 – Celowy Fałsz: pierwsza Fałszywa Nuta w turze nie zużywa Reakcji.
  - ulga: zdolnosc
    nazwa: Fałszywa Nuta
    koszt: darmowa
    okres: tura
    odPoziomu: 6
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Hipnotyczne Brzmienie: Unieruchomienie do udanego Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
  # Siła Unieruchomienia (Trudność Wyzwolenia) to liczba sukcesów testu Występów.
  - odPoziomu: 4
    nazwa: Hipnotyczne Brzmienie
    tury: 0
    stany:
      - stan: unieruchomienie
        silaUnieruchomienia: opis
---
## Poziom 1 – Muzyka Liry

Gdy używasz Liry, możesz używać Występów zamiast Obrządków jako swojej umiejętności magicznej. Jeśli twoja Intuicja jest wyższa niż Charyzma, to na jej podstawie określ poziom Wezwań, jakie możesz poznać.

### Muzyka Liry (Inwokacja)

**Poziom: 1**

Ta inwokacja w swojej podstawowej wersji działa na polach sąsiadujących z inkantującym. Jej wezwania dotykają wszystkich w obszarze zaklęcia (zarówno przeciwników, jak i towarzyszy). Inkantujący może zdecydować, czy Wezwania podczas tej Inwokacji wpływają na niego.

**Wzmocnienie: **Każde wzmocnienie tej Inwokacji zwiększa obszar działania Wezwań o 1 metr.

*W Foundry: postać dostaje Muzykę Liry z kompendium Wiara, gdy osiągnie pierwszy poziom Lirnika. Gdy grasz na Lirze, w ustawieniach magii w zakładce Bitwa wybierz Występy w polu „Umiejętność dodawana do Mocy”. Poziom Wezwań, które możesz poznać, sprawdzasz sam.*

## Poziom 2 – Fałszywa Nuta

> **Fałszywa Nuta **(reakcja Guseł)
> Wykonaj test Występów – za każde dwa sukcesy możesz wybrać jedną postać pod wpływem twojego ostatniego wezwania inkantowanego w tej turze, która nie będzie podlega jego efektom.

*W Foundry: kliknij „Fałszywa Nuta” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Test Występów wykonaj z karty, a efekt Wezwania usuń z kart wybranych postaci.*

## Poziom 3 – Taniec Śmierci

> **Taniec Śmierci **(reakcja Guseł)
> Ten rodzaj Guseł nie powoduje Wzmocnienia ostatniego Wezwania. Wykonaj test Występów – każdy dotknięty ostatnią Inkantacją będzie musiał poruszyć się o 1 metr za każde dwa sukcesy w tym teście.

*W Foundry: kliknij „Taniec Śmierci” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Test Występów wykonaj z karty, a żetony dotkniętych postaci przesuń sam.*

## Poziom 4 – Hipnotyczne Brzmienie

> **Hipnotyczne Brzmienie **(reakcja Piętna)
> Ten rodzaj Piętna nie powoduje Wzmocnienia ostatniego Wezwania. Wybierz jedną postać dotkniętą twoim ostatnim Wezwaniem i wykonaj test Występów – postać zostanie Unieruchomiona z siłą równą liczbie sukcesów, które wypadną w tym teście.

*W Foundry: kliknij „Hipnotyczne Brzmienie” na liście reakcji. System zużyje Reakcję, a karta w czacie ma przycisk „Nałóż”. Test Występów wykonaj z karty, zaznacz postać i kliknij „Nałóż”: dostanie Unieruchomienie. Siła to liczba sukcesów i Trudność Wyzwolenia; pilnuje jej MG. Po udanym Wyzwoleniu usuń efekt z karty celu.*

## Poziom 5 – Echo

Jeśli w poprzedniej turze wykonałeś dwa różne rodzaje Guseł, na początku swojej tury wywołujesz ostatnie Wezwanie.

*W Foundry: na początku tury nałóż ostatnie Wezwanie jeszcze raz. Karta z poprzedniej tury drugi raz nie zadziała na postać, która już ma z niej efekt, więc pokaż Wezwanie na czacie ikoną „Pokaż na czacie” w sekcji Wiara w panelu Magia, zaznacz cele i kliknij „Nałóż” na nowej karcie. Możesz też poprosić MG, żeby rozliczył Wezwanie ręcznie. Czy padły dwa różne rodzaje Guseł, sprawdzasz sam.*

## Poziom 6 – Celowy Fałsz

Pierwsze użycie Fałszywej Nuty w turze nie kosztuje reakcji.

*W Foundry: pierwsza Fałszywa Nuta w turze nie zużywa Reakcji, a karta w czacie pokazuje „Celowy Fałsz: Darmowa”. Kolejne zużywają Reakcję.*

## Poziom 7 – Rozerwanie

Gdy użyjesz akcji Tańca Śmierci na Unieruchomionych przeciwnikach, Wymuszony Ruch zadaje podwójne obrażenia.

*W Foundry: obrażenia z Wymuszonego Ruchu podwój sam. System ich nie liczy.*

## Poziom 8 – Wibrujące Echo

Zawsze gdy twoje Echo zadziała, dodaj jedno wzmocnienie do wywołanego Wezwania.

*W Foundry: przy Echu zwiększ o 1 pole „Ile razy” na nowej karcie Wezwania (opis przy Echu), zanim klikniesz „Nałóż”.*

## Poziom 9 – Niekończące się tany

Efekty Hipnotycznego Brzmienia i Dance Macabre są dwa razy silniejsze.

*W Foundry: przy Hipnotycznym Brzmieniu Siła Unieruchomienia to dwa razy liczba sukcesów. Przy Tańcu Śmierci (na stronie „Dance Macabre”) każdy porusza się o 2 metry za każde dwa sukcesy. Pilnuje tego MG.*

## Poziom 10 – Moc Guseł

Twoje Hipnotyczne Brzmienie i Kojąca Melodia i Dance Macabre Wzmacniają Wezwania tak jak klasyczne Gusła.

*W Foundry: po Hipnotycznym Brzmieniu albo Tańcu Śmierci zwiększ pole „Ile razy” na karcie Wezwania o 1 i nałóż efekt jeszcze raz na wszystkie cele. Nowy efekt zastąpi poprzedni, ale obrażenia Wezwania drugi raz nie dochodzą: różnicę obrażeń ze Wzmocnienia MG zadaje ręcznie. „Kojącej Melodii” strona nie opisuje: pytanie do autora.*
