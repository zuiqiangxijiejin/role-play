import Link from "next/link";

import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-xl rounded-[32px] border border-line bg-white/5 p-8 shadow-glow">
      <h1 className="text-3xl font-semibold text-ink">注册</h1>
      <p className="mt-3 text-sm leading-7 text-mist">创建账号后，你就可以发布剧情卡并体验基于私有设定的互动小说游玩。</p>

      <div className="mt-8">
        <AuthForm mode="register" />
      </div>

      <p className="mt-6 text-sm text-mist">
        已经有账号？
        <Link href="/login" className="ml-2 text-amber-200 transition hover:text-white">
          去登录
        </Link>
      </p>
    </div>
  );
}
