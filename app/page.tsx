import Link from "next/link";

export default function HomePage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-[32px] border border-line bg-grain p-8 shadow-glow sm:p-10">
        <p className="text-sm uppercase tracking-[0.3em] text-amber-200/80">Interactive Storytelling</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          Agent 角色扮演剧情卡网页应用
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-mist">
          创建属于你的剧情卡，设定主角、角色群像与世界规则，再让玩家以“主角行动”推动故事。每位用户都能拥有自己的对话历史和私有改写设定，像在一部可持续展开的互动小说中游玩。
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/cards"
            className="rounded-2xl bg-accent px-6 py-3 text-center font-medium text-dusk transition hover:bg-accentSoft"
          >
            进入剧情卡广场
          </Link>
          <Link
            href="/register"
            className="rounded-2xl border border-line px-6 py-3 text-center text-mist transition hover:border-white/20 hover:text-ink"
          >
            注册并开始创作
          </Link>
        </div>
      </section>

      <section className="grid gap-4">
        {[
          {
            title: "剧情卡创作",
            desc: "用结构化表单整理主角、配角、世界观、开场剧情与提示词。",
          },
          {
            title: "私有游玩设定",
            desc: "每个用户都能在游玩时覆写自己的临时设定，不会影响原卡。",
          },
          {
            title: "小说式回复",
            desc: "通过服务端调用 DeepSeek API，生成连续、沉浸、偏小说化的剧情段落。",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-[28px] border border-line bg-white/5 p-6">
            <h2 className="text-xl font-medium text-ink">{item.title}</h2>
            <p className="mt-3 text-sm leading-7 text-mist">{item.desc}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
