import { expect, test } from "vite-plus/test";
import { arrowText, cellView, operationView } from "@lernapps/app-templates/explainer/components/spreadsheet";

// Die Kasse der Seite funktionen/datenflussdiagramm, wie Datenfluss.vue (der Baustein SpreadsheetFlow) sie zeigt.
const kasse = [
  { cell: "B2", value: 2.5 },
  { cell: "C2", value: 42 },
  { cell: "B3", value: 1.5 },
  { cell: "C3", value: 62 },
  { cell: "D2", formula: "=B2*C2" },
  { cell: "D3", formula: "=B3*C3" },
  { cell: "D4", formula: "=D2+D3" },
];

test("Sicht je Zelle: Werte oben, Formeln darunter, Pfeile von der Quelle zum Ziel", () => {
  const view = cellView(kasse, "de", [{ cell: "B2", text: "Preis Waffel" }]);
  const y = (id: string) => view.boxes.find((b) => b.id === id)?.y ?? -1;
  expect(y("B2")).toBe(y("C3"));
  expect(y("D2")).toBeGreaterThan(y("B2"));
  expect(y("D4")).toBeGreaterThan(y("D2"));
  expect(view.arrows).toContainEqual({ from: "B2", to: "D2" });
  expect(view.arrows).toContainEqual({ from: "D3", to: "D4" });
  expect(view.boxes.find((b) => b.id === "B2")?.line2).toBe("Preis Waffel");
  expect(arrowText(view).join(" | ")).toContain("→");
});

test("Sicht je Rechenschritt: die verschachtelte Formel aus D7, das Ergebnis unten", () => {
  const cells = [
    { cell: "D2", value: 215 },
    { cell: "D3", value: 93 },
    { cell: "D4", value: 70 },
    { cell: "D5", value: 45 },
    { cell: "D7", formulaText: '=IF(SUM(D2:D5)>=300, "Ziel erreicht", "weiter")' },
  ];
  const view = operationView(cells, "de", "D7", "Ergebnis");
  const titles = view.boxes.map((b) => b.title);
  expect(titles).toContain("SUMME");
  expect(titles).toContain("WENN");
  const result = view.boxes.find((b) => b.id === "=");
  expect(result?.line3).toBe("Ziel erreicht");
  expect(Math.max(...view.boxes.map((b) => b.y))).toBe(result?.y);
});
