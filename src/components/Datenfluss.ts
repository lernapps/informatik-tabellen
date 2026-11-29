// Logik von Datenfluss.vue: aus denselben Zellen wie im Rechenblatt zwei Sichten auf einen Datenfluss.
// Sicht je Zelle: ein Kasten je Zelle, Pfeile von jeder Zelle, aus der eine Formel liest, zur Formelzelle.
// Sicht je Operation: die Formel einer Zelle aufgeklappt, ein Kasten je Rechenschritt (Operator oder Funktion),
// Pfeile von den Werten und Zellen zum Schritt, der sie braucht.
import {
  alsText,
  baue,
  bezugText,
  formelInhalt,
  NAMEN,
  quellen,
  rechner,
  type Blatt,
  type Knoten,
  type Lang,
  type ZelleDef,
} from "./Formel.ts";

export type Kasten = {
  id: string;
  x: number;
  y: number;
  w: number;
  titel: string;
  zeile2: string;
  zeile3: string;
  art: string;
};
export type Linie = { von: string; nach: string };
export type Bild = { kaesten: Kasten[]; linien: Linie[]; breite: number; hoehe: number };

export const BREITE = 76;
export const HOEHE = 54;
const LUECKE_X = 10;
const LUECKE_Y = 34;

/** Die Ebene jeder Zelle: 0 für feste Werte, sonst eins mehr als die höchste Quelle. */
function ebenen(blatt: Blatt, zellen: string[]): Map<string, number> {
  const e = new Map<string, number>();
  const ebene = (z: string, tiefe = 0): number => {
    const schon = e.get(z);
    if (schon !== undefined) return schon;
    const c = blatt[z];
    if (tiefe > 50 || c?.art !== "formel" || !c.g.ok) {
      e.set(z, 0);
      return 0;
    }
    const q = quellen(c.g.baum).filter((x) => zellen.includes(x));
    const n = q.length ? Math.max(...q.map((x) => ebene(x, tiefe + 1))) + 1 : 1;
    e.set(z, n);
    return n;
  };
  for (const z of zellen) ebene(z);
  return e;
}

/** Ebenen nebeneinander anordnen, jede Ebene mittig. */
function anordnen(reihen: string[][]): { pos: Map<string, { x: number; y: number }>; breite: number; hoehe: number } {
  const breite = Math.max(1, ...reihen.map((r) => r.length)) * (BREITE + LUECKE_X) - LUECKE_X;
  const pos = new Map<string, { x: number; y: number }>();
  reihen.forEach((r, i) => {
    const w = r.length * (BREITE + LUECKE_X) - LUECKE_X;
    r.forEach((z, j) => pos.set(z, { x: (breite - w) / 2 + j * (BREITE + LUECKE_X), y: i * (HOEHE + LUECKE_Y) }));
  });
  return { pos, breite, hoehe: reihen.length * (HOEHE + LUECKE_Y) - LUECKE_Y };
}

/** Sicht je Zelle. `zeigen` wählt die Zellen; ohne sie alle Zellen mit Zahl, Wahrheitswert oder Formel. */
export function zellSicht(
  defs: readonly ZelleDef[],
  lang: Lang,
  namen: readonly { z: string; text: string }[],
  zeigen?: readonly string[],
): Bild {
  const blatt = baue(defs, lang);
  const r = rechner(blatt, lang);
  const zellen = (zeigen ?? defs.filter((d) => d.t === undefined).map((d) => d.z)).map((z) => z.toUpperCase());
  const e = ebenen(blatt, zellen);
  const reihen: string[][] = [];
  for (const z of zellen) (reihen[e.get(z) ?? 0] ??= []).push(z);
  const { pos, breite, hoehe } = anordnen(reihen.filter((x) => x !== undefined));
  const kaesten = zellen.map((z) => {
    const c = blatt[z];
    const p = pos.get(z) ?? { x: 0, y: 0 };
    return {
      id: z,
      x: p.x,
      y: p.y,
      w: BREITE,
      titel: z,
      zeile2: namen.find((n) => n.z.toUpperCase() === z)?.text ?? "",
      zeile3: c?.art === "formel" && c.text.length <= 13 ? c.text : alsText(r.wert(z), lang),
      art: c?.art === "formel" ? "formel" : "wert",
    };
  });
  const linien = zellen.flatMap((z) => {
    const c = blatt[z];
    if (c?.art !== "formel" || !c.g.ok) return [];
    return quellen(c.g.baum)
      .filter((q) => zellen.includes(q))
      .map((q) => ({ von: q, nach: z }));
  });
  return { kaesten, linien, breite, hoehe };
}

/** Der Name eines Rechenschritts: das Rechenzeichen oder der Name der Funktion in der Sprache der Seite. */
function schritt(k: Knoten, lang: Lang): string {
  if (k.k === "op") return k.op;
  if (k.k === "fn") return NAMEN[lang][k.name];
  if (k.k === "minus") return "−";
  return "";
}

/** Sicht je Operation: die Formel der Zelle `z` als Baum, Blätter oben, das Ergebnis unten. */
export function operationsSicht(defs: readonly ZelleDef[], lang: Lang, z: string, ergebnis: string): Bild {
  const blatt = baue(defs, lang);
  const c = blatt[z.toUpperCase()];
  if (c?.art !== "formel" || !c.g.ok) return { kaesten: [], linien: [], breite: 0, hoehe: 0 };
  const wert = (k: Knoten) => {
    const b: Blatt = { ...blatt, "#": formelInhalt(k, lang) };
    return alsText(rechner(b, lang).wert("#"), lang);
  };
  type Teil = { id: string; k: Knoten; kinder: Teil[]; hoehe: number };
  let n = 0;
  const baum = (k: Knoten): Teil => {
    if (k.k === "klammer") return baum(k.x);
    const kinder =
      k.k === "op" ? [baum(k.a), baum(k.b)] : k.k === "fn" ? k.args.map(baum) : k.k === "minus" ? [baum(k.x)] : [];
    return { id: "t" + n++, k, kinder, hoehe: kinder.length ? Math.max(...kinder.map((x) => x.hoehe)) + 1 : 0 };
  };
  const wurzel = baum(c.g.baum);
  const reihen: string[][] = [];
  const alle: Teil[] = [];
  const sammle = (t: Teil) => {
    t.kinder.forEach(sammle);
    alle.push(t);
  };
  sammle(wurzel);
  // Blätter in die oberste Reihe, jeder Schritt eine Reihe unter seinem höchsten Kind
  const reihe = new Map<string, number>();
  const setze = (t: Teil, r: number) => {
    reihe.set(t.id, r);
    for (const k of t.kinder) setze(k, k.kinder.length ? k.hoehe : r - 1);
  };
  setze(wurzel, wurzel.hoehe);
  const blaetter: Teil[] = [];
  const blattweise = (t: Teil) => (t.kinder.length ? t.kinder.forEach(blattweise) : blaetter.push(t));
  blattweise(wurzel);
  // in jeder Reihe in der Reihenfolge der Formel, von links nach rechts
  const rang = (t: Teil): number => (t.kinder.length ? Math.min(...t.kinder.map(rang)) : blaetter.indexOf(t));
  for (const t of [...alle].sort((a, b) => rang(a) - rang(b))) (reihen[reihe.get(t.id) ?? 0] ??= []).push(t.id);
  reihen.push(["="]);
  const { pos, breite, hoehe } = anordnen(reihen.map((r) => r ?? []));
  const r = rechner(blatt, lang);
  const bereichWerte = (k: Knoten) =>
    quellen(k)
      .map((q) => alsText(r.wert(q), lang))
      .join(" ");
  const text = (k: Knoten) =>
    k.k === "ref" ? bezugText(k.r) : k.k === "bereich" ? bezugText(k.a) + ":" + bezugText(k.b) : wert(k);
  const kaesten: Kasten[] = alle.map((t) => {
    const p = pos.get(t.id) ?? { x: 0, y: 0 };
    const blatt_ = t.kinder.length === 0;
    return {
      id: t.id,
      x: p.x,
      y: p.y,
      w: BREITE,
      titel: blatt_ ? text(t.k) : schritt(t.k, lang),
      zeile2: "",
      zeile3: t.k.k === "bereich" ? bereichWerte(t.k) : blatt_ && t.k.k === "ref" ? wert(t.k) : blatt_ ? "" : wert(t.k),
      art: blatt_ ? (t.k.k === "ref" || t.k.k === "bereich" ? "zelle" : "wert") : "schritt",
    };
  });
  const p = pos.get("=") ?? { x: 0, y: 0 };
  kaesten.push({
    id: "=",
    x: p.x,
    y: p.y,
    w: BREITE,
    titel: z.toUpperCase(),
    zeile2: ergebnis,
    zeile3: wert(wurzel.k),
    art: "formel",
  });
  const linien = alle.flatMap((t) => t.kinder.map((k) => ({ von: k.id, nach: t.id })));
  linien.push({ von: wurzel.id, nach: "=" });
  return { kaesten, linien, breite, hoehe };
}

/** Die Pfeile als Text, für Screenreader: „B2, C2 → D2“. */
export function pfeilText(bild: Bild): string[] {
  const ziele = [...new Set(bild.linien.map((l) => l.nach))];
  const name = (id: string) => {
    const k = bild.kaesten.find((x) => x.id === id);
    return k ? `${k.titel}${k.zeile3 && k.art === "schritt" ? " (" + k.zeile3 + ")" : ""}` : id;
  };
  return ziele.map(
    (z) =>
      `${bild.linien
        .filter((l) => l.nach === z)
        .map((l) => name(l.von))
        .join(", ")} → ${name(z)}`,
  );
}
