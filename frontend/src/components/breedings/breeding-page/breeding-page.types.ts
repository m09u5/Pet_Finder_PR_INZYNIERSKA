import type { PublicBreedingPage } from "@pet-finder/shared";

export interface BreedingPageProps {
  breedingId: string;
}

export interface BreedingResponse {
  breeding: PublicBreedingPage;
}
