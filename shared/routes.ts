import { z } from "zod";
export const contact = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(120),
    message: z.string().trim().min(10).max(2000),
    website: z.literal("").optional(),
    turnstileToken: z.string().trim().min(1).max(2048),
  })
  .strict();
export type Message = Pick<
  z.infer<typeof contact>,
  "name" | "email" | "message"
>;
