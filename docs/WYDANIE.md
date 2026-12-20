**Przed aktualizacją zrób kopię świata.**

Nowe w tej wersji:
- **Okrzyk trwa do końca rundy, tak jak w zasadach:** znika z wszystkich celów na początku następnej tury tego, kto
  krzyknął. Wcześniej każdy cel tracił go na koniec swojej tury.
- **Pole „Kończy się”** w części „Efekt nakładany na cel” mówi, czyja tura liczy czas efektu: na koniec tury celu (tak
  jak dotąd), na początku następnej tury tego, kto użył (okrzyki mają to od razu), albo na koniec tury tego, kto użył
  („do końca twojej tury”). Na karcie widać, do kiedy efekt trwa.
- **Martwej postaci nie usuwajcie z inicjatywy:** jej tury dalej kończą nałożone przez nią okrzyki i efekty. Jeśli MG usunie
  ją z walki, czas efektów liczą tury celów.

Nowości tej wersji i wersji 0.10.0 sprawdził automat w Foundry. Zgłaszajcie wszystko, co działa inaczej niż przy stole.
Co jest, co sprawdzić i jak zgłaszać błędy:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Na zakładce z modułami zaktualizuj też **Tales of Eleora: Podręcznik**. Jeśli go jeszcze nie masz (wersja 0.3.1
   i starsze), zainstaluj go i włącz w świecie (kroki 4 i 5 niżej).

Jeśli aktualizujesz z wersji 0.7.0 albo starszej: postać, która ma już plemię, nie dostanie sama cech i przedmiotów. Żeby je dodać, usuń plemię z karty i wybierz je jeszcze raz.
Khar i Luborianin dostaną wtedy też swoją broń. Jeśli już ją mają, usuń zbędną sztukę.

Jeśli aktualizujesz z wersji 0.5.0 albo starszej, a w zaklęciu, okrzyku, recepturze, atucie albo zdolności masz wpisany
stan, sprawdź tam liczbę tur: stan znika teraz razem z efektem. Wpisz 0, jeśli ma trwać, dopóki ktoś go nie zdejmie. Krwawienie ma własną liczbę tur.

Jeśli aktualizujesz z wersji 0.4.0 albo starszej, przejrzyj też postacie:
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
