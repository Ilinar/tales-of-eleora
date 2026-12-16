/** Rzut pulą k6. Sukces to 4–6 (formuła Foundry `Nd6cs>=4`). */

/**
 * @param {number} kosci
 * @param {number} [prog=4]  najniższy wynik liczony jako sukces
 * @returns {Promise<{roll: Roll|null, wyniki: number[]}>}
 */
export async function rzucPula(kosci, prog = 4) {
  const n = Math.max(0, Math.floor(kosci));
  if (n === 0) return { roll: null, wyniki: [] };
  const roll = await new Roll(`${n}d6cs>=${prog}`).evaluate();
  const wyniki = roll.dice[0].results.map(r => r.result);
  return { roll, wyniki };
}
