import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return fail(error.issues[0]?.message || "请求参数不合法。", 400);
  }

  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return fail("请先登录。", 401);
  }

  if (error instanceof Error) {
    return fail(error.message || "服务器开小差了。", 400);
  }

  return fail("服务器开小差了。", 500);
}
