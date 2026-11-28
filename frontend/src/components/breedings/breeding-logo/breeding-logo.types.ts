export interface BreedingLogoProps {
  logoUrl: string | null;
  breedingName: string;
  editable?: boolean;
}

export interface UseBreedingLogoResult {
  saving: boolean;
  error: string | null;
  upload: (files: File[]) => Promise<void>;
  remove: () => Promise<void>;
}
