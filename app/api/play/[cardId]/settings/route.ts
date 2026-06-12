import { NextRequest } from "next/server";

import { requireCurrentUser } from "@/lib/auth";
import { fail, handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getCardCharacterStates, getCardHexMap, getCardWorldEvents, normalizeCharacterStates, normalizeHexMap, serializeJson } from "@/lib/story-state";
import { playSettingsSchema } from "@/lib/validators";

export async function POST(
  request: NextRequest,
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

    const data = playSettingsSchema.parse(await request.json());
    const normalizedStates = normalizeCharacterStates(
      data.customCharacterStates.length > 0 ? data.customCharacterStates : getCardCharacterStates(card),
      card.portraits,
    ).map((state) => ({
      ...state,
      portraitUrl: state.portraitUrl || "",
    }));
    const normalizedHexMap = normalizeHexMap(data.customHexMap.length > 0 ? data.customHexMap : getCardHexMap(card));
    const validEventIds = new Set(getCardWorldEvents(card).map((event) => event.id));
    const selectedWorldEventIds = data.selectedWorldEventIds.filter((id) => validEventIds.has(id));

    const setting = await prisma.userCardSetting.upsert({
      where: {
        userId_cardId: {
          userId: user.id,
          cardId,
        },
      },
      update: {
        customProtagonistProfile: data.customProtagonistProfile.trim() || null,
        customOtherCharacters: data.customOtherCharacters.trim() || null,
        customWorldview: data.customWorldview.trim() || null,
        customExtraPrompt: data.customExtraPrompt.trim() || null,
        customCharacterStatesJson: serializeJson(normalizedStates),
        customHexMapJson: serializeJson(normalizedHexMap),
        selectedWorldEventsJson: serializeJson(selectedWorldEventIds),
        narrativePerspective: data.narrativePerspective,
      },
      create: {
        userId: user.id,
        cardId,
        customProtagonistProfile: data.customProtagonistProfile.trim() || null,
        customOtherCharacters: data.customOtherCharacters.trim() || null,
        customWorldview: data.customWorldview.trim() || null,
        customExtraPrompt: data.customExtraPrompt.trim() || null,
        customCharacterStatesJson: serializeJson(normalizedStates),
        customHexMapJson: serializeJson(normalizedHexMap),
        selectedWorldEventsJson: serializeJson(selectedWorldEventIds),
        narrativePerspective: data.narrativePerspective,
      },
    });

    return ok({ setting });
  } catch (error) {
    return handleApiError(error);
  }
}
