import type { Breeding, Conversation, Message, User } from "@prisma/client";

export type ConversationWithRelations = Conversation & {
  breeding: Pick<Breeding, "id" | "name">;
  customer: Pick<User, "id" | "firstName" | "lastName">;
  messages: Message[];
};

export interface ConversationRepository {
  findById(id: string): Promise<ConversationWithRelations | null>;
  findByBreedingAndCustomer(breedingId: string, customerId: string): Promise<ConversationWithRelations | null>;
  create(breedingId: string, customerId: string, breederUserId: string): Promise<ConversationWithRelations>;
  listForUser(userId: string): Promise<ConversationWithRelations[]>;
  listMessages(conversationId: string, params: { skip: number; take: number }): Promise<Message[]>;
  countMessages(conversationId: string): Promise<number>;
  createMessage(conversationId: string, senderId: string, content: string): Promise<Message>;
  markMessagesRead(conversationId: string, readerId: string): Promise<void>;
}
