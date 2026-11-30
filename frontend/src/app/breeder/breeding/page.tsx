import { AuthGate } from "@/components/auth/auth-gate/AuthGate";
import { BreedingDashboard } from "@/components/breedings/breeding-dashboard/BreedingDashboard";

export default function MyBreedingRoute() {
  return (
    <AuthGate requiredRole="BREEDER" message="Ta strona jest tylko dla hodowców.">
      <BreedingDashboard />
    </AuthGate>
  );
}
