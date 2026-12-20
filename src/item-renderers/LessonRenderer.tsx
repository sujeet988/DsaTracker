import type { ItemRenderer } from "./types";

export const LessonRenderer: ItemRenderer<"lesson"> = ({ item }) => (
  <a href={item.contentUrl} target="_blank" rel="noreferrer" className="fw-semibold">
    {item.title}
    <span className="visually-hidden"> (opens in a new tab)</span>
  </a>
);
