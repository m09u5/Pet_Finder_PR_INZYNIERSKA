import { z } from "zod";
import { AnimalSex } from "./enums";

const offerFields = {
  name: z.string().trim().min(1, "Imię zwierzęcia jest wymagane").max(100),
  species: z.string().trim().min(1, "Gatunek jest wymagany").max(50),
  breed: z.string().trim().min(1, "Rasa jest wymagana").max(100),
  sex: z.nativeEnum(AnimalSex),
  birthDate: z.coerce.date(),
  description: z.string().trim().max(2000).optional(),
  motherName: z.string().trim().max(100).optional(),
  fatherName: z.string().trim().max(100).optional(),
  price: z.coerce.number().positive("Cena musi być dodatnia").max(1_000_000),
};

export const createOfferSchema = z.object({
  offer: z.object(offerFields),
});
export type CreateOfferInput = z.infer<typeof createOfferSchema>;

export const updateOfferSchema = z.object({
  name: offerFields.name.optional(),
  species: offerFields.species.optional(),
  breed: offerFields.breed.optional(),
  sex: offerFields.sex.optional(),
  birthDate: offerFields.birthDate.optional(),
  description: offerFields.description,
  motherName: offerFields.motherName,
  fatherName: offerFields.fatherName,
  price: offerFields.price.optional(),
});
export type UpdateOfferInput = z.infer<typeof updateOfferSchema>;
