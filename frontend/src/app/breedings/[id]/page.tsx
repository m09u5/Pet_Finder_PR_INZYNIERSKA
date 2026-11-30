import { BreedingPage } from "@/components/breedings/breeding-page/BreedingPage";

export default async function BreedingRoute({ params }: PageProps<"/breedings/[id]">) {
  const { id } = await params;
  return <BreedingPage breedingId={id} />;
}
