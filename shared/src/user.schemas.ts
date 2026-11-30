import { z } from "zod";
import { registerBreedingSchema } from "./auth.schemas";

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, "Imię jest wymagane").max(100),
  lastName: z.string().trim().min(1, "Nazwisko jest wymagane").max(100),
  phone: z
    .string()
    .trim()
    .max(20, "Numer telefonu jest za długi")
    .refine((value) => value === "" || value.length >= 6, "Numer telefonu jest za krótki"),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const becomeBreederSchema = registerBreedingSchema;
export type BecomeBreederInput = z.infer<typeof becomeBreederSchema>;
