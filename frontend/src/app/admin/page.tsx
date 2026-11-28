import { BreedingVerification } from "@/components/admin/breeding-verification/BreedingVerification";
import { AuthGate } from "@/components/auth/auth-gate/AuthGate";

export default function AdminPage() {
  return (
    <AuthGate requiredRole="ADMIN" message="Ta strona jest tylko dla administratorów.">
      <BreedingVerification />
    </AuthGate>
  );
}
