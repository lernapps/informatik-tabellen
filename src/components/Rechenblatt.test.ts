import { expect, test } from "vite-plus/test";
import {
  asText,
  build,
  evaluator,
  formulaContent,
  offset,
  parse,
  shift,
  type Sheet,
} from "@lernapps/app-templates/explainer/components/spreadsheet-formula";

// Was Rechenblatt.vue (der Baustein Spreadsheet) beim Knopf „kopieren“ auf der Seite formeln/bezuege tut: die Formel
// der Quelle in die Zielzellen, die Bezüge verschoben.
function kopiert(formula: string, from: string, to: string[], lang: string): Sheet {
  const sheet = build(
    [
      { cell: "B1", value: 2.5 },
      { cell: "B2", text: "verkauft" },
      { cell: "B3", value: 18 },
      { cell: "B4", value: 25 },
      { cell: "C3", formula },
    ],
    lang,
  );
  const parsed = parse(formula, "en");
  if (!parsed.ok) throw new Error(formula);
  for (const cell of to) {
    const [dc, dr] = offset(from, cell);
    sheet[cell] = formulaContent(shift(parsed.node, dc, dr), lang);
  }
  return sheet;
}
const formel = (sheet: Sheet, cell: string) => {
  const c = sheet[cell];
  return c?.kind === "formula" ? c.text : "";
};

test("Selins Formel ohne $ liest nach dem Kopieren aus dem Text in B2", () => {
  const sheet = kopiert("=B3*B1", "C3", ["C4"], "de");
  expect(formel(sheet, "C4")).toBe("=B4*B2");
  expect(asText(evaluator(sheet, "de").value("C4"), "de")).toBe("#WERT!");
});

test("mit $B$1 bleibt der Preis fest, in beiden Schreibweisen", () => {
  const de = kopiert("=B3*$B$1", "C3", ["C4"], "de");
  expect(formel(de, "C4")).toBe("=B4*$B$1");
  expect(asText(evaluator(de, "de").value("C4"), "de")).toBe("62,5");
  const en = kopiert("=B3*$B$1", "C3", ["C4"], "en");
  expect(asText(evaluator(en, "en").value("C4"), "en")).toBe("62.5");
});

test("deutsche Namen, ; und Dezimalkomma auf der deutschen Seite", () => {
  const sheet = build(
    [
      { cell: "D2", value: 215 },
      { cell: "D3", value: 93 },
      { cell: "D7", formulaText: '=IF(SUM(D2:D3)>=300, "Ziel erreicht", "weiter")' },
    ],
    "de",
  );
  expect(formel(sheet, "D7")).toBe('=WENN(SUMME(D2:D3)>=300;"Ziel erreicht";"weiter")');
  expect(asText(evaluator(sheet, "de").value("D7"), "de")).toBe("Ziel erreicht");
});
