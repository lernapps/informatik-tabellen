<script setup lang="ts">
// Der Datenfluss der Zellen eines Blatts und, mit expand, die Rechenschritte einer Formel: der Baustein
// SpreadsheetFlow von app-templates (dec-spreadsheet), ohne Aufgabe.
import { computed } from "vue";
import { SpreadsheetFlow } from "@lernapps/app-templates/explainer/components/spreadsheet";
import { nachId } from "./FormelAufgabe.ts";

const props = defineProps<{
  /** Die Zellen des Blatts. */
  cells: {
    /** @verbatim */
    cell: string;
    value?: number;
    text?: string;
    bool?: boolean;
    /** @verbatim */
    formula?: string;
    formulaText?: string;
  }[];
  /** Kurze Namen von Zellen für ihre Kästen. */
  names: {
    /** @verbatim */
    cell: string;
    text: string;
  }[];
  /**
   * Die Zellen, die die Sicht je Zelle zeigt; ohne sie alle außer Texten.
   * @verbatim
   */
  show?: string[];
  /**
   * Die Zelle, deren Formel die zweite Sicht Schritt für Schritt zeigt.
   * @verbatim
   */
  expand?: string;
  /** Der Name der Sicht je Zelle. */
  name: string;
  /** Der Name der Sicht je Rechenschritt. */
  nameSteps?: string;
  /** Das Wort im Kasten des Ergebnisses. */
  result?: string;
  /** Eigene Texte der App nach id. */
  texts?: {
    /** @verbatim */
    id: string;
    text: string;
  }[];
  /** Die Sprache der Seite, vom Explainer. */
  lang: string;
}>();
const eigene = computed(() => nachId(props.texts));
</script>

<template>
  <SpreadsheetFlow
    :cells="cells"
    :names="names"
    :show="show"
    :expand="expand"
    :name="name"
    :name-steps="nameSteps"
    :result="result"
    :texts="eigene"
    :lang="lang"
  />
</template>
