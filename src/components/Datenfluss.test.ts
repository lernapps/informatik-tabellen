import { expect, test } from "vite-plus/test";
import type { ZelleDef } from "./Formel.ts";
import { operationsSicht, pfeilText, zellSicht } from "./Datenfluss.ts";

const kasse: ZelleDef[] = [
  { z: "A2", t: "Waffeln" },
  { z: "B2", w: 2.5 },
  { z: "C2", w: 40 },
  { z: "D2", f: "=B2*C2" },
  { z: "B3", w: 1.5 },
  { z: "C3", w: 62 },
  { z: "D3", f: "=B3*C3" },
  { z: "D4", f: "=D2+D3" },
];

test("Sicht je Zelle: Werte oben, Formeln darunter, Pfeile von der Quelle zum Ziel", () => {
  const b = zellSicht(kasse, "de", [{ z: "B2", text: "Preis" }]);
  expect(b.kaesten.map((k) => k.id)).toEqual(["B2", "C2", "D2", "B3", "C3", "D3", "D4"]);
  const y = (id: string) => b.kaesten.find((k) => k.id === id)?.y ?? -1;
  expect(y("B2")).toBe(y("C3"));
  expect(y("D2")).toBeGreaterThan(y("B2"));
  expect(y("D4")).toBeGreaterThan(y("D2"));
  expect(b.linien).toContainEqual({ von: "B2", nach: "D2" });
  expect(b.linien).toContainEqual({ von: "D3", nach: "D4" });
  expect(b.linien).not.toContainEqual({ von: "D2", nach: "B2" });
  expect(b.kaesten.find((k) => k.id === "B2")?.zeile2).toBe("Preis");
  expect(b.kaesten.find((k) => k.id === "D4")?.zeile3).toBe("=D2+D3");
  expect(pfeilText(b)).toContain("B2, C2 → D2");
});

test("Sicht je Rechenschritt: SUMME, Vergleich und WENN von innen nach außen", () => {
  const zellen: ZelleDef[] = [
    { z: "D2", w: 100 },
    { z: "D3", w: 93 },
    { z: "D4", w: 120 },
    { z: "D6", ft: '=WENN(SUMME(D2:D4)>=300;"Ziel";"weiter")' },
  ];
  const b = operationsSicht(zellen, "de", "D6", "Ergebnis");
  const titel = b.kaesten.map((k) => k.titel);
  expect(titel).toContain("SUMME");
  expect(titel).toContain(">=");
  expect(titel).toContain("WENN");
  const summe = b.kaesten.find((k) => k.titel === "SUMME");
  const vergleich = b.kaesten.find((k) => k.titel === ">=");
  const wenn = b.kaesten.find((k) => k.titel === "WENN");
  expect(summe?.zeile3).toBe("313");
  expect(vergleich?.zeile3).toBe("WAHR");
  expect(wenn?.zeile3).toBe("Ziel");
  expect((summe?.y ?? 0) < (vergleich?.y ?? 0)).toBe(true);
  expect((vergleich?.y ?? 0) < (wenn?.y ?? 0)).toBe(true);
  expect(b.kaesten.at(-1)).toMatchObject({ titel: "D6", zeile2: "Ergebnis", zeile3: "Ziel" });
  expect(operationsSicht(zellen, "de", "D2", "").kaesten).toEqual([]);
});
