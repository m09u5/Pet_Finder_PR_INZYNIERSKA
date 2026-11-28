import type { AnimalSex } from "@pet-finder/shared";

export interface OfferFormState {
  description: string;
  price: string;
  name: string;
  species: string;
  breed: string;
  sex: AnimalSex;
  birthDate: string;
  motherName: string;
  fatherName: string;
}

export type OfferFormChangeHandler = <K extends keyof OfferFormState>(field: K, value: OfferFormState[K]) => void;

export interface OfferFieldsProps {
  form: OfferFormState;
  onChangeAction: OfferFormChangeHandler;
}

export interface UseOfferFormResult {
  form: OfferFormState;
  setField: OfferFormChangeHandler;
  replaceForm: (next: OfferFormState) => void;
}

export interface OfferFormController {
  form: OfferFormState;
  setField: OfferFormChangeHandler;
  error: string | null;
  saving: boolean;
  submit: () => Promise<void>;
  cancel: () => void;
}
