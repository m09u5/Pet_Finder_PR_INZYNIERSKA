import type { UserRole } from "@pet-finder/shared";

export type RegisterRole = Exclude<UserRole, "ADMIN">;

export interface BreedingFormState {
  breedingName: string;
  street: string;
  city: string;
  postalCode: string;
}

export interface RegisterFormState extends BreedingFormState {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface BreedingFieldsProps {
  form: BreedingFormState;
  onChangeAction: (field: keyof BreedingFormState, value: string) => void;
}

export interface RegisterFieldsProps {
  form: RegisterFormState;
  onChangeAction: (field: keyof RegisterFormState, value: string) => void;
}
