import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  const currentUser = await getSession();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { displayName, bio, avatarUrl, headerUrl } = await req.json();

  const user = await prisma.user.update({
    where: { id: currentUser.id },
    data: {
      ...(displayName !== undefined && { displayName }),
      ...(bio !== undefined && { bio }),
      ...(avatarUrl !== undefined && { avatarUrl }),
      ...(headerUrl !== undefined && { headerUrl }),
    },
    select: { id: true, username: true, displayName: true, bio: true, avatarUrl: true, headerUrl: true },
  });

  return NextResponse.json({ user });
}
