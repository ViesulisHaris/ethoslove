import type { EcardPage } from "./types";
import { page as christmasEcards } from "./pages/christmas-ecards";
import { page as valentinesEcards } from "./pages/valentines-ecards";
import { page as funnyValentinesEcards } from "./pages/funny-valentines-ecards";
import { page as birthdayEcards } from "./pages/birthday-ecards";
import { page as newYearEcards } from "./pages/new-year-ecards";
import { page as anniversaryEcards } from "./pages/anniversary-ecards";

// The routine adds a page with one import line above and its name in this list. Nothing else changes here.
const PAGES: EcardPage[] = [christmasEcards, valentinesEcards, funnyValentinesEcards, birthdayEcards, newYearEcards, anniversaryEcards];

/** Every ecard page, oldest first. content/gift-guides.ts joins them to the gift pages by kind. */
export const ECARD_PAGES: readonly EcardPage[] = PAGES;
