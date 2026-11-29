<script setup lang="ts">
// Datenflussdiagramm aus denselben Formeln wie das Rechenblatt: ein Kasten je Zelle, Pfeile von der Quelle zum Ziel.
// Mit `aufklappen` zeigt ein zweites Bild die Formel einer Zelle als Kästen je Rechenschritt. Nur Anzeige.
import { computed, useId } from "vue";
import { BREITE, HOEHE, operationsSicht, pfeilText, zellSicht, type Bild } from "./Datenfluss.ts";
import { sprache as zuSprache } from "./FormelAufgabe.ts";

const props = defineProps<{
  /** Die Sprache der Seite: de oder en. */
  sprache: string;
  zellen: {
    /** @verbatim */
    z: string;
    w?: number;
    t?: string;
    b?: boolean;
    /** @verbatim */
    f?: string;
    ft?: string;
  }[];
  /** Kurze Namen der Zellen für die Kästen. */
  namen: {
    /** @verbatim */
    z: string;
    text: string;
  }[];
  /** Welche Zellen das Bild zeigt. @verbatim */
  zeigen?: string[];
  /** Die Zelle, deren Formel als Rechenschritte aufgeklappt wird. @verbatim */
  aufklappen?: string;
  /** Name des Bilds je Zelle, für Screenreader und als Unterschrift. */
  name: string;
  /** Name des Bilds je Rechenschritt. */
  nameSchritte?: string;
  /** Das Wort im Ergebnis-Kasten der aufgeklappten Formel. */
  ergebnis?: string;
}>();

const lang = computed(() => zuSprache(props.sprache));
const id = "fluss-" + useId();
const bilder = computed(() => {
  const out: { bild: Bild; name: string }[] = [
    { bild: zellSicht(props.zellen, lang.value, props.namen, props.zeigen), name: props.name },
  ];
  if (props.aufklappen)
    out.push({
      bild: operationsSicht(props.zellen, lang.value, props.aufklappen, props.ergebnis ?? ""),
      name: props.nameSchritte ?? "",
    });
  return out;
});

const lage = (b: Bild, kid: string) => b.kaesten.find((k) => k.id === kid);
function pfad(b: Bild, von: string, nach: string): string {
  const a = lage(b, von);
  const z = lage(b, nach);
  if (!a || !z) return "";
  const x1 = a.x + BREITE / 2;
  const y1 = a.y + HOEHE;
  const x2 = z.x + BREITE / 2;
  const y2 = z.y - 3;
  const m = (y1 + y2) / 2;
  return `M${x1} ${y1} C${x1} ${m} ${x2} ${m} ${x2} ${y2}`;
}
</script>

<template>
  <div class="datenfluss">
    <figure v-for="(b, i) in bilder" :key="i">
      <svg
        :viewBox="`-4 -4 ${b.bild.breite + 8} ${b.bild.hoehe + 8}`"
        :style="{ maxWidth: `${(b.bild.breite + 8) * 1.25}px` }"
        role="img"
        :aria-label="b.name + ': ' + pfeilText(b.bild).join('; ')"
      >
        <defs>
          <marker :id="id + i" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" class="spitze" />
          </marker>
        </defs>
        <path
          v-for="(l, j) in b.bild.linien"
          :key="'l' + j"
          :d="pfad(b.bild, l.von, l.nach)"
          class="linie"
          :marker-end="`url(#${id + i})`"
        />
        <g v-for="k in b.bild.kaesten" :key="k.id" :class="['kasten', 'art-' + k.art]">
          <rect :x="k.x" :y="k.y" :width="k.w" :height="HOEHE" rx="6" />
          <text :x="k.x + k.w / 2" :y="k.y + 16" class="titel">{{ k.titel }}</text>
          <text :x="k.x + k.w / 2" :y="k.y + 31" class="klein">{{ k.zeile2 }}</text>
          <text :x="k.x + k.w / 2" :y="k.y + 46" class="klein">{{ k.zeile3 }}</text>
        </g>
      </svg>
      <figcaption>{{ b.name }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.datenfluss {
  --pfeil: #a4500f;
  --zahl: #2f5fb3;
  --wahr: #23704a;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  margin: 1rem 0;
}
@media (prefers-color-scheme: dark) {
  .datenfluss {
    --pfeil: #f0a060;
    --zahl: #8fb0ff;
    --wahr: #6fd19a;
  }
}
figure {
  margin: 0;
  flex: 1 1 18rem;
  min-width: 0;
}
svg {
  display: block;
  width: 100%;
  height: auto;
}
figcaption {
  color: var(--page-muted);
  font-size: 0.9rem;
  margin-top: 0.25rem;
}
.linie {
  fill: none;
  stroke: var(--pfeil);
  stroke-width: 2;
}
.spitze {
  fill: var(--pfeil);
}
rect {
  fill: var(--page-surface);
  stroke: var(--page-border);
  stroke-width: 1.5;
}
.art-wert rect {
  stroke: var(--zahl);
}
.art-formel rect {
  stroke: var(--page-accent);
  stroke-width: 2.5;
}
.art-schritt rect {
  stroke: var(--page-text);
  stroke-width: 2;
  stroke-dasharray: 8 3;
}
.art-zelle rect {
  stroke: var(--zahl);
  stroke-dasharray: 4 2;
}
text {
  fill: var(--page-text);
  text-anchor: middle;
  font-size: 13px;
}
.titel {
  font-weight: 700;
  font-size: 14px;
}
.klein {
  font-size: 12px;
  fill: var(--page-muted);
}
</style>
