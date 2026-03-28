"use client";

import { useState } from "react";
import type { Book } from "@/lib/types";
import BookDetailModal from "./BookDetailModal";
import AddBookModal from "./AddBookModal";

interface Props {
  books: Book[];
  isOwner: boolean;
  userId?: string;
  username: string;
  displayName: string;
  onRefresh: () => void;
}

const SPINE_COLORS = [
  "bg-red-400",
  "bg-orange-400",
  "bg-amber-500",
  "bg-yellow-400",
  "bg-lime-500",
  "bg-emerald-500",
  "bg-teal-500",
  "bg-cyan-500",
  "bg-sky-500",
  "bg-blue-500",
  "bg-violet-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-rose-500",
];

function colorForBook(bookId: string): string {
  let hash = 0;
  for (let i = 0; i < bookId.length; i++) {
    hash = bookId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return SPINE_COLORS[Math.abs(hash) % SPINE_COLORS.length];
}

// Group books into rows of up to 8 books
function chunkBooks(books: Book[], size: number): Book[][] {
  const rows: Book[][] = [];
  for (let i = 0; i < books.length; i += size) {
    rows.push(books.slice(i, i + size));
  }
  return rows;
}

export default function Bookshelf({
  books,
  isOwner,
  userId,
  username,
  displayName,
  onRefresh,
}: Props) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const rows = chunkBooks(books, 8);

  function handleCopyLink() {
    navigator.clipboard.writeText(
      `${window.location.origin}/shelf/${username}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen pb-16">
      {/* Header */}
      <header className="bg-amber-800 text-white px-6 py-4 shadow-lg">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">📚 {displayName}の本棚</h1>
            <p className="text-amber-300 text-sm">@{username} · {books.length}冊</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyLink}
              className="bg-amber-600 hover:bg-amber-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
            >
              {copied ? "コピーしました ✓" : "🔗 シェア"}
            </button>
            {isOwner && (
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-white text-amber-800 hover:bg-amber-50 font-semibold text-sm px-4 py-2 rounded-lg transition-colors"
              >
                ＋ 本を追加
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Bookshelf */}
      <main className="max-w-5xl mx-auto px-4 pt-8">
        {books.length === 0 ? (
          <div className="text-center py-24 text-amber-400">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-lg font-medium text-amber-600">
              {isOwner ? "まだ本が登録されていません" : "本棚はまだ空です"}
            </p>
            {isOwner && (
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-6 bg-amber-700 hover:bg-amber-800 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                最初の本を追加する
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map((row, rowIdx) => (
              <div key={rowIdx}>
                {/* Books row */}
                <div className="flex items-end gap-2 px-4 pt-4">
                  {row.map((book) => (
                    <button
                      key={book.id}
                      onClick={() => setSelectedBook(book)}
                      className="group relative flex-1 min-w-0 flex flex-col items-center"
                      title={book.title}
                    >
                      {book.image_url ? (
                        <img
                          src={book.image_url}
                          alt={book.title}
                          className="w-full aspect-[2/3] object-cover rounded-t shadow-md group-hover:shadow-xl group-hover:-translate-y-2 transition-all duration-200"
                        />
                      ) : (
                        <div
                          className={`w-full aspect-[2/3] ${colorForBook(book.id)} rounded-t shadow-md group-hover:shadow-xl group-hover:-translate-y-2 transition-all duration-200 flex items-end justify-center pb-2`}
                        >
                          <span className="text-white text-[10px] font-bold text-center leading-tight px-1 rotate-0 line-clamp-4">
                            {book.title}
                          </span>
                        </div>
                      )}
                    </button>
                  ))}
                  {/* Fill empty slots */}
                  {Array.from({ length: 8 - row.length }).map((_, i) => (
                    <div key={`empty-${i}`} className="flex-1 min-w-0" />
                  ))}
                </div>
                {/* Shelf plank */}
                <div className="h-4 bg-gradient-to-b from-[#a0703a] to-[#7a5230] rounded shadow-md mx-0" />
                <div className="h-2 bg-[#5c3a1e] rounded-b shadow-inner mx-2" />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          isOwner={isOwner}
          onClose={() => setSelectedBook(null)}
          onUpdated={() => onRefresh()}
          onDeleted={() => {
            setSelectedBook(null);
            onRefresh();
          }}
        />
      )}
      {showAddModal && userId && (
        <AddBookModal
          userId={userId}
          onClose={() => setShowAddModal(false)}
          onAdded={() => {
            setShowAddModal(false);
            onRefresh();
          }}
        />
      )}
    </div>
  );
}
