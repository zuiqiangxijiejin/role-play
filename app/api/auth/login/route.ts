import { NextRequest } from "next/server";

import { setSession, verifyPassword } from "@/lib/auth";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { authSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const { username, password } = authSchema.parse(json);

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      throw new Error("用户名或密码错误。");
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new Error("用户名或密码错误。");
    }

    await setSession(user.id);

    return ok({
      user: {
        id: user.id,
        username: user.username,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
