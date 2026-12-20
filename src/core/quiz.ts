import type { ID, Quiz, QuizAnswer, QuizQuestion } from "@/types";

/** Correct only if the selected set exactly equals the correct set (order ignored, no partial credit). */
export function isAnswerCorrect(question: Pick<QuizQuestion, "correctOptionIds">, selected: readonly ID[]): boolean {
  const want = new Set(question.correctOptionIds);
  const got = new Set(selected);
  if (want.size === 0 || got.size !== want.size) return false;
  for (const id of got) if (!want.has(id)) return false;
  return true;
}

export interface QuestionResult {
  question: QuizQuestion;
  selectedOptionIds: ID[];
  correct: boolean;
}

export interface QuizScore {
  score: number;
  total: number;
  results: QuestionResult[];
}

export function scoreQuiz(quiz: Pick<Quiz, "questions">, answers: readonly QuizAnswer[]): QuizScore {
  const byQuestion = new Map(answers.map((a) => [a.quizQuestionId, a.selectedOptionIds]));
  const results = quiz.questions.map((question) => {
    const selectedOptionIds = byQuestion.get(question.id) ?? [];
    return { question, selectedOptionIds, correct: isAnswerCorrect(question, selectedOptionIds) };
  });
  return { score: results.filter((r) => r.correct).length, total: quiz.questions.length, results };
}

/** Toggle an option in the current selection, respecting single vs multiple answers. */
export function toggleOption(selected: readonly ID[], optionId: ID, allowMultiple: boolean): ID[] {
  if (!allowMultiple) return [optionId];
  return selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId];
}
