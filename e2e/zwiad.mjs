import { przegladarka, zaloguj } from "./pom.mjs";
const b = await przegladarka(), p = await zaloguj(b, "Gamemaster");
const kod = process.argv[2];
console.log(JSON.stringify(await p.evaluate(new Function(`return (async () => { ${kod} })()`)), null, 1));
await b.close(); process.exit(0);
