import { NextRequest } from "next/server";

import { requireCurrentUser } from "@/lib/auth";
import { fail, handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { normalizeCharacterStates, normalizeHexMap, normalizeWorldEvents, serializeJson } from "@/lib/story-state";
import { cardSchema } from "@/lib/validators";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireCurrentUser();
    const { id } = await context.params;

    const card = await prisma.storyCard.findUnique({
      where: { id },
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
    });

    if (!card) {
      return fail("剧情卡不存在。", 404);
    }

    return ok({ card });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { id } = await context.params;
    const existing = await prisma.storyCard.findUnique({
      where: { id },
    });

    if (!existing) {
      return fail("剧情卡不存在。", 404);
    }

    if (existing.authorId !== user.id) {
      return fail("你没有权限编辑这张剧情卡。", 403);
    }

    const data = cardSchema.parse(await request.json());
    const portraits = data.portraits.map((portrait, index) => ({
      characterName: portrait.characterName,
      imageUrl: portrait.imageUrl,
      sortOrder: portrait.sortOrder ?? index,
    }));
    const normalizedStates = normalizeCharacterStates(data.characterStates, portraits);
    const normalizedHexMap = normalizeHexMap(data.hexMap);
    const normalizedEvents = normalizeWorldEvents(data.worldEvents);

    const card = await prisma.storyCard.update({
      where: { id },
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
        portraits: {
          deleteMany: {},
          create: portraits,
        },
      },
      include: {
        portraits: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    return ok({ card });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireCurrentUser();
    const { id } = await context.params;
    const existing = await prisma.storyCard.findUnique({ where: { id } });

    if (!existing) {
      return fail("剧情卡不存在。", 404);
    }

    if (existing.authorId !== user.id) {
      return fail("你没有权限删除这张剧情卡。", 403);
    }

    await prisma.storyCard.delete({ where: { id } });
    return ok({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
