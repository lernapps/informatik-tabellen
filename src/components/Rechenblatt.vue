<script setup lang="ts">
// Ein Rechenblatt zum Ansehen und Ausprobieren, ohne Aufgabe: der Baustein Spreadsheet von app-templates
// (dec-spreadsheet). Die eigenen Texte der App (src/data/texte.yaml) ersetzen die des Bausteins gleicher id.
import { computed } from "vue";
import { Spreadsheet } from "@lernapps/app-templates/explainer/components/spreadsheet";
import { nachId } from "./FormelAufgabe.ts";

const props = defineProps<{
  /** Die Zellen des Blatts. */
  cells: {
    /**
     * Die Zelle, etwa B2.
     * @verbatim
     */
    cell: string;
    value?: number;
    text?: string;
    bool?: boolean;
    /**
     * Eine Formel in englischer Schreibweise.
     * @verbatim
     */
    formula?: string;
    /** Eine Formel in englischer Schreibweise mit Texten in der Sprache der Seite. */
    formulaText?: string;
  }[];
  /** Der Name des Blatts, für Screenreader. */
  name: string;
  /** Ob Lernende Zellen ändern dürfen. */
  editable?: boolean;
  /** Eine Formel, die ein Knopf in weitere Zellen kopiert. */
  copy?: {
    /** @verbatim */
    from: string;
    /** @verbatim */
    to: string[];
  };
  /**
   * Die Zelle, die am Anfang gewählt ist.
   * @verbatim
   */
  start?: string;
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
  <Spreadsheet
    :cells="cells"
    :name="name"
    :editable="editable"
    :copy="copy"
    :start="start"
    :texts="eigene"
    :lang="lang"
  />
</template>
