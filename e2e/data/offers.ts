import type { AnimalSex } from "@prisma/client";
import { uniqueSuffix } from "./accounts";
import { database } from "./database";

export function createOffer(
  breedingId: string,
  {
    name = "Luna",
    breed = `Rasa ${uniqueSuffix()}`,
    sex = "FEMALE",
    price = 3500,
  }: { name?: string; breed?: string; sex?: AnimalSex; price?: number } = {},
) {
  return database.offer.create({
    data: { breedingId, name, species: "cat", breed, sex, price, birthDate: new Date("2026-06-15") },
  });
}
