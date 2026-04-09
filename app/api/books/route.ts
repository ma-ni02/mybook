import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 12;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const username = searchParams.get("username");
  const offset = parseInt(searchParams.get("offset") || "0", 10);
  const limit = parseInt(searchParams.get("limit") || String(PAGE_SIZE), 10);
  if (!username) {
    return NextResponse.json({ error: "username is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true, displayName: true, bio: true, avatarUrl: true, headerUrl: true },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where: { userId: user.id },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      take: limit,
      skip: offset,
    }),
    prisma.book.count({ where: { userId: user.id } }),
  ]);

  return NextResponse.json({
    ...user,
    books,
    total,
    hasMore: offset + books.length < total,
  });
}

export async function POST(req: NextRequest) {
  const currentUser = await getSession();
  if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, author, imageUrl, review, memo, rating, readAt, size } = await req.json();
  if (!title) return NextResponse.json({ error: "タイトルは必須です" }, { status: 400 });

  const count = await prisma.book.count({ where: { userId: currentUser.id } });

  const book = await prisma.book.create({
    data: {
      userId: currentUser.id,
      title,
      author,
      imageUrl,
      review,
      memo,
      rating,
      size: size || "medium",
      position: count,
      readAt: readAt ? new Date(readAt) : null,
    },
  });

  return NextResponse.json(book);
}
