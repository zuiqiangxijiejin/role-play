import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl rounded-[32px] border border-line bg-white/5 p-10 text-center">
      <h1 className="text-3xl font-semibold text-ink">页面不存在</h1>
      <p className="mt-4 text-sm leading-7 text-mist">你访问的内容可能已经被删除，或者链接地址有误。</p>
      <div className="mt-6">
        <Link
          href="/cards"
          className="rounded-2xl bg-accent px-5 py-3 font-medium text-dusk transition hover:bg-accentSoft"
        >
          返回剧情卡广场
        </Link>
      </div>
    </div>
  );
}
