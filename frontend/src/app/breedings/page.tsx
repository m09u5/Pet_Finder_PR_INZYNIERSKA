import { Suspense } from "react";
import { BreedingsSearchView } from "@/components/breedings/breedings-search/BreedingsSearchView";

export default function BreedingsPage() {
  return (
    <Suspense fallback={<p className="p-6">Ładowanie...</p>}>
      <BreedingsSearchView />
    </Suspense>
  );
}
