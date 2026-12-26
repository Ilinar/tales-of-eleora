/** Dokument żetonu: numery przeciwników bez powtórzeń na scenie (rules/numery.mjs). */
import { numerujNazwy } from "../rules/numery.mjs";

export class EleoraToken extends foundry.documents.TokenDocument {
  /**
   * Nowe żetony niepowiązane z numeracją (BN-i i bestie) dostają numer wolny wśród żetonów sceny. Działa na całej grupie,
   * więc kilka żetonów wklejonych naraz też ma różne numery. Cofnięcie usunięcia przywraca żeton z jego nazwą.
   */
  static async _preCreateOperation(documents, operation, user) {
    if ((await super._preCreateOperation(documents, operation, user)) === false) return false;
    if (operation.isUndo) return;
    const numerowane = documents.filter(t => !t.actorLink && t.baseActor?.prototypeToken.appendNumber);
    const nazwy = numerujNazwy((operation.parent?.tokens ?? []).map(t => t.name), numerowane.map(t => t.name));
    numerowane.forEach((t, i) => { if (t.name !== nazwy[i]) t.updateSource({ name: nazwy[i] }); });
  }
}
