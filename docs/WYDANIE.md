**Przed aktualizacją zrób kopię świata.** Karta sama liczy teraz wydane PD, więc postacie z wcześniejszej wersji
trzeba po aktualizacji przejrzeć (lista niżej).

Nowe w tej wersji:
- **Wydane PD liczą się same** z atrybutów, umiejętności, atutów, archetypów, typów i stanu. Ręczne poprawki wpisuje się
  obok. Nowa postać ma 200 PD na start.
- **Plemię i stan wybiera się z listy** na zakładce Postać. Po zmianie znikają premie i umiejętności startowe
  poprzedniego wyboru. Stan też daje umiejętności startowe.
- **Zdolności archetypów i typów** są na postaci osobnymi przedmiotami, które można edytować i wyłączać. Można też
  stworzyć własny archetyp i typ bez kompendium.
- **Efekty czasowe.** Zaklęcie, okrzyk, receptura, atut i zdolność mogą nałożyć na cel efekt na kilka tur. W walce tury
  odliczają się same.
- **Krwawienie ma poziom i czas.** Postać może mieć do 3 osobnych Krwawień, które razem zadają najwyżej 3 obrażenia
  na turę.
- **Ramka Ataki.** Przycisk A atakuje za Akcję, a R za Reakcję (Atak Okazyjny). Nienaładowana broń ma w tym miejscu
  przyciski ładowania, też za Akcję albo Reakcję.
- **Pięści do edycji.** Kliknięcie nazwy „Atak bez broni” tworzy na karcie Pięści, w których można zmienić obrażenia,
  cechy i premie.
- **Zakładka Ustawienia** na karcie postaci: własne wartości stałych kar i premii, np. za przeszkodę, ciemność albo
  drugą broń.
- **Zasady walki.** Zatrucie ponad limit zadaje obrażenia Fizyczne. Zaskoczenie wszystkich na początku walki jest teraz
  zasadą domową, domyślnie wyłączoną. Do Obrony i Odskoku można dodać własne premie i atrybuty.
- **Wygoda.** Opisy otwiera się do edycji ołówkiem, pasek zakładek zostaje u góry, cechy broni w czacie mają dymki
  z opisem, a pancerze mają typ: lekki, średni albo ciężki. Karta bestii ma rzuty Hartu, Zwinności, Odskoku i Biegu.

**Jeszcze nie sprawdzone w Foundry:** wybór plemienia i stanu z listy, liczenie PD, Krwawienie z poziomem i czasem,
przyciski A i R, Pięści oraz dymki cech broni. Zgłaszajcie wszystko, co działa inaczej niż przy stole.
Co jest, co sprawdzić i jak zgłaszać błędy:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Na zakładce z modułami zaktualizuj też **Tales of Eleora: Podręcznik**. Jeśli go jeszcze nie masz (wersja 0.3.1
   i starsze), zainstaluj go i włącz w świecie (kroki 4 i 5 niżej).

Potem przejrzyj postacie z wcześniejszej wersji:
- **PD:** na zakładce Doświadczenie usuń ręczne wpisy wydanych PD za to, co karta liczy już sama, bo policzą się dwa
  razy. Jeśli PD na start wynoszą 0, wpisz 200.
- **Stan:** wybierz go jeszcze raz z listy, żeby jego umiejętności startowe były darmowe. Pole z ekwipunkiem
  i sakiewką zostaw wtedy odznaczone.
- **Wojownik:** przeciągnij archetyp jeszcze raz z kompendium i zgódź się na zastąpienie starego, żeby wróciły premie
  do Parowania i Zasłony. Własne premie wpisane dotąd w archetypie albo typie wpisz na nowo w jego zdolnościach.
- **Pancerz:** w oknie pancerza, który postać już ma, wybierz typ (lekki, średni albo ciężki).
- **Żeton:** jeśli stany z żetonu nie pokazują się na karcie, połącz żeton z kartą w ustawieniach żetonu
  (po angielsku „Link Actor Data”).

## Instalacja (MG, w Foundry v14)
1. Ekran startowy Foundry → **Systemy gry** → **Zainstaluj system**.
2. Na dole okna, w polu **Adres URL manifestu**, wklej:
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json`
3. Kliknij **Zainstaluj**.
4. Na ekranie startowym otwórz zakładkę z modułami (po angielsku „Add-on Modules”) i kliknij instalację modułu
   („Install Module”). W polu **Adres URL manifestu** wklej:
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/module.json`
5. Utwórz świat z systemem **Tales of Eleora**, wejdź do niego, otwórz zarządzanie modułami („Manage Modules”)
   i włącz **Tales of Eleora: Podręcznik**.

Gracze niczego nie instalują. Nowe wersje Foundry pokaże jako aktualizację systemu i modułu.
