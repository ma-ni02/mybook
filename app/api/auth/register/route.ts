import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { username, email, password, displayName } = await req.json();

  if (!username || !email || !password) {
    return NextResponse.json({ error: "必須項目を入力してください" }, { status: 400 });
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return NextResponse.json({ error: "ユーザー名は英数字とアンダースコアのみ使用できます" }, { status: 400 });
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });

  if (existing) {
    return NextResponse.json({ error: "このユーザー名またはメールアドレスは既に使用されています" }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { username, email, passwordHash, displayName: displayName || username },
  });

  return NextResponse.json({ success: true, username: user.username });
}
