import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    joke: { label: "The joke inside", help: "It falls out with the paper crown. Leave it empty and we put in one of ours.", placeholder: "What do you call the person who ate the last cookie?" },
    answer: { label: "The answer", help: "Printed upside down, so they have to turn the slip around.", placeholder: "You. It was you." },
    paper: { label: "The paper", options: { red: "Red", green: "Green", navy: "Navy", gold: "Gold" } },
  },
  es: {
    joke: { label: "El chiste de dentro", help: "Cae con la corona de papel. Si lo dejas vacío, ponemos uno nuestro.", placeholder: "¿Cómo se llama quien se comió el último polvorón?" },
    answer: { label: "La respuesta", help: "Va impresa del revés, así que tiene que darle la vuelta al papelito.", placeholder: "Tú. Fuiste tú." },
    paper: { label: "El papel", options: { red: "Rojo", green: "Verde", navy: "Azul marino", gold: "Dorado" } },
  },
};
