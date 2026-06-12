import { NextRequest } from "next/server";

import { requireCurrentUser } from "@/lib/auth";
import { fail, handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ cardId: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { cardId } = await context.params;
    const card = await prisma.storyCard.findUnique({
      where: { id: cardId },
      select: { id: true },
    });

    if (!card) {
      return fail("剧情卡不存在。", 404);
    }

    const conversation = await prisma.conversation.upsert({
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
    });

    await prisma.message.deleteMany({
      where: {
        conversationId: conversation.id,
      },
    });

    return ok({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
