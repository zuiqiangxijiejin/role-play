"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CardDeleteButton({ cardId }: { cardId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!window.confirm("确定删除这张剧情卡吗？相关的角色立绘、对话历史和私有设定也会一起删除。")) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/cards/${cardId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        alert(data.error || "删除失败，请稍后再试。");
        return;
      }

      router.push("/cards");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="rounded-2xl border border-rose-500/40 px-6 py-3 text-center text-rose-200 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "删除中..." : "删除剧情卡"}
    </button>
  );
}
