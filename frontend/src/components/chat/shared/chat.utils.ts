import type { PublicConversation } from "@pet-finder/shared";

export function getOtherPartyName(conversation: PublicConversation, viewerId: string) {
  return conversation.customerId === viewerId ? conversation.breedingName : conversation.customerName;
}
