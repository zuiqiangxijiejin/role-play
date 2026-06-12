import { NextRequest } from "next/server";

import { hashPassword, setSession } from "@/lib/auth";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { authSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const { username, password } = authSchema.parse(json);
    if (json.confirmPassword !== undefined && json.confirmPassword !== password) {
      throw new Error("两次输入的密码不一致。");
    }

    const exists = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (exists) {
      throw new Error("用户名已存在。");
    }

    const user = await prisma.user.create({
      data: {
        username,
        passwordHash: await hashPassword(password),
      },
      select: {
        id: true,
        username: true,
      },
    });

    await setSession(user.id);

    return ok({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
