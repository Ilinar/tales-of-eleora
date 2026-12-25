# Postęp: projekt do przejęcia na innym komputerze i koncie

## Obowiązujące decyzje
- Pracuje Ilinar i osoby zaproszone na GitHubie; zmiany idą prosto na `main`.
- Wysyłka na GitHub tylko na prośbę; na koniec sesji Claude mówi, ile zmian czeka na wysłanie.
- Odhaczone listy znikają po przeniesieniu decyzji i wiedzy (plan zatwierdzony).
- Dokumenty bez zmian poza odnośnikami: PYTANIA-DO-AUTORA, LISTA-DLA-AUTORA*, ODPOWIEDZI-GRACZY, LICZENIE-STAN, WYDANIE, ZASADY-NOTATKI.
- Zdanie o firmie znika z CLAUDE.md (repozytorium jest publiczne).
- Próba w Foundry dopiero po zgodzie na licencję. Kroki 2–5 po zakończeniu poprawek użytkownika.

## Kroki
1. [x] `e2e/`: testy w Foundry z folderów tymczasowych, `00-swiat.mjs`, instrukcja. W Foundry jeszcze nieuruchomione po przeniesieniu.
2. [ ] Dokumenty: `docs/STAN.md`, `docs/DECYZJE.md`, usunięcie zamkniętych list, komentarze w kodzie.
3. [ ] `CLAUDE.md` wystarczający bez prywatnych zasad.
4. [ ] `README.md`, `package.json`, `tools/deploy-local.mjs`.
5. [ ] Pamięć Claude, przegląd, próba nowej osoby, próba w Foundry.

## Szkice do kroku 2
- `DECYZJE.szkic.md` i `STAN.szkic.md` w tym folderze: do `docs/` trafią razem z usunięciem starych planów. Porównane z kodem;
  zdania bez potwierdzenia w kodzie ani w dokumentach usunięte.
- Przed przeniesieniem przeczytać od nowa `docs/PLAN.md` („Do zrobienia”), `docs/DO-DECYZJI.md` i `docs/WATPLIWOSCI-NA-RANO.md`,
  bo inne sesje mogły je zmienić.
- Do poprawienia przy okazji: `docs/POSTEPY.md` pisze, że Eksperyment „wróci jako zdolność typu” (już jest: Magia
  Eksperymentalna), to samo komentarz na początku `module/walka/magia.mjs`.
