/**
 * Chat Server Actions
 *
 * Handles server-side mutations and queries for chat:
 * - getChatMessages: Fetch message history with pagination
 * - getUnreadMessageCount: Get unread count for a join request
 * - sendSystemMessage: Create system messages (e.g., "Request accepted")
 *
 * All actions require authentication and participant authorization.
 */

"use server";

import { db } from "@/lib/db";
import { verifySession } from "@/lib/session";
import { Prisma } from "@prisma/client";
import type { ChatMessage, MessageType } from "@/types/domain";

/**
 * Verify that the current user is a participant in a join request
 */
async function verifyParticipant(joinRequestId: string): Promise<string | null> {
  let userId: string;
  try {
    const session = await verifySession();
    userId = session.userId;
  } catch {
    return null;
  }

  const joinRequest = await db.joinRequest.findUnique({
    where: { id: joinRequestId },
    select: { passengerId: true, ride: { select: { creatorId: true } } },
  });

  if (!joinRequest) {
    return null;
  }

  const isParticipant = userId === joinRequest.passengerId || userId === joinRequest.ride.creatorId;

  return isParticipant ? userId : null;
}

/**
 * Fetch chat message history with pagination
 *
 * @param joinRequestId - The join request ID
 * @param page - Page number (0-indexed), default 0 (most recent 50)
 * @returns ChatMessage[] or error
 */
export async function getChatMessages(
  joinRequestId: string,
  page: number = 0,
): Promise<{ success: boolean; data?: ChatMessage[]; error?: string }> {
  try {
    const userId = await verifyParticipant(joinRequestId);
    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const pageSize = 50;
    const skip = page * pageSize;

    const messages = await db.chatMessage.findMany({
      where: {
        joinRequestId,
        isDeleted: false,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    });

    // Serialize and reverse to get chronological order
    const serialized: ChatMessage[] = messages.reverse().map((msg) => ({
      id: msg.id,
      joinRequestId: msg.joinRequestId,
      senderId: msg.senderId,
      recipientId: msg.recipientId,
      content: msg.content,
      messageType: msg.messageType as MessageType,
      metadata: msg.metadata as Record<string, unknown> | null,
      isRead: msg.isRead,
      readAt: msg.readAt?.toISOString() || null,
      createdAt: msg.createdAt.toISOString(),
      updatedAt: msg.updatedAt.toISOString(),
    }));

    return { success: true, data: serialized };
  } catch (error) {
    console.error("[Chat Actions] getChatMessages error:", error);
    return { success: false, error: "Failed to fetch messages" };
  }
}

/**
 * Get unread message count for a join request
 *
 * @param joinRequestId - The join request ID
 * @returns Unread count or error
 */
export async function getUnreadMessageCount(
  joinRequestId: string,
): Promise<{ success: boolean; data?: number; error?: string }> {
  try {
    const userId = await verifyParticipant(joinRequestId);
    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const count = await db.chatMessage.count({
      where: {
        joinRequestId,
        recipientId: userId,
        isDeleted: false,
        isRead: false,
      },
    });

    return { success: true, data: count };
  } catch (error) {
    console.error("[Chat Actions] getUnreadMessageCount error:", error);
    return { success: false, error: "Failed to get unread count" };
  }
}

export async function softDeleteChatMessage(
  joinRequestId: string,
  messageId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await verifyParticipant(joinRequestId);
    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    const message = await db.chatMessage.findUnique({
      where: { id: messageId },
      select: {
        id: true,
        joinRequestId: true,
        senderId: true,
        recipientId: true,
        isDeleted: true,
      },
    });

    if (!message || message.joinRequestId !== joinRequestId) {
      return { success: false, error: "Message not found" };
    }

    if (message.senderId !== userId && message.recipientId !== userId) {
      return { success: false, error: "Forbidden" };
    }

    if (message.isDeleted) {
      return { success: true };
    }

    await db.chatMessage.update({
      where: { id: messageId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        content: "[Message deleted]",
        metadata: Prisma.JsonNull,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("[Chat Actions] softDeleteChatMessage error:", error);
    return { success: false, error: "Failed to delete message" };
  }
}

export async function exportUserChatData(): Promise<{
  success: boolean;
  data?: {
    exportedAt: string;
    totalMessages: number;
    messages: ChatMessage[];
  };
  error?: string;
}> {
  try {
    const { userId } = await verifySession();

    const messages = await db.chatMessage.findMany({
      where: {
        OR: [{ senderId: userId }, { recipientId: userId }],
      },
      orderBy: { createdAt: "asc" },
    });

    const serialized: ChatMessage[] = messages.map((msg) => ({
      id: msg.id,
      joinRequestId: msg.joinRequestId,
      senderId: msg.senderId,
      recipientId: msg.recipientId,
      content: msg.content,
      messageType: msg.messageType,
      metadata: msg.metadata as Record<string, unknown> | null,
      isRead: msg.isRead,
      readAt: msg.readAt?.toISOString() ?? null,
      createdAt: msg.createdAt.toISOString(),
      updatedAt: msg.updatedAt.toISOString(),
    }));

    return {
      success: true,
      data: {
        exportedAt: new Date().toISOString(),
        totalMessages: serialized.length,
        messages: serialized,
      },
    };
  } catch (error) {
    console.error("[Chat Actions] exportUserChatData error:", error);
    return { success: false, error: "Failed to export chat data" };
  }
}

export async function deleteUserChatData(): Promise<{
  success: boolean;
  data?: { deletedCount: number };
  error?: string;
}> {
  try {
    const { userId } = await verifySession();

    const result = await db.chatMessage.updateMany({
      where: {
        OR: [{ senderId: userId }, { recipientId: userId }],
        isDeleted: false,
      },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        content: "[Removed by user data request]",
        metadata: Prisma.JsonNull,
      },
    });

    return {
      success: true,
      data: {
        deletedCount: result.count,
      },
    };
  } catch (error) {
    console.error("[Chat Actions] deleteUserChatData error:", error);
    return { success: false, error: "Failed to delete chat data" };
  }
}

/**
 * Create a system message (server-initiated)
 *
 * System messages are created by the server, not sent by users.
 * Examples: "Offer accepted", "Request withdrawn", "Ride completed"
 *
 * @param joinRequestId - The join request ID
 * @param content - System message content
 * @param metadata - Optional structured data
 * @returns Created message or error
 */
export async function sendSystemMessage(
  joinRequestId: string,
  content: string,
  metadata?: Record<string, unknown>,
): Promise<{ success: boolean; data?: ChatMessage; error?: string }> {
  try {
    // System messages don't require user auth, but request must exist
    const joinRequest = await db.joinRequest.findUnique({
      where: { id: joinRequestId },
      select: { passengerId: true, ride: { select: { creatorId: true } } },
    });

    if (!joinRequest) {
      return { success: false, error: "Join request not found" };
    }

    // System messages are "sent" from the system (userId="SYSTEM")
    // Each participant gets a copy as recipient
    const createdMessages = await Promise.all([
      // Message for passenger
      db.chatMessage.create({
        data: {
          joinRequestId,
          senderId: "SYSTEM",
          recipientId: joinRequest.passengerId,
          content,
          messageType: "SYSTEM",
          metadata: metadata as Prisma.InputJsonValue | undefined,
          isRead: false,
        },
      }),
      // Message for creator
      db.chatMessage.create({
        data: {
          joinRequestId,
          senderId: "SYSTEM",
          recipientId: joinRequest.ride.creatorId,
          content,
          messageType: "SYSTEM",
          metadata: metadata as Prisma.InputJsonValue | undefined,
          isRead: false,
        },
      }),
    ]);

    // Emit via Socket.IO if available
    if (global.io) {
      const serialized = {
        id: createdMessages[0].id,
        joinRequestId: createdMessages[0].joinRequestId,
        senderId: createdMessages[0].senderId,
        recipientId: createdMessages[0].recipientId,
        content: createdMessages[0].content,
        messageType: createdMessages[0].messageType,
        metadata: createdMessages[0].metadata,
        isRead: createdMessages[0].isRead,
        readAt: createdMessages[0].readAt?.toISOString() || null,
        createdAt: createdMessages[0].createdAt.toISOString(),
        updatedAt: createdMessages[0].updatedAt.toISOString(),
      };

      global.io.to(`chat:${joinRequestId}`).emit("chat:message", { message: serialized });
    }

    return {
      success: true,
      data: {
        id: createdMessages[0].id,
        joinRequestId: createdMessages[0].joinRequestId,
        senderId: createdMessages[0].senderId,
        recipientId: createdMessages[0].recipientId,
        content: createdMessages[0].content,
        messageType: "SYSTEM" as const,
        metadata: createdMessages[0].metadata as Record<string, unknown> | null,
        isRead: createdMessages[0].isRead,
        readAt: createdMessages[0].readAt?.toISOString() || null,
        createdAt: createdMessages[0].createdAt.toISOString(),
        updatedAt: createdMessages[0].updatedAt.toISOString(),
      },
    };
  } catch (error) {
    console.error("[Chat Actions] sendSystemMessage error:", error);
    return { success: false, error: "Failed to send system message" };
  }
}
