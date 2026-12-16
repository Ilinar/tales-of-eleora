# Tales of Eleora — system dla Foundry VTT

System dla [Foundry Virtual Tabletop](https://foundryvtt.com) do autorskiej gry fabularnej
**Tales of Eleora** ([talesofeleora.com](https://talesofeleora.com)). Liczy za graczy pule kości, sukcesy i Przebicie,
Obronę, pancerz, dwa rodzaje obrażeń, stany i akcje w turze. Do działania wystarczy samo Foundry, bez dodatkowych modułów.

**Status: wersja grywalna do pierwszych testów (0.1.0, przed testami w Foundry).** Plan prac jest w [docs/PLAN.md](docs/PLAN.md), a wyciąg zasad w [docs/ZASADY-NOTATKI.md](docs/ZASADY-NOTATKI.md).

## Instalacja
W Foundry (v13 lub v14): **Systemy gry** → **Zainstaluj system** → pole **Adres URL manifestu**:

```
https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json
```

Co już działa i co sprawdzać podczas testów: [docs/POSTEPY.md](docs/POSTEPY.md).

## Wydanie nowej wersji
Podnieś `version` w `system.json`, zrób commit i wypchnij tag `v<wersja>` (np. `v0.1.1`). GitHub Action sprawdzi
testy, zbuduje kompendia z `content/` i opublikuje wydanie.

## Licencja
- Kod systemu: MIT, © Ilinar (patrz [LICENSE](LICENSE)).
- Zasady, opisy i inne treści gry Tales of Eleora należą do autora systemu i są tu użyte za jego zgodą.
  Licencja MIT ich nie obejmuje.
