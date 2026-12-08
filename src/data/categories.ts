import type { StoryCategory } from "@/types/catalogue";

/**
 * Editorial story categories for the Crimson Romance non-transactional preview.
 */
export const storyCategories: readonly StoryCategory[] = [
  {
    id: "romantic-narratives",
    order: 1,
    name: "Romantic Short Stories",
    shortName: "Short Stories",
    description:
      "Tasteful, character-driven narratives exploring closeness, patience, and quiet emotional turning points.",
  },
  {
    id: "meaningful-conversations",
    order: 2,
    name: "Meaningful Conversations",
    shortName: "Conversations",
    description:
      "Guided prompts and reflective dialogues designed to help couples listen deeply and reconnect.",
  },
  {
    id: "date-night-experiences",
    order: 3,
    name: "Date-Night Experiences",
    shortName: "Date Nights",
    description:
      "Calm, low-effort evening rituals—letters, shared dinners, and thoughtful atmosphere cues.",
  },
  {
    id: "relationship-craft",
    order: 4,
    name: "Relationship Craft",
    shortName: "Relationship Craft",
    description:
      "Evidence-informed communication essays on trust, healthy boundaries, and lasting warmth.",
  },
] as const;

export function getStoryCategoryById(id: string): StoryCategory | undefined {
  return storyCategories.find((category) => category.id === id);
}
