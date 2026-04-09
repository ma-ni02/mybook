import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  // Dev shortcut: email="test" password="test" logs in as the first user
  if (process.env.NODE_ENV !== "production" && email === "test" && password === "test") {
    const firstUser = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
    if (firstUser) {
      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await prisma.session.create({ data: { userId: firstUser.id, token, expiresAt } });
      const response = NextResponse.json({ success: true, username: firstUser.username });
      response.cookies.set("session", token, {
        httpOnly: true, secure: false, sameSite: "lax", expires: expiresAt,
      });
      return response;
    }
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "メールアドレスまたはパスワードが間違っています" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "メールアドレスまたはパスワードが間違っています" }, { status: 401 });
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  await prisma.session.create({ data: { userId: user.id, token, expiresAt } });

  const response = NextResponse.json({ success: true, username: user.username });
  response.cookies.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
  });

  return response;
}
