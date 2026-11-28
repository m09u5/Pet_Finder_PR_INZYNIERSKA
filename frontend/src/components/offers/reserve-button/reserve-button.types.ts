export interface ReserveButtonProps {
  offerId: string;
}

export interface UseReserveOfferResult {
  reserve: () => Promise<void>;
  reserving: boolean;
  error: string | null;
}
