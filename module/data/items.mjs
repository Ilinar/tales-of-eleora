/** Modele danych przedmiotów: broń, pancerz, tarcza, przedmiot, cecha. */
import { penetracjaBroni } from "../rules/obrazenia.mjs";
import { RODZAJE_BRONI } from "../config.mjs";

const f = foundry.data.fields;
const liczba = (initial = 0, opcje = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...opcje });
const ulamek = (initial = 0) => new f.NumberField({ required: true, nullable: false, initial, min: 0 });
const tekst = (initial = "") => new f.StringField({ required: true, blank: true, initial });
const html = () => new f.HTMLField({ required: true, blank: true, initial: "" });

/** Wspólne pola ekwipunku. */
const ekwipunek = () => ({ opis: html(), cena: tekst(), ciezar: ulamek(0) });

export class BronData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      kategoria: tekst("lekka"),                // lekka | ciezka | dystansowa (grupa z listy broni)
      umiejetnosc: tekst("bronLekka"),          // klucz z UMIEJETNOSCI albo „” (sam atrybut)
      atrybut: tekst("zrecznosc"),              // klucz z ATRYBUTY
      obrazenia: liczba(1, { min: 0 }),
      typ: tekst("fizyczne"),
      drugiTyp: tekst(""),                      // „” = brak
      drugieObrazenia: liczba(0, { min: 0 }),
      rodzaje: new f.ArrayField(new f.StringField({ required: true, blank: false })),
      progStanu: liczba(0, { min: 0 }),         // 0 = próg domyślny rodzaju (4)
      zasieg: tekst("1"),
      amunicja: liczba(0, { min: 0 }),          // 0 = broń bez amunicji
      modStaly: liczba(),
      modyfikatory: new f.ArrayField(new f.SchemaField({ nazwa: tekst(), wartosc: liczba() })),
      reakcje: tekst(),                         // opis reakcji broni (Potężny Atak, Precyzja…)
      improwizowana: new f.BooleanField({ initial: false })
    };
  }

  prepareDerivedData() {
    this.penetracja = penetracjaBroni(this.rodzaje);
    this.bezParowania = this.rodzaje.some(r => RODZAJE_BRONI[r]?.bezParowania);
  }
}

export class PancerzData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      obrona: liczba(0), pancerz: liczba(0), odpornosc: liczba(0),
      zalozony: new f.BooleanField({ initial: true })
    };
  }
}

export class TarczaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      zaslona: liczba(0), parowanie: liczba(0),
      uzywana: new f.BooleanField({ initial: true })
    };
  }
}

export class PrzedmiotData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...ekwipunek(),
      miejsce: tekst("podreczny"),              // podreczny | schowek | ubior | ozdoba
      ilosc: liczba(1, { min: 0 }),
      splendor: liczba(0)
    };
  }
}

/**
 * Cecha, zdolność albo atut. `efekty` to punkty zaczepienia (rules/atuty.mjs, config.EFEKTY_ATUTOW);
 * `aktywna: false` wyłącza wszystkie efekty atutu bez usuwania go z karty.
 */
export class CechaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      opis: html(), rodzaj: tekst("pozytywna"),
      koszt: liczba(0), wymagania: tekst(),
      aktywna: new f.BooleanField({ initial: true }),
      efekty: new f.ArrayField(new f.SchemaField({
        rodzaj: tekst("pula"), cel: tekst("atak"), wartosc: liczba(1),
        naPoziom: tekst(), typ: tekst(), zawsze: new f.BooleanField({ initial: true }),
        nazwa: tekst(), opis: tekst()
      }))
    };
  }
}
