// Die Logik von FormelAufgabe.vue: die Übung des Bausteins Rechenblatt von app-templates (spreadsheetExercise,
// dec-spreadsheet). Geprüft wird, was die Formel rechnet: im gezeigten Blatt und in verdeckten Blättern mit anderen
// Zahlen, in der Zielzelle und in jeder Zelle, in die sie kopiert wird. Die eigenen Texte der App (Prop texts, aus
// src/data/texte.yaml) ersetzen auch in den Rückmeldungen die Texte des Bausteins gleicher id.
import {
  spreadsheetExercise,
  type SpreadsheetProps,
  type SpreadsheetTask,
} from "@lernapps/app-templates/explainer/components/spreadsheet-logic";

export type {
  FormulaAnswer,
  SpreadsheetProps,
  SpreadsheetTask,
} from "@lernapps/app-templates/explainer/components/spreadsheet-logic";

/** Die eigenen Texte aus den Props (schon in der Sprache der Seite) nach id, wie der Baustein sie nimmt. */
export const nachId = (texte: readonly { id: string; text: string }[] | undefined): Readonly<Record<string, string>> =>
  Object.fromEntries((texte ?? []).map((t) => [t.id, t.text]));

/** Die Props, die die Logik liest: die Aufgaben und die eigenen Texte (schon in der Sprache der Seite). */
export type Props = SpreadsheetProps & { texts?: readonly { id: string; text: string }[] };

const SPRACHEN = ["de", "en"];
const ohneTexte = spreadsheetExercise(SPRACHEN);

export const { generate, check, solution, wrong, describe, about, unanswered, template, params, mistakes, show } =
  ohneTexte;

/** Die Rückmeldung zu einer falschen Antwort, mit den eigenen Texten der App. */
export function reason(task: SpreadsheetTask, answer: unknown, props: Props, lang: string): string | undefined {
  const mitTexten = spreadsheetExercise({ languages: SPRACHEN, texts: { [lang]: nachId(props.texts) } });
  return mitTexten.reason(task, answer, props, lang);
}
