import type { ItemRenderer } from "./types";

export const QuestionRenderer: ItemRenderer<"question"> = ({ item }) => (
  <a href={item.link} target="_blank" rel="noreferrer" className="fw-semibold">
    {item.title} <span className={`small difficulty-${item.difficulty}`}>· {item.difficulty}</span>
    <span className="visually-hidden"> (opens in a new tab)</span>
  </a>
);
