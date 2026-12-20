import { z } from "zod";

export const patternSchema = z.object({
  title: z.string().trim().min(2, "Enter a pattern name.").max(40, "Use 40 characters or fewer."),
});

export type PatternFormValues = z.infer<typeof patternSchema>;
