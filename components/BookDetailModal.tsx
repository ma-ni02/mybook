"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Book, Note } from "@/lib/types";

interface Props {
  book: Book;
  onClose: () => void;
  onUpdated: () => void;
  onDeleted: () => void;
  isOwner: boolean;
}

const STARS = [1, 2, 3, 4, 5];

export default function BookDetailModal({
  book,
  onClose,
  onUpdated,
  onDeleted,
  isOwner,
}: Props) {
  const [note, setNote] = useState<Note | null>(null);
  const [content, setContent] = useState("");
  const [rating, setRating] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function fetchNote() {
      const supabase = createClient();
      const { data } = await supabase
        .from("notes")
        .select("*")
        .eq("book_id", book.id)
        .maybeSingle();
      if (data) {
        setNote(data);
        setContent(data.content || "");
        setRating(data.rating || 0);
      }
    }
    fetchNote();
  }, [book.id]);

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    if (note) {
      await supabase
        .from("notes")
        .update({ content, rating: rating || null, updated_at: new Date().toISOString() })
        .eq("id", note.id);
    } else {
      const { data } = await supabase
        .from("notes")
        .insert({ book_id: book.id, user_id: user.id, content, rating: rating || null })
        .select()
        .single();
      setNote(data);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onUpdated();
  }

  async function handleDelete() {
    if (!confirm(`「${book.title}」を本棚から削除しますか？`)) return;
    setDeleting(true);
    const supabase = createClient();
    if (book.image_url) {
      const path = book.image_url.split("/storage/v1/object/public/book-images/")[1];
      if (path) await supabase.storage.from("book-images").remove([path]);
    }
    await supabase.from("books").delete().eq("id", book.id);
    onDeleted();
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start gap-4 p-6 border-b border-amber-100">
          {book.image_url ? (
            <img
              src={book.image_url}
              alt={book.title}
              className="w-20 h-28 object-cover rounded-lg shadow-md flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-28 bg-amber-200 rounded-lg flex items-center justify-center flex-shrink-0 text-3xl">
              📖
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-amber-900 leading-tight">{book.title}</h2>
            {book.author && (
              <p className="text-amber-600 text-sm mt-1">{book.author}</p>
            )}
            <p className="text-amber-400 text-xs mt-2">
              {new Date(book.created_at).toLocaleDateString("ja-JP")} 登録
            </p>
          </div>
          <button onClick={onClose} className="text-amber-400 hover:text-amber-600 text-xl flex-shrink-0">
            ✕
          </button>
        </div>

        {/* Rating & Notes */}
        <div className="p-6 space-y-5">
          {/* Star rating */}
          {isOwner && (
            <div>
              <label className="block text-sm font-medium text-amber-800 mb-2">評価</label>
              <div className="flex gap-1">
                {STARS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setRating(rating === s ? 0 : s)}
                    className={`text-2xl transition-transform hover:scale-110 ${
                      s <= rating ? "text-amber-400" : "text-amber-200"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          )}
          {!isOwner && note?.rating && (
            <div>
              <p className="text-sm font-medium text-amber-800 mb-1">評価</p>
              <div className="flex gap-1">
                {STARS.map((s) => (
                  <span key={s} className={`text-xl ${s <= (note.rating || 0) ? "text-amber-400" : "text-amber-200"}`}>
                    ★
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-2">
              {isOwner ? "感想・メモ" : "感想・メモ"}
            </label>
            {isOwner ? (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                placeholder="この本の感想や覚えておきたいことを書いておこう..."
                className="w-full border border-amber-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
              />
            ) : (
              <p className="text-sm text-amber-800 whitespace-pre-wrap bg-amber-50 rounded-lg p-4 min-h-[80px]">
                {note?.content || "まだメモはありません"}
              </p>
            )}
          </div>

          {/* Actions */}
          {isOwner && (
            <div className="flex gap-3 justify-between pt-2">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="text-red-400 hover:text-red-600 text-sm disabled:opacity-50"
              >
                {deleting ? "削除中..." : "本棚から削除"}
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white font-semibold px-6 py-2 rounded-xl transition-colors text-sm"
              >
                {saved ? "保存しました ✓" : saving ? "保存中..." : "保存する"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
