import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  const currentUser = await getSession();
  if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { ids } = await req.json() as { ids: string[] };

  await Promise.all(
    ids.map((id: string, index: number) =>
      prisma.book.updateMany({
        where: { id, userId: currentUser.id },
        data: { position: index },
      })
    )
  );

  return NextResponse.json({ success: true });
}
