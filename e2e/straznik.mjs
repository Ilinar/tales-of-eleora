// Runs test suites one after another and kills a suite that hangs.
// Usage: node straznik.mjs "<log>::<file> [args...]" ...
//   e.g. node straznik.mjs "106::106-zdolnosci.mjs" "107b::107-magia.mjs kompendia|Zakończ"
// Env: CISZA (s, default 120) – no output for that long = hang; PO_CRASHU (s, default 60) – after "CRASH" line.
import { spawn } from "node:child_process";
import fs from "node:fs";

const CISZA = (+process.env.CISZA || 120) * 1000;
const PO_CRASHU = (+process.env.PO_CRASHU || 60) * 1000;
const OUT = new URL("./out/", import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const czas = () => new Date().toTimeString().slice(0, 8);

for (const zadanie of process.argv.slice(2)) {
  const [log, polecenie] = zadanie.split("::");
  const [plik, ...arg] = polecenie.split(" ");
  const args = arg.length ? [arg.join(" ")] : [];
  const strumien = fs.createWriteStream(new URL(`${log}.log`, OUT));
  console.log(`=== ${log} start ${czas()}`);
  const wynik = await new Promise(resolve => {
    const p = spawn(process.execPath, [plik, ...args], { cwd: new URL(".", import.meta.url), env: process.env });
    let ostatnio = Date.now(), crash = 0, powod = "";
    const zapisz = d => { ostatnio = Date.now(); strumien.write(d); if (/!!! CRASH/.test(d)) crash ||= Date.now(); };
    p.stdout.on("data", zapisz); p.stderr.on("data", zapisz);
    const t = setInterval(() => {
      const teraz = Date.now();
      if (teraz - ostatnio > CISZA) powod = `brak wyników przez ${CISZA / 1000} s`;
      else if (crash && teraz - crash > PO_CRASHU && ostatnio - crash < 5000) powod = `przeglądarka padła i zestaw nie ruszył przez ${PO_CRASHU / 1000} s`;
      if (powod) { clearInterval(t); strumien.write(`\n!!! ZAWIESZONY: ${powod}\n`); p.kill(); }
      if (crash && ostatnio - crash >= 5000) crash = 0; // suite recovered after crash
    }, 5000);
    p.on("exit", kod => { clearInterval(t); resolve({ kod, powod }); });
  });
  strumien.end();
  const tekst = fs.readFileSync(new URL(`${log}.log`, OUT), "utf8");
  const suma = tekst.match(/^\d+\/\d+ OK$/m)?.[0] ?? "bez podsumowania";
  console.log(`=== ${log} koniec ${czas()} kod ${wynik.kod} ${wynik.powod ? "ZAWIESZONY: " + wynik.powod : ""} — ${suma}`);
  for (const l of tekst.split("\n").filter(l => /^✘/.test(l))) console.log("   " + l.slice(0, 300));
}
