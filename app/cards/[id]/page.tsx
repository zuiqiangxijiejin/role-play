import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CardDeleteButton } from "@/components/card-delete-button";
import { requirePageUser } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { getCardCharacterStates, getCardWorldEvents } from "@/lib/story-state";
import { formatDate } from "@/lib/utils";

export default async function CardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser();
  const { id } = await params;

  const card = await prisma.storyCard.findUnique({
    where: { id },
    include: {
      author: {
        select: { id: true, username: true },
      },
      portraits: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!card) {
    notFound();
  }

  const sections = [
    { title: "简介", content: card.description },
    { title: "主角信息", content: `主角姓名：${card.protagonistName}\n\n${card.protagonistProfile}` },
    { title: "其他角色", content: card.otherCharacters },
    { title: "世界观", content: card.worldview },
    { title: "辅助提示词", content: card.extraPrompt },
    { title: "开场剧情", content: card.opening },
  ];
  const characterStates = getCardCharacterStates(card);
  const worldEvents = getCardWorldEvents(card);
  const isAuthor = user.id === card.authorId;

  return (
    <div className="space-y-6">
      <section className="rounded-[32px] border border-line bg-grain p-8 shadow-glow">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.3em] text-amber-200/80">Story Card</p>
            <h1 className="mt-3 text-4xl font-semibold text-ink">{card.title}</h1>
            <p className="mt-5 text-sm leading-7 text-mist">
              作者：{card.author.username} · 创建于 {formatDate(card.createdAt)}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={`/play/${card.id}`} className="rounded-2xl bg-accent px-6 py-3 text-center font-medium text-dusk transition hover:bg-accentSoft">
              进入游玩
            </Link>
            {isAuthor ? (
              <>
                <Link href={`/cards/${card.id}/edit`} className="rounded-2xl border border-line px-6 py-3 text-center text-mist transition hover:border-white/20 hover:text-ink">
                  编辑剧情卡
                </Link>
                <CardDeleteButton cardId={card.id} />
              </>
            ) : null}
          </div>
        </div>
      </section>

      {card.portraits.length > 0 ? (
        <section className="rounded-[32px] border border-line bg-white/5 p-6">
          <h2 className="text-2xl font-medium text-ink">角色立绘</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {card.portraits.map((portrait) => (
              <article key={portrait.id} className="overflow-hidden rounded-[28px] border border-line bg-dusk/60">
                <div className="relative aspect-[3/4]">
                  <Image src={portrait.imageUrl} alt={portrait.characterName} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-medium text-ink">{portrait.characterName}</h3>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="rounded-[32px] border border-line bg-white/5 p-6">
        <h2 className="text-2xl font-medium text-ink">角色状态栏模板</h2>
        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          {characterStates.map((state) => (
            <article key={state.id} className="rounded-[28px] border border-line bg-dusk/50 p-5">
              <h3 className="text-xl font-medium text-ink">{state.name}</h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-mist">
                等级：{state.level || "未设定"}{"\n"}
                年龄：{state.age || "未设定"}{"\n"}
                性别：{state.gender || "未设定"}{"\n"}
                背景：{state.background || "未设定"}{"\n"}
                身体状况：{state.physicalStatus || "未设定"}{"\n"}
                外阴：{state.vulvaStatus || "未设定"}{"\n"}
                肛门：{state.analStatus || "未设定"}{"\n"}
                阴道：{state.vaginalStatus || "未设定"}{"\n"}
                胸部：{state.breastStatus || "未设定"}{"\n"}
                子宫：{state.uterineStatus || "未设定"}{"\n"}
                肠道：{state.intestinalStatus || "未设定"}{"\n"}
                装备：{state.equipment || "未设定"}{"\n"}
                身份：{state.identity || "未设定"}{"\n"}
                名誉：{state.reputation || "未设定"}{"\n"}
                财产：{state.wealth || "未设定"}{"\n"}
                与主角关系：{state.relationshipToProtagonist || "未设定"}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[32px] border border-line bg-white/5 p-6">
        <h2 className="text-2xl font-medium text-ink">世界大事件</h2>
        {worldEvents.length === 0 ? (
          <p className="mt-4 text-sm leading-7 text-mist">作者暂未设置世界大事件。</p>
        ) : (
          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            {worldEvents.map((event) => (
              <article key={event.id} className="rounded-[28px] border border-line bg-dusk/50 p-5">
                <h3 className="text-xl font-medium text-ink">{event.title}</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-mist">{event.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {sections.map((section) => (
          <article key={section.title} className="rounded-[28px] border border-line bg-white/5 p-6">
            <h2 className="text-xl font-medium text-ink">{section.title}</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-mist">{section.content}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
