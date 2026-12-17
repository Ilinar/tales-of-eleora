Duża aktualizacja: archetypy, reszta karty z Roll20, lista akcji i reakcji, poprawki broni i Celowanie na
przeciwnikach. Nowości sprawdziły automatyczne testy w przeglądarce, w Foundry v14 (17 grudnia 2026), poza jednym
wyjątkiem opisanym przy Celowaniu.

- **Archetypy, typy, plemiona i stany** jako przedmioty z nowych kompendiów (11 archetypów, 56 typów, 9 plemion,
  3 stany, tekst ze strony zasad). Przeciągasz typ, archetyp dochodzi sam. Zakładka Archetyp pokazuje poziomy,
  plemię proponuje umiejętności i premie, stan proponuje ekwipunek i sakiewkę. Zakładka Doświadczenie liczy koszt
  w PD, a ustawienie świata „Koszt poziomu Typu” pozwala wybrać 10 × albo 5 × nowy poziom. Zdolności z poziomów są na razie tylko opisami,
  same działać zaczną w późniejszej wersji.
- **Reszta starej karty z Roll20:** zaklęcia (Moc, Koncentracja, Wzmocnienia, Magiczne Gesty), alchemia (108 receptur),
  okrzyki (9, także jako test sporny przeciw Hartowi), Hart, Zwinność, Odskok, Bieg, Brawura, obrona warunkowa
  i specjalne właściwości ataku.
- **Lista akcji i reakcji** na zakładce Bitwa: zdolności z archetypów, atutów, broni, okrzyków i zaklęć oraz
  podstawowe akcje z zasad. Kliknięcie zużywa Akcję lub Reakcję i pisze w czacie. Gwiazdka przypina akcję na górze.
- **Bronie:** przełącznik „broń w ręku”, Precyzja i Potężny Atak działają, druga broń i dystans z pozycji żetonów
  w oknie ataku, Uniwersalna i Krótka, broń improwizowana rozpada się po 3 atakach, edytowalne działanie broni
  (poziomy stanu, dodatkowe przebicie).
- **Celowanie na przeciwnikach:** lista celów z poziomem Celowania, Oznaczeniem i Precyzją. Automat sprawdził
  tylko listę celów i usuwanie żetonu; atak, Oznaczenie i Odsłonięcie czekają na testy przy stole.
- Zakładka Bitwa: Ataki, Magia, Alchemia i Okrzyki w jednym panelu z przełącznikiem. Żetony nowych bestii i BN-ów dostają
  kolejne numery (u dawnych aktorów: Konfiguracja prototypu żetonu → Tożsamość → „Dodaj kolejny numer”).

**Uwaga przy aktualizacji:**
- **Wymaga Foundry v14.** W v13 nowej wersji nie da się zainstalować; v13 obsługuje tylko wersja 0.2.1.
- Dawne pola tekstowe Plemię, Stan i Archetypy (oraz tabela archetypów) znikają razem z tym, co w nich wpisano.
  Jeśli to ważne, przepiszcie to przed aktualizacją. Potem przeciągnijcie na kartę typ, plemię i stan z kompendiów
  i ustawcie poziom.
- Dawne Celowanie przechodzi samo we wpis „Dowolny cel”, a broń na starych postaciach jest ustawiona jako „w ręku”.

**To wersja testowa.** Co jest, co sprawdzić i jak zgłaszać błędy:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.

## Instalacja (MG, w Foundry v14)
1. Ekran startowy Foundry → **Systemy gry** → **Zainstaluj system**.
2. Na dole okna, w polu **Adres URL manifestu**, wklej:
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json`
3. Kliknij **Zainstaluj**, potem utwórz nowy świat z systemem **Tales of Eleora**.

Gracze niczego nie instalują. Nowe wersje Foundry pokaże jako aktualizację systemu.
