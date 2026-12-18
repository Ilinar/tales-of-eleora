# Tales of Eleora — system dla Foundry VTT

System dla [Foundry Virtual Tabletop](https://foundryvtt.com) do autorskiej gry fabularnej
**Tales of Eleora** ([talesofeleora.com](https://talesofeleora.com)). Liczy za graczy pule kości, sukcesy i Przebicie,
Obronę, pancerz, dwa rodzaje obrażeń, stany i akcje w turze. Do działania wystarczy samo Foundry, bez dodatkowych modułów.

**Status: wersja grywalna do pierwszych testów (0.1.0, przed testami w Foundry).** Plan prac jest w [docs/PLAN.md](docs/PLAN.md), a wyciąg zasad w [docs/ZASADY-NOTATKI.md](docs/ZASADY-NOTATKI.md).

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

## Wydanie nowej wersji
Podnieś `version` w `system.json`, zrób commit i wypchnij tag `v<wersja>` (np. `v0.1.1`). GitHub Action sprawdzi
testy, zbuduje kompendia z `content/` i opublikuje wydanie z systemem i modułem w tej samej wersji
(moduł wymaga co najmniej tej wersji systemu).

## Licencja
- Kod systemu: MIT, © Ilinar (patrz [LICENSE](LICENSE)).
- Zasady, opisy i inne treści gry Tales of Eleora należą do autora systemu i są tu użyte za jego zgodą.
  Licencja MIT ich nie obejmuje, także modułu **Tales of Eleora: Podręcznik**.
- Czcionki [Cinzel](https://github.com/NDISCOVER/Cinzel) i [EB Garamond](https://github.com/octaviopardo/EBGaramond12)
  są na licencji SIL Open Font License 1.1. Pliki i teksty licencji leżą w [styles/fonts/](styles/fonts/).
