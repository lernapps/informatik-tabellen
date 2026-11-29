<script setup lang="ts">
// Übung: eine Formel in eine Zielzelle schreiben. Der Baustein SpreadsheetExercise von app-templates (dec-spreadsheet)
// zeigt das Blatt, rechnet die Formel gleich aus und sendet sie als answer. Ob sie stimmt, prüft der Explainer mit
// FormelAufgabe.ts, auch in verdeckten Blättern mit anderen Zahlen. Die kopierten Zellen zeigt er erst nach „Prüfen“.
import { computed } from "vue";
import { SpreadsheetExercise, type FormulaAnswer } from "@lernapps/app-templates/explainer/components/spreadsheet";
import { generate, nachId } from "./FormelAufgabe.ts";

const props = defineProps<{
  /** Die Aufgaben, eine je Aufgabennummer. */
  tasks: {
    /** Die Aufgabe über dem Blatt. */
    task: string;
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
    /**
     * Die Zelle, in die die Formel kommt.
     * @verbatim
     */
    target: string;
    /**
     * Die Zellen, in die die Formel danach kopiert wird.
     * @verbatim
     */
    copyTo?: string[];
    /**
     * Eine richtige Formel in englischer Schreibweise.
     * @verbatim
     */
    solution: string;
    /** Eine richtige Formel in englischer Schreibweise mit Texten in der Sprache der Seite. */
    solutionText?: string;
    /**
     * Die Funktionen, die in der Formel stehen müssen, mit englischem Namen.
     * @verbatim
     */
    require?: string[];
    /**
     * Die Zellen, deren Zahlen sich in den verdeckten Blättern ändern.
     * @verbatim
     */
    vary: string[];
    /** Die verdeckten Blätter: je Zelle aus vary eine Zahl. */
    hidden: { values: number[] }[];
  }[];
  /** Eigene Texte der App nach id. */
  texts?: {
    /** @verbatim */
    id: string;
    text: string;
  }[];
  /** Die Aufgabennummer, vom Explainer. */
  seed: number;
  /** Ob der Explainer die jetzige Antwort geprüft hat. */
  checked: boolean;
  /** Die Sprache der Seite, vom Explainer. */
  lang: string;
}>();
const emit = defineEmits<{ answer: [FormulaAnswer | undefined] }>();

// die Aufgabe der Nummer, die der Explainer gibt; „Neue Aufgabe“ baut die Komponente mit einer anderen neu auf
const task = computed(() => generate(props.seed, props));
const eigene = computed(() => nachId(props.texts));
</script>

<template>
  <SpreadsheetExercise
    :task="task"
    :checked="checked"
    :texts="eigene"
    :lang="lang"
    @answer="(answer: FormulaAnswer | undefined) => emit('answer', answer)"
  />
</template>
