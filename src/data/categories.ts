import type { StoryCategory } from "@/types/catalogue";

/**
 * Editorial story categories with warm Hinglish & Indian-English romance copy.
 */
export const storyCategories: readonly StoryCategory[] = [
  {
    id: "romantic-narratives",
    order: 1,
    name: "Mohabbat & Short Stories 💌",
    shortName: "Short Stories",
    description:
      "Dil ke unkahe alfaaz — warm, character-driven romantic tales full of patience, chemistry, and quiet moments.",
  },
  {
    id: "meaningful-conversations",
    order: 2,
    name: "Dil Ki Baatein ❤️",
    shortName: "Conversations",
    description:
      "Chai ke saath sachchi baatein — thoughtful dialogue prompts helping couples listen closely and feel truly understood.",
  },
  {
    id: "date-night-experiences",
    order: 3,
    name: "Shaam & Date Nights 🕯️",
    shortName: "Date Nights",
    description:
      "Sukoon bhari shaam — candlelit courtyard ideas, rain-washed balcony walks, and unhurried time together.",
  },
  {
    id: "relationship-craft",
    order: 4,
    name: "Prem, Trust & Care 🌹",
    shortName: "Relationship Craft",
    description:
      "Pyaar aur bharose ka saath — Indian-English reflections on tenderness, mutual respect, and lasting warmth.",
  },
] as const;

export function getStoryCategoryById(id: string): StoryCategory | undefined {
  return storyCategories.find((category) => category.id === id);
}
