"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (mode === "register" && password !== confirmPassword) {
      setError("两次输入的密码不一致。");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          confirmPassword: mode === "register" ? confirmPassword : undefined,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "请求失败，请稍后重试。");
        return;
      }

      router.push("/cards");
      router.refresh();
    } catch {
      setError("网络异常，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="username" className="text-sm text-mist">
          用户名
        </label>
        <input
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-ink outline-none transition focus:border-accent"
          placeholder="输入用户名"
          minLength={3}
          maxLength={24}
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm text-mist">
          密码
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-ink outline-none transition focus:border-accent"
          placeholder="至少 6 位密码"
          minLength={6}
          required
        />
      </div>

      {mode === "register" ? (
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm text-mist">
            确认密码
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full rounded-2xl border border-line bg-white/5 px-4 py-3 text-ink outline-none transition focus:border-accent"
            placeholder="再次输入密码"
            minLength={6}
            required
          />
        </div>
      ) : null}

      {error ? <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-accent px-5 py-3 font-medium text-dusk transition hover:bg-accentSoft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "提交中..." : mode === "login" ? "登录" : "注册"}
      </button>
    </form>
  );
}
