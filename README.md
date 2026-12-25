# Tales of Eleora — system dla Foundry VTT

System dla [Foundry Virtual Tabletop](https://foundryvtt.com) do autorskiej gry fabularnej
**Tales of Eleora** ([talesofeleora.com](https://talesofeleora.com)). Liczy za graczy pule kości, sukcesy i Przebicie,
Obronę, pancerz, dwa rodzaje obrażeń, stany i akcje w turze. Do działania wystarczy samo Foundry, bez dodatkowych modułów.

System jest gotowy do gry i zawiera całą treść ze strony zasad poza ziołami, których strona jeszcze nie opisuje.
Najnowsza wersja: [wydania](https://github.com/Ilinar/tales-of-eleora/releases/latest).

## Instalacja
W Foundry v14: **Systemy gry** → **Zainstaluj system** → pole **Adres URL manifestu**:

```
https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json
```

Treść zasad jest w osobnym module **Tales of Eleora: Podręcznik**. Zainstaluj go w zakładce **Dodatki**
z manifestu poniżej i włącz w świecie:

```
https://github.com/Ilinar/tales-of-eleora/releases/latest/download/module.json
```

System zawiera kod, kartę i tylko te kompendia, których potrzebuje kod (akcje i reakcje, dziennik zasad). Moduł zawiera
resztę: atuty, archetypy i typy, plemiona i stany, zaklęcia, receptury, okrzyki, broń, pancerze, przedmioty
i bestiariusz. Dzięki temu treść można kiedyś wydawać albo sprzedawać osobno bez kolejnej zmiany adresów pozycji w światach.

Co już działa i co sprawdzać podczas testów: [docs/POSTEPY.md](docs/POSTEPY.md).

## Praca nad projektem

Potrzebujesz:
- [Git](https://git-scm.com) i [Node.js](https://nodejs.org) 24 albo nowszy;
- prawa zapisu do repozytorium: nadaje je Ilinar (na GitHubie: Settings → Collaborators);
- Foundry VTT v14 z własną licencją, jeśli chcesz oglądać zmiany w aplikacji. Do zmian w treści i testów zasad nie jest potrzebne.

Pierwsze uruchomienie:

```
git clone https://github.com/Ilinar/tales-of-eleora.git
cd tales-of-eleora
git config user.name "TwojaNazwa"
git config user.email "TwójAdres@users.noreply.github.com"
npm ci
npm test
npm run build
```

- Adres `noreply` znajdziesz na GitHubie w Settings → Emails. Dzięki niemu Twój prywatny adres nie trafi do publicznej historii.
- `npm run build` buduje kompendia z `content/` i kopiuje system oraz moduł do folderu danych Foundry. Wcześniej raz
  uruchom Foundry, żeby utworzyło ten folder, i zamknij je. Bez Foundry użyj `npm run build-packs`.
- Ostrzeżenie `install-scripts` przy `npm ci` można pominąć.
- Skrypt zna domyślne foldery Windows, macOS i Linuksa. Inny podaj w zmiennej `FOUNDRY_DATA` (folder `Data`).

Co przeczytać:
- [docs/STAN.md](docs/STAN.md): co jest gotowe, co zostało, kto nad czym pracuje i spis dokumentów. Zacznij od niego.
- [CLAUDE.md](CLAUDE.md): zasady pracy, dla ludzi i dla Claude.
- [CONTRIBUTING.md](CONTRIBUTING.md): jak zmieniać treść gry.
- [e2e/README.md](e2e/README.md): testy w prawdziwym Foundry.

W repozytorium nie ma zbudowanych kompendiów (`packs/`, `core/packs/`), zależności (`node_modules/`), świata testowego
ani samego Foundry. Pierwsze trzy odtworzysz poleceniami z tej strony i z `e2e/README.md`.

## Wydanie nowej wersji
Wydaje Ilinar albo ktoś na jego prośbę, bo nowa wersja od razu trafia do graczy. Podnieś `version` w `system.json`, opisz
zmiany w `docs/WYDANIE.md`, zapisz commit i wyślij `main` razem z tagiem `v<wersja>` (np. `v0.15.0`). GitHub Action
sprawdzi testy, zbuduje kompendia z `content/` i opublikuje wydanie z systemem i modułem w tej samej wersji (moduł
wymaga co najmniej tej wersji systemu).

## Licencja
- Kod systemu: MIT, © Ilinar (patrz [LICENSE](LICENSE)).
- Zasady, opisy i inne treści gry Tales of Eleora należą do autora systemu i są tu użyte za jego zgodą.
  Licencja MIT ich nie obejmuje, także modułu **Tales of Eleora: Podręcznik**.
- Czcionki [Cinzel](https://github.com/NDISCOVER/Cinzel) i [EB Garamond](https://github.com/octaviopardo/EBGaramond12)
  są na licencji SIL Open Font License 1.1. Pliki i teksty licencji leżą w [styles/fonts/](styles/fonts/).
