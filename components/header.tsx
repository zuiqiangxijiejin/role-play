import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";

import { LogoutButton } from "./logout-button";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-line bg-dusk/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-semibold tracking-wide text-ink">
            Agent 剧情卡
          </Link>
          <nav className="hidden items-center gap-4 text-sm text-mist md:flex">
            <Link href="/cards" className="transition hover:text-ink">
              剧情卡广场
            </Link>
            {user ? (
              <Link href="/cards/new" className="transition hover:text-ink">
                创建剧情卡
              </Link>
            ) : null}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="rounded-full border border-line bg-white/5 px-3 py-1 text-mist">
                当前登录：<span className="text-ink">{user.username}</span>
              </span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-line px-4 py-2 text-mist transition hover:border-white/20 hover:text-ink"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-accent px-4 py-2 font-medium text-dusk transition hover:bg-accentSoft"
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
