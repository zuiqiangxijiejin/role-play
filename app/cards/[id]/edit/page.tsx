import { notFound, redirect } from "next/navigation";

import { CardForm } from "@/components/card-form";
import { requirePageUser } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { getCardCharacterStates, getCardHexMap, getCardWorldEvents } from "@/lib/story-state";

export default async function EditCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser();
  const { id } = await params;

  const card = await prisma.storyCard.findUnique({
    where: { id },
    include: {
      portraits: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!card) {
    notFound();
  }

  if (card.authorId !== user.id) {
    redirect(`/cards/${card.id}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-amber-200/80">Edit Card</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">编辑剧情卡</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-mist">
          你可以在这里修改文本设定、角色状态栏模板、世界大事件和角色立绘。玩家的新局会从这些初始模板开始。
        </p>
      </div>

      <div className="rounded-[32px] border border-line bg-white/5 p-6 sm:p-8">
        <CardForm
          mode="edit"
          cardId={card.id}
          initialValues={{
            title: card.title,
            description: card.description,
            protagonistName: card.protagonistName,
            protagonistProfile: card.protagonistProfile,
            otherCharacters: card.otherCharacters,
            worldview: card.worldview,
            extraPrompt: card.extraPrompt,
            opening: card.opening,
            portraits: card.portraits.map((portrait) => ({
              id: portrait.id,
              characterName: portrait.characterName,
              imageUrl: portrait.imageUrl,
              sortOrder: portrait.sortOrder,
            })),
            characterStates: getCardCharacterStates(card),
            hexMap: getCardHexMap(card),
            worldEvents: getCardWorldEvents(card),
          }}
        />
      </div>
    </div>
  );
}
