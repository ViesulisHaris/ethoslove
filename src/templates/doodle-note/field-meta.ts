import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    question: { label: "Your question", help: "Written above the two boxes. Left empty: “will you be my valentine?”", placeholder: "will you be my valentine?" },
    opener: { label: "The line above the drawing", help: "One short line in your own words. Left empty: “I like you a lot.”", placeholder: "I like you a lot." },
    yes: { label: "First box", help: "Left empty: “yes”.", placeholder: "yes" },
    alsoYes: { label: "Second box", help: "Also a yes. Left empty: “YES!!”", placeholder: "YES!!" },
    figures: {
      label: "The two of you",
      help: "You are drawn on the left.",
      options: { "trousers-dress": "Trousers + dress", "dress-trousers": "Dress + trousers", "both-trousers": "Both trousers", "both-dresses": "Both dresses" },
    },
    paper: { label: "Paper", options: { ruled: "Ruled", squared: "Squared", kraft: "Kraft", pink: "Pink" } },
    pen: { label: "Pen", options: { blue: "Blue", black: "Black", purple: "Purple" } },
  },
  es: {
    question: { label: "Tu pregunta", help: "Va encima de las dos casillas. Vacío: «¿quieres ser mi san valentín?»", placeholder: "¿quieres ser mi san valentín?" },
    opener: { label: "La frase encima del dibujo", help: "Una frase corta con tus palabras. Vacío: «Me gustas mucho.»", placeholder: "Me gustas mucho." },
    yes: { label: "Primera casilla", help: "Vacío: «sí».", placeholder: "sí" },
    alsoYes: { label: "Segunda casilla", help: "También es un sí. Vacío: «¡¡SÍ!!»", placeholder: "¡¡SÍ!!" },
    figures: {
      label: "Vosotros dos",
      help: "Tú vas a la izquierda.",
      options: { "trousers-dress": "Pantalón + vestido", "dress-trousers": "Vestido + pantalón", "both-trousers": "Dos pantalones", "both-dresses": "Dos vestidos" },
    },
    paper: { label: "Papel", options: { ruled: "Rayas", squared: "Cuadros", kraft: "Kraft", pink: "Rosa" } },
    pen: { label: "Boli", options: { blue: "Azul", black: "Negro", purple: "Morado" } },
  },
};
