import { z } from "zod";
import { DIFFICULTIES } from "@/types";

export const questionSchema = z.object({
  title: z.string().trim().min(2, "Enter a title."),
  link: z.string().trim().url("Enter a full link, like https://leetcode.com/problems/two-sum/"),
  difficulty: z.enum(DIFFICULTIES as [string, ...string[]], { message: "Choose a difficulty." }),
  moduleId: z.string().min(1, "Choose a pattern."),
});

export type QuestionFormValues = z.infer<typeof questionSchema>;
