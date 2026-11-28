import { prisma } from "../../config/prisma";
import type { ConversationRepository } from "../conversation.repository";

const conversationInclude = {
  breeding: { select: { id: true, name: true } },
  customer: { select: { id: true, firstName: true, lastName: true } },
  messages: { orderBy: { createdAt: "desc" as const }, take: 1 },
} as const;

export class PrismaConversationRepository implements ConversationRepository {
  findById(id: string) {
    return prisma.conversation.findUnique({ where: { id }, include: conversationInclude });
  }

  findByBreedingAndCustomer(breedingId: string, customerId: string) {
    return prisma.conversation.findUnique({
      where: { breedingId_customerId: { breedingId, customerId } },
      include: conversationInclude,
    });
  }

  create(breedingId: string, customerId: string, breederUserId: string) {
    return prisma.conversation.create({
      data: { breedingId, customerId, breederId: breederUserId },
      include: conversationInclude,
    });
  }

  listForCustomer(customerId: string) {
    return prisma.conversation.findMany({
      where: { customerId },
      include: conversationInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  listForBreeder(breederUserId: string) {
    return prisma.conversation.findMany({
      where: { breederId: breederUserId },
      include: conversationInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  listMessages(conversationId: string, params: { skip: number; take: number }) {
    return prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      skip: params.skip,
      take: params.take,
    });
  }

  countMessages(conversationId: string) {
    return prisma.message.count({ where: { conversationId } });
  }

  createMessage(conversationId: string, senderId: string, content: string) {
    return prisma.message.create({ data: { conversationId, senderId, content } });
  }

  async markMessagesRead(conversationId: string, readerId: string) {
    await prisma.message.updateMany({
      where: { conversationId, senderId: { not: readerId }, readAt: null },
      data: { readAt: new Date() },
    });
  }
}
