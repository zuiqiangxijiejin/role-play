import { NextRequest } from "next/server";

import { requireCurrentUser } from "@/lib/auth";
import { createDeepSeekCompletion } from "@/lib/deepseek";
import { fail, handleApiError, ok } from "@/lib/http";
import { buildStoryPrompt } from "@/lib/prompt";
import { prisma } from "@/lib/prisma";
import { getEffectiveCharacterStates, getEffectiveHexMap, getSelectedWorldEvents, parseAssistantPayload, serializeJson } from "@/lib/story-state";
import { sendActionSchema } from "@/lib/validators";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ cardId: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { cardId } = await context.params;
    const { action } = sendActionSchema.parse(await request.json());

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

    const [conversation, userSetting] = await Promise.all([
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

    const currentCharacterStates = getEffectiveCharacterStates(card, userSetting);
    const currentHexMap = getEffectiveHexMap(card, userSetting);
    const selectedWorldEvents = getSelectedWorldEvents(card, userSetting);

    const userMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "USER",
        content: action,
      },
    });

    const recentMessages = await prisma.message.findMany({
      where: {
        conversationId: conversation.id,
        id: {
          not: userMessage.id,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    const history = recentMessages.reverse().map((message) => ({
      role: message.role,
      content: message.content,
    }));

    const prompt = buildStoryPrompt({
      card,
      userSetting,
      history,
      latestAction: action,
      characterStates: currentCharacterStates,
      selectedWorldEvents,
      hexMap: currentHexMap,
    });

    let rawAssistantContent = "";
    try {
      rawAssistantContent = await createDeepSeekCompletion([
        { role: "system", content: prompt.system },
        { role: "user", content: prompt.user },
      ]);
    } catch (error) {
      console.error(error);
      throw new Error("剧情生成失败，请检查 DeepSeek 配置或稍后再试。");
    }

    const parsedPayload = parseAssistantPayload(rawAssistantContent, currentCharacterStates, card.portraits);
    const storyContent =
      parsedPayload.story.length > 15000
        ? `${parsedPayload.story.slice(0, 15000)}\n\n[Output truncated at 15000 characters]`
        : parsedPayload.story;

    const assistantMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "ASSISTANT",
        content: storyContent,
        metaJson: serializeJson({
          choices: parsedPayload.choices,
        }),
      },
    });

    await prisma.userCardSetting.upsert({
      where: {
        userId_cardId: {
          userId: user.id,
          cardId,
        },
      },
      update: {
        customCharacterStatesJson: serializeJson(parsedPayload.characterStates),
      },
      create: {
        userId: user.id,
        cardId,
        customCharacterStatesJson: serializeJson(parsedPayload.characterStates),
      },
    });

    return ok({
      userMessage: {
        ...userMessage,
        createdAt: userMessage.createdAt.toISOString(),
      },
      assistantMessage: {
        ...assistantMessage,
        createdAt: assistantMessage.createdAt.toISOString(),
        choices: parsedPayload.choices,
      },
      characterStates: parsedPayload.characterStates,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
