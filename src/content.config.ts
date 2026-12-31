import { defineCollection } from "astro:content";
import { readTerms, termSchema } from "./terms.mjs";

export const collections = {
  terms: defineCollection({ loader: () => readTerms(), schema: termSchema }),
};
