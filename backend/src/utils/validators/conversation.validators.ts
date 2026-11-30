import type { ConversationWithRelations } from "../../repositories/conversation.repository";
import { ForbiddenError } from "../AppError";

export function assertParticipant(conversation: ConversationWithRelations, userId: string) {
  if (conversation.customerId !== userId && conversation.breederId !== userId) {
    throw new ForbiddenError("Brak dostępu do tej rozmowy", "NOT_PARTICIPANT");
  }
}
