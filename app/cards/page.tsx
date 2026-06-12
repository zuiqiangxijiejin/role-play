import Image from "next/image";
import Link from "next/link";

import { requirePageUser } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function CardsPage() {
  await requirePageUser();

  const cards = await prisma.storyCard.findMany({
    where: { visibility: "PUBLIC" },
    include: {
      author: {
        select: { username: true },
      },
      portraits: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-[32px] border border-line bg-white/5 p-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-amber-200/80">Story Card Plaza</p>
          <h1 className="mt-3 text-3xl font-semibold text-ink">剧情卡广场</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-mist">浏览公开剧情卡，进入详情页查看设定、角色立绘和作者信息，或直接开始一段属于自己的互动小说。</p>
        </div>
        <Link
          href="/cards/new"
          className="rounded-2xl bg-accent px-5 py-3 text-center font-medium text-dusk transition hover:bg-accentSoft"
        >
          创建剧情卡
        </Link>
      </div>

      {cards.length === 0 ? (
        <div className="rounded-[32px] border border-dashed border-line bg-white/5 p-10 text-center">
          <h2 className="text-2xl font-medium text-ink">还没有剧情卡</h2>
          <p className="mt-3 text-sm leading-7 text-mist">快来创建第一个吧。设定你的主角、世界观和开场剧情，也可以顺手为角色上传立绘。</p>
          <div className="mt-6">
            <Link
              href="/cards/new"
              className="rounded-2xl border border-line px-5 py-3 text-sm text-mist transition hover:border-white/20 hover:text-ink"
            >
              前往创建
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.id}
              href={`/cards/${card.id}`}
              className="overflow-hidden rounded-[28px] border border-line bg-white/5 transition hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.07]"
            >
              {card.portraits[0] ? (
                <div className="relative aspect-[16/9]">
                  <Image
                    src={card.portraits[0].imageUrl}
                    alt={card.portraits[0].characterName}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center bg-dusk/70 text-sm text-mist">
                  暂无角色立绘
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-medium text-ink">{card.title}</h2>
                  <span className="rounded-full border border-line px-3 py-1 text-xs text-mist">公开</span>
                </div>
                <p className="mt-4 text-sm leading-7 text-mist">{card.description}</p>
                <div className="mt-6 space-y-1 text-xs leading-6 text-mist">
                  <p>作者：{card.author.username}</p>
                  <p>创建时间：{formatDate(card.createdAt)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
