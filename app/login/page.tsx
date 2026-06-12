import Link from "next/link";

import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-xl rounded-[32px] border border-line bg-white/5 p-8 shadow-glow">
      <h1 className="text-3xl font-semibold text-ink">登录</h1>
      <p className="mt-3 text-sm leading-7 text-mist">登录后即可创建剧情卡、进入游玩，并保存你自己的剧情记录。</p>

      <div className="mt-8">
        <AuthForm mode="login" />
      </div>

      <p className="mt-6 text-sm text-mist">
        还没有账号？
        <Link href="/register" className="ml-2 text-amber-200 transition hover:text-white">
          去注册
        </Link>
      </p>
    </div>
  );
}
