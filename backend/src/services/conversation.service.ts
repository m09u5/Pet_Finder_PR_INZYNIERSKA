import type { CreateConversationInput, ListMessagesQuery, SendMessageInput } from "@pet-finder/shared";
import { breedingRepository, conversationRepository } from "../config/repositories";
import { toPublicMessage } from "../utils/publicMessage";
import { assertAcceptsCustomers } from "../utils/validators/breeding.validators";
import { assertParticipant } from "../utils/validators/conversation.validators";
import { requireFound } from "../utils/validators/found.validators";
import { pushMessageToUsers } from "../websocket/chat.ws";

export async function startConversation(customerId: string, input: CreateConversationInput) {
  const breeding = requireFound(await breedingRepository.findById(input.breedingId), "Hodowla nie istnieje");

  const existing = await conversationRepository.findByBreedingAndCustomer(breeding.id, customerId);
  if (existing) {
    return { conversation: existing, created: false };
  }

  assertAcceptsCustomers(breeding);
  const conversation = await conversationRepository.create(breeding.id, customerId, breeding.ownerId);
  return { conversation, created: true };
}

export function listMyConversations(userId: string) {
  return conversationRepository.listForUser(userId);
}

export async function getConversation(conversationId: string, userId: string) {
  const conversation = requireFound(await conversationRepository.findById(conversationId), "Rozmowa nie istnieje");
  assertParticipant(conversation, userId);
  return conversation;
}

export async function listMessages(conversationId: string, userId: string, query: ListMessagesQuery) {
  const conversation = await getConversation(conversationId, userId);
  await conversationRepository.markMessagesRead(conversationId, userId);

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    conversationRepository.listMessages(conversationId, { skip, take: query.limit }),
    conversationRepository.countMessages(conversationId),
  ]);

  return { items, total, page: query.page, limit: query.limit, conversation };
}

export async function sendMessage(conversationId: string, senderId: string, input: SendMessageInput) {
  const conversation = await getConversation(conversationId, senderId);
  const message = await conversationRepository.createMessage(conversationId, senderId, input.content);
  pushMessageToUsers([conversation.customerId, conversation.breederId], toPublicMessage(message));
  return message;
}
