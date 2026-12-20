import { isAnswerCorrect, scoreQuiz, toggleOption } from "./quiz";
import type { Quiz } from "@/types";

const quiz: Pick<Quiz, "questions"> = {
  questions: [
    { id: "q1", prompt: "", allowMultiple: false, options: [], correctOptionIds: ["a"] },
    { id: "q2", prompt: "", allowMultiple: true, options: [], correctOptionIds: ["a", "c"] },
  ],
};

describe("isAnswerCorrect()", () => {
  const q = quiz.questions[1];
  it("is correct when sets match in any order", () => expect(isAnswerCorrect(q, ["c", "a"])).toBe(true));
  it("gives no partial credit", () => expect(isAnswerCorrect(q, ["a"])).toBe(false));
  it("fails when an extra option is selected", () => expect(isAnswerCorrect(q, ["a", "c", "b"])).toBe(false));
  it("fails when nothing is selected", () => expect(isAnswerCorrect(q, [])).toBe(false));
});

describe("scoreQuiz()", () => {
  it("counts correct questions and treats unanswered as wrong", () => {
    const result = scoreQuiz(quiz, [{ quizQuestionId: "q1", selectedOptionIds: ["a"] }]);
    expect(result).toMatchObject({ score: 1, total: 2 });
    expect(result.results[1].correct).toBe(false);
  });
});

describe("toggleOption()", () => {
  it("replaces the choice for single answer", () => expect(toggleOption(["a"], "b", false)).toEqual(["b"]));
  it("adds and removes for multiple answers", () => {
    expect(toggleOption(["a"], "b", true)).toEqual(["a", "b"]);
    expect(toggleOption(["a", "b"], "a", true)).toEqual(["b"]);
  });
});
