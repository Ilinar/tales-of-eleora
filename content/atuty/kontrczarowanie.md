---
typ: cecha
nazwa: Kontrczarowanie
img: icons/svg/daze.svg
rodzaj: magiczna
koszt: 20
wymagania: "Archetyp: Mag"
# Kara dla przeciwnika: 1 kość mniej w teście Magii za każdy sukces, do końca bieżącej tury.
czasowy:
  koniec: turaBiezaca
  tury: 1
  efekty:
    - pula: magia
      wartosc: -1
      rosnie: true
---
> **Kontrczarowanie** (reakcja)
> Tej reakcji możesz użyć w odpowiedzi na akcję Inkantacji przeciwnika w zasięgu twojego wzroku – wykonaj test Magii; za każdy sukces w tym teście przeciwnik otrzymuje karę jednej kostki w swoim teście Magii.

*W Foundry: „Kontrczarowanie” na liście reakcji otwiera okno testu Magii z pulą Mocy i zużywa Reakcję. Na karcie w czacie zaznacz przeciwnika i kliknij „Nałóż”: dostaje 1 kość kary w testach Magii za każdy sukces, do końca bieżącej tury (przeciw Własnemu Językowi 1 kość za 2 sukcesy). Kara działa w oknie, które przeciwnik otworzy po jej nałożeniu, więc niech poczeka z rzutem.*
