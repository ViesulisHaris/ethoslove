import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    coupons: { label: "What each coupon is good for", help: "Up to five, 28 characters each. Leave them all out and the book is ours.", placeholder: "One back rub" },
    smallPrint: { label: "The small print, in the same order", help: "This is the joke: take the promise back, a little. 110 characters each.", placeholder: "Valid for ninety seconds. Sighing voids this coupon." },
    final: { label: "On the last page, when the book is empty", help: "What you really mean. 70 characters.", placeholder: "No expiry date. I checked with management." },
  },
  es: {
    coupons: { label: "Para qué sirve cada vale", help: "Hasta cinco, de 28 caracteres. Si no pones ninguno, el talonario lleva los nuestros.", placeholder: "Un masaje de espalda" },
    smallPrint: { label: "La letra pequeña, en el mismo orden", help: "Aquí está la gracia: retira un poco la promesa. 110 caracteres cada una.", placeholder: "Válido durante noventa segundos. Suspirar anula este vale." },
    final: { label: "En la última página, con el talonario vacío", help: "Lo que de verdad quieres decir. 70 caracteres.", placeholder: "Sin fecha de caducidad. Lo he consultado con dirección." },
  },
};
