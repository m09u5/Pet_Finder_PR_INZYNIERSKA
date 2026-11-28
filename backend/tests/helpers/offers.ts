import type request from "supertest";
import { prisma } from "../../src/config/prisma";
import { createBreeder } from "./accounts";
import { JPEG_BYTES } from "./files";

export const offerPayload = {
  name: "Luna",
  species: "cat",
  breed: "Ragdoll",
  sex: "FEMALE" as const,
  birthDate: "2024-03-15",
  price: 3500,
};

export function postOffer(agent: ReturnType<typeof request.agent>, offer: object = offerPayload) {
  return agent.post("/api/offers").field("offer", JSON.stringify(offer)).attach("images", JPEG_BYTES, "offer.jpg");
}

export function addOffer(breedingId: string, fields: Partial<typeof offerPayload> = {}) {
  const offer = { ...offerPayload, ...fields };
  return prisma.offer.create({ data: { ...offer, breedingId, birthDate: new Date(offer.birthDate) } });
}

export async function createBreederWithOffer(label: string) {
  const breeder = await createBreeder(label);
  const response = await postOffer(breeder.agent);
  return { ...breeder, offer: response.body.offer };
}
