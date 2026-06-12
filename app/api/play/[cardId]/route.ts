import { NextRequest } from "next/server";

import { requireCurrentUser } from "@/lib/auth";
import { fail, handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getCardCharacterStates, getCardWorldEvents, getEffectiveCharacterStates, parseMessageMeta } from "@/lib/story-state";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ cardId: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { cardId } = await context.params;

    const card = await prisma.storyCard.findUnique({
      where: { id: cardId },
      include: {
        portraits: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    if (!card) {
      return fail("剧情卡不存在。", 404);
    }

    const [conversation, setting] = await Promise.all([
      prisma.conversation.upsert({
        where: {
          userId_cardId: {
            userId: user.id,
            cardId,
          },
        },
        update: {},
        create: {
          userId: user.id,
          cardId,
        },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      }),
      prisma.userCardSetting.findUnique({
        where: {
          userId_cardId: {
            userId: user.id,
            cardId,
          },
        },
      }),
    ]);

    return ok({
      card,
      conversation: {
        ...conversation,
        messages: conversation.messages.map((message) => ({
          ...message,
          meta: parseMessageMeta(message.metaJson),
        })),
      },
      setting,
      baseCharacterStates: getCardCharacterStates(card),
      effectiveCharacterStates: getEffectiveCharacterStates(card, setting),
      worldEvents: getCardWorldEvents(card),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
