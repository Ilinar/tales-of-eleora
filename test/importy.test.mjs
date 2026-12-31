// Pliki, które działają tylko w Foundry, nie ładują się w testach. Tu sprawdzamy chociaż, czy importują to, co wołają
// z module/rules, i czy importowana nazwa istnieje.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MODUL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "module");
const pliki = fs.readdirSync(MODUL, { recursive: true }).filter(p => p.endsWith(".mjs")).map(p => path.join(MODUL, p));
const kod = new Map(pliki.map(p => [p, fs.readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")]));
const eksporty = p => new Set([...kod.get(p).matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([\w$]+)/g)].map(m => m[1])
  .concat([...kod.get(p).matchAll(/export\s*\{([^}]*)\}/g)].flatMap(m => m[1].split(",").map(x => x.trim().split(/\s+as\s+/).at(-1)).filter(Boolean))));

test("importowane nazwy istnieją w pliku, z którego pochodzą", () => {
  for (const [p, k] of kod) for (const m of k.matchAll(/import\s*\{([^}]*)\}\s*from\s*"(\.[^"]+)"/g)) {
    const z = path.resolve(path.dirname(p), m[2]);
    if (!kod.has(z) || /export\s*\*/.test(kod.get(z))) continue;
    for (const n of m[1].split(",").map(x => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) assert.ok(eksporty(z).has(n), `${path.relative(MODUL, p)}: ${n} z ${m[2]}`);
  }
});

test("wywołana funkcja z module/rules jest zaimportowana albo zdefiniowana w pliku", () => {
  const nazwy = new Set(pliki.filter(p => path.dirname(p) === path.join(MODUL, "rules")).flatMap(p => [...eksporty(p)]));
  const braki = [];
  for (const [p, k] of kod) for (const n of new Set([...k.matchAll(/(?<![.\w$#])([a-z][\w$]*)\s*\(/g)].map(m => m[1]))) {
    if (!nazwy.has(n)) continue;
    // Poza samym wywołaniem nazwa musi się gdzieś pojawić jako import, definicja albo parametr.
    const inne = k.replace(new RegExp(`(?<!function\\s)(?<![\\w$])${n.replace("$", "\\$")}\\s*\\(`, "g"), "(");
    if (!new RegExp(`(?<![.\\w$])${n.replace("$", "\\$")}(?![\\w$])`).test(inne)) braki.push(`${path.relative(MODUL, p)}: ${n}`);
  }
  assert.deepEqual(braki, []);
});
