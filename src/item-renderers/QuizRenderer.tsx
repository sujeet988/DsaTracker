import { Link } from "react-router-dom";
import type { ItemRenderer } from "./types";

export const QuizRenderer: ItemRenderer<"quiz"> = ({ item }) => (
  <Link to={`/app/quizzes/${item.quizId}`} className="fw-semibold">
    {item.title}
  </Link>
);
