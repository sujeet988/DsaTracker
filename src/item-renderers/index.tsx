import type { ComponentType } from "react";
import type { Item, ItemKind } from "@/types";
import { ComingSoonRenderer } from "./ComingSoonRenderer";
import { LessonRenderer } from "./LessonRenderer";
import { QuestionRenderer } from "./QuestionRenderer";
import { QuizRenderer } from "./QuizRenderer";
import type { ItemRenderer } from "./types";

/**
 * One renderer per item kind. To add a kind: add it to the Item type, write a renderer,
 * and register it here. TypeScript fails to compile until every kind has an entry.
 */
export const itemRenderers: { [K in ItemKind]: ItemRenderer<K> } = {
  question: QuestionRenderer,
  quiz: QuizRenderer,
  lesson: LessonRenderer,
  coding: ComingSoonRenderer, // TODO(extension): in-browser code editor
  ai: ComingSoonRenderer, // TODO(extension): AI tutor
};

/** Renders any item with the renderer for its kind. */
export function ItemView({ item }: { item: Item }) {
  const Renderer = itemRenderers[item.kind] as ComponentType<{ item: Item }>;
  return <Renderer item={item} />;
}
