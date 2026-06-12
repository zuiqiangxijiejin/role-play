import { notFound } from "next/navigation";

import { PlayClient } from "@/components/play-client";
import { requirePageUser } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { getCardWorldEvents, getEffectiveCharacterStates, getEffectiveHexMap, parseMessageMeta } from "@/lib/story-state";

function getStringField(record: unknown, key: string) {
  if (record && typeof record === "object" && key in record) {
    const value = (record as Record<string, unknown>)[key];
    return typeof value === "string" ? value : null;
  }
  return null;
}

function getPerspectiveField(record: unknown) {
  const value = getStringField(record, "narrativePerspective");
  return value === "FIRST_PERSON" || value === "THIRD_PERSON" ? value : null;
}

type Perspective = "FIRST_PERSON" | "THIRD_PERSON";

export default async function PlayPage({
  params,
}: {
  params: Promise<{ cardId: string }>;
}) {
  const user = await requirePageUser();
  const { cardId } = await params;

  const card = await prisma.storyCard.findUnique({
    where: { id: cardId },
    include: {
      portraits: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!card) {
    notFound();
  }

  const [conversation, setting] = await Promise.all([
    prisma.conversation.upsert({
      where: { userId_cardId: { userId: user.id, cardId } },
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

  const compatibleSetting = setting
    ? {
        ...setting,
        customCharacterStatesJson: getStringField(setting, "customCharacterStatesJson"),
        selectedWorldEventsJson: getStringField(setting, "selectedWorldEventsJson"),
        narrativePerspective: getPerspectiveField(setting) as Perspective | null,
      }
    : null;

  const effectiveCharacterStates = getEffectiveCharacterStates(card, compatibleSetting);
  const effectiveHexMap = getEffectiveHexMap(card, setting);
  const worldEvents = getCardWorldEvents(card);
  const selectedWorldEventsJson = compatibleSetting?.selectedWorldEventsJson || null;
  let selectedWorldEventIds: string[] = [];
  try {
    selectedWorldEventIds = selectedWorldEventsJson ? (JSON.parse(selectedWorldEventsJson) as string[]) : [];
  } catch {
    selectedWorldEventIds = [];
  }

  return (
    <PlayClient
      card={card}
      worldEvents={worldEvents}
      initialMessages={conversation.messages.map((message) => {
        const metaJson = getStringField(message, "metaJson");

        return {
          id: message.id,
          role: message.role,
          content: message.content,
          createdAt: message.createdAt.toISOString(),
          choices: parseMessageMeta(metaJson).choices || [],
        };
      })}
      initialSettings={{
        customProtagonistProfile: setting?.customProtagonistProfile || "",
        customOtherCharacters: setting?.customOtherCharacters || "",
        customWorldview: setting?.customWorldview || "",
        customExtraPrompt: setting?.customExtraPrompt || "",
        customCharacterStates: effectiveCharacterStates,
        customHexMap: effectiveHexMap,
        narrativePerspective: (compatibleSetting?.narrativePerspective ?? "FIRST_PERSON") as Perspective,
        selectedWorldEventIds,
      }}
    />
  );
}
