export interface MessageBreederButtonProps {
  breedingId: string;
}

export interface UseStartConversationResult {
  start: () => Promise<void>;
  starting: boolean;
  error: string | null;
}
