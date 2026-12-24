import { test } from "node:test";
import assert from "node:assert/strict";
import { markdown } from "../tools/markdown.mjs";

test("markdown: nagłówek tuż nad listą numerowaną (tabela ran)", () => {
  assert.equal(
    markdown("#### Nogi\n1. Zwichnięcie.\n2. **Złamanie**."),
    "<h5>Nogi</h5>\n<ol><li>Zwichnięcie.</li><li><strong>Złamanie</strong>.</li></ol>"
  );
});

test("markdown: nagłówek tuż nad akapitem i sam nagłówek", () => {
  assert.equal(markdown("## Tytuł\nTekst."), "<h3>Tytuł</h3>\n<p>Tekst.</p>");
  assert.equal(markdown("### Sam"), "<h4>Sam</h4>");
});

test("markdown: lista punktowana i akapit bez zmian", () => {
  assert.equal(markdown("- a\n- b\n\nTekst\ndalej"), "<ul><li>a</li><li>b</li></ul>\n<p>Tekst<br>dalej</p>");
});
