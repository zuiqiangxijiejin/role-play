import { NextRequest } from "next/server";

import { requireCurrentUser } from "@/lib/auth";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { normalizeCharacterStates, normalizeHexMap, normalizeWorldEvents, serializeJson } from "@/lib/story-state";
import { cardSchema } from "@/lib/validators";

export async function GET() {
  try {
    await requireCurrentUser();

    const cards = await prisma.storyCard.findMany({
      where: { visibility: "PUBLIC" },
      include: {
        author: {
          select: {
            id: true,
            username: true,
          },
        },
        portraits: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ cards });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireCurrentUser();
    const data = cardSchema.parse(await request.json());
    const portraits = data.portraits.map((portrait, index) => ({
      characterName: portrait.characterName,
      imageUrl: portrait.imageUrl,
      sortOrder: portrait.sortOrder ?? index,
    }));
    const normalizedStates = normalizeCharacterStates(data.characterStates, portraits);
    const normalizedHexMap = normalizeHexMap(data.hexMap);
    const normalizedEvents = normalizeWorldEvents(data.worldEvents);

    const card = await prisma.storyCard.create({
      data: {
        title: data.title,
        description: data.description,
        protagonistName: data.protagonistName,
        protagonistProfile: data.protagonistProfile,
        otherCharacters: data.otherCharacters,
        worldview: data.worldview,
        extraPrompt: data.extraPrompt,
        opening: data.opening,
        defaultCharacterStatesJson: serializeJson(normalizedStates),
        hexMapJson: serializeJson(normalizedHexMap),
        worldEventsJson: serializeJson(normalizedEvents),
        visibility: "PUBLIC",
        authorId: user.id,
        portraits: {
          create: portraits,
        },
      },
      include: {
        portraits: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    return ok({ card }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
