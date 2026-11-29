import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import {
  check,
  describe,
  generate,
  mistakes,
  reason,
  show,
  solution,
  wrong,
  type FormulaAnswer,
  type SpreadsheetProps as Props,
} from "./FormelAufgabe.ts";
import formeln from "../formeln/formeln.yaml?raw";
import bezuege from "../formeln/bezuege.yaml?raw";
import funktionen from "../funktionen/funktionen-verschachteln.yaml?raw";
import texte from "../data/texte.yaml?raw";

// Eigenschaftstest mit den Übungen der Seiten selbst: Lösung richtig, typische Fehler falsch mit Grund, und jeder
// angenommene Entwurf rechnet in jedem Blatt wie die Musterformel. Dazu die Beispiele der Blöcke.

type Roh = Record<string, unknown>;
const aufloesen = (x: unknown, lang: string): unknown => {
  if (Array.isArray(x)) return x.map((y) => aufloesen(y, lang));
  if (x && typeof x === "object") {
    const k = Object.keys(x);
    if (k.length > 0 && k.every((s) => s === "de" || s === "en")) return (x as Roh)[lang];
    return Object.fromEntries(Object.entries(x).map(([a, b]) => [a, aufloesen(b, lang)]));
  }
  return x;
};
interface Block {
  id: string;
  props: Roh;
  examples: {
    accepted: { seed: number; answer: FormulaAnswer }[];
    rejected: { seed: number; answer: FormulaAnswer }[];
  };
}
const bloecke = (raw: string): Block[] => {
  const out: Block[] = [];
  const geh = (x: unknown) => {
    if (Array.isArray(x)) x.forEach(geh);
    else if (x && typeof x === "object") {
      if ((x as Roh)["component"] === "FormelAufgabe") out.push(x as unknown as Block);
      Object.values(x).forEach(geh);
    }
  };
  geh(parse(raw));
  return out;
};
const BLOECKE = [formeln, bezuege, funktionen].flatMap(bloecke);
const props = (b: Block, lang: string) =>
  ({ ...(aufloesen(b.props, lang) as Roh), texts: aufloesen(parse(texte), lang) }) as unknown as Props;

/** Entwürfe: die Bezüge der Musterformel mit und ohne $, feste Zahlen, Rechenzeichen. */
function entwuerfe(muster: string, lang: string): string[] {
  const refs = [...new Set(muster.match(/\$?[A-Z]\$?\d+/g) ?? [])].map((r) => r.replace(/\$/g, ""));
  const varianten = (r: string) => [r, `$${r[0]}$${r.slice(1)}`, `${r[0]}$${r.slice(1)}`, `$${r}`];
  const teile = refs.flatMap(varianten).concat(["2", lang === "de" ? "0,1" : "0.1", "10"]);
  const out: string[] = [];
  for (const a of teile) for (const b of teile) for (const op of ["*", "+", "/", "-"]) out.push(`=${a}${op}${b}`);
  return out;
}

test("die Seiten haben drei Übungen mit Formeln", () => {
  expect(BLOECKE.map((b) => b.id)).toEqual(["einnahmen-formel", "anteil-formel", "funktion-schreiben"]);
});

for (const block of BLOECKE)
  for (const lang of ["de", "en"]) {
    const p = props(block, lang);
    test(`${block.id} (${lang}): Lösung richtig, typische Fehler falsch, mit Grund`, () => {
      for (let seed = 1; seed <= 50; seed++) {
        const task = generate(seed, p);
        expect(check(task, solution(task))).toBe(true);
        expect(check(task, { formula: show(solution(task), task, p, lang), lang })).toBe(true);
        expect(check(task, wrong(task))).toBe(false);
        for (const m of mistakes(task))
          if (m) {
            expect(check(task, m)).toBe(false);
            expect(reason(task, m, p, lang)).toBeTruthy();
          }
        expect(describe(task, p, lang).task).toContain(task.target);
      }
    });
    test(`${block.id} (${lang}): jeder angenommene Entwurf rechnet wie die Musterformel`, () => {
      for (let seed = 1; seed <= p.tasks.length; seed++) {
        const task = generate(seed, p);
        const muster = solution(task).formula;
        let angenommen = 0;
        for (const formula of entwuerfe(muster, lang)) {
          const answer = { formula, lang };
          if (check(task, answer)) {
            angenommen++;
            // angenommen heißt: dieselben Bezüge wie die Musterformel, nur anders geschrieben oder getauscht
            expect(
              formula
                .replace(/\$/g, "")
                .match(/[A-Z]\d+/g)
                ?.sort(),
            ).toEqual(
              muster
                .replace(/\$/g, "")
                .match(/[A-Z]\d+/g)
                ?.sort(),
            );
          } else expect(reason(task, answer, p, lang)).toBeTruthy();
        }
        if (!/SUM|AVERAGE|IF/.test(muster)) expect(angenommen).toBeGreaterThan(0);
      }
    });
  }

test("die Beispiele der Blöcke", () => {
  for (const block of BLOECKE) {
    const p = props(block, "de");
    for (const e of block.examples.accepted) expect(check(generate(e.seed, p), e.answer)).toBe(true);
    for (const e of block.examples.rejected) expect(check(generate(e.seed, p), e.answer)).toBe(false);
  }
});

test("Rückmeldungen wie vorher, mit den eigenen Texten der App", () => {
  const [, bez] = BLOECKE;
  if (!bez) throw new Error("anteil-formel fehlt");
  const p = props(bez, "de");
  const task = generate(1, p);
  const sag = (formula: string) => reason(task, { formula, lang: "de" }, p, "de") ?? "";
  expect(sag("=B2*B7")).toContain("B7");
  expect(sag("=B2*0,1")).toContain("Zahlen hier");
  expect(sag("=34")).toContain("festen Zahlen");
  expect(sag("B2*$B$7")).toContain("=");
  expect(sag("=B2*$A$7")).toContain("#WERT!");
  expect(sag("=$B$2*$B$7")).toContain("mitwandern");
  expect(sag("=B2+WAHR")).toContain("unser Blatt");
});
