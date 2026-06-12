import { CardForm } from "@/components/card-form";
import { requirePageUser } from "@/lib/guards";

export default async function NewCardPage() {
  await requirePageUser();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-amber-200/80">Create Card</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">创建剧情卡</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-mist">
          把主角、角色状态、世界观、可能触发的大事件和立绘都整理进这张剧情卡里，方便玩家进入后直接沉浸游玩。
        </p>
      </div>

      <div className="rounded-[32px] border border-line bg-white/5 p-6 sm:p-8">
        <CardForm mode="create" />
      </div>
    </div>
  );
}
