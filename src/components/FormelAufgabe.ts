// Die Logik von FormelAufgabe.vue: die Übung des Bausteins Rechenblatt von app-templates (spreadsheetExercise,
// dec-spreadsheet). Geprüft wird, was die Formel rechnet: im gezeigten Blatt und in verdeckten Blättern mit anderen
// Zahlen, in der Zielzelle und in jeder Zelle, in die sie kopiert wird. Die eigenen Texte der App (Prop texts, aus
// src/data/texte.yaml) ersetzen auch in den Rückmeldungen die Texte des Bausteins gleicher id.
import { spreadsheetExercise } from "@lernapps/app-templates/explainer/components/spreadsheet-logic";

export type {
  FormulaAnswer,
  SpreadsheetProps,
  SpreadsheetTask,
} from "@lernapps/app-templates/explainer/components/spreadsheet-logic";

/** Die eigenen Texte aus den Props (schon in der Sprache der Seite) nach id, wie der Baustein sie nimmt. */
export const nachId = (texte: readonly { id: string; text: string }[] | undefined): Readonly<Record<string, string>> =>
  Object.fromEntries((texte ?? []).map((t) => [t.id, t.text]));

// spaced: Lösung und Tutor zeigen Formeln mit Leerzeichen nach ; bzw. , (=WENN(SUMME(D2:D5)>=300; "Ziel erreicht"; …)).
// Die eigenen Texte (Prop texts) liest der Baustein selbst, auch für die Rückmeldungen.
export const {
  generate,
  check,
  solution,
  wrong,
  reason,
  describe,
  about,
  unanswered,
  template,
  params,
  mistakes,
  show,
} = spreadsheetExercise({ languages: ["de", "en"], spaced: true });
