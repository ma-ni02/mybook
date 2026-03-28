"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  userId: string;
  onClose: () => void;
  onAdded: () => void;
}

export default function AddBookModal({ userId, onClose, onAdded }: Props) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError(null);
    const supabase = createClient();

    let imageUrl: string | null = null;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const path = `${userId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("book-images")
        .upload(path, imageFile);
      if (uploadError) {
        setError("画像のアップロードに失敗しました");
        setLoading(false);
        return;
      }
      const { data: urlData } = supabase.storage
        .from("book-images")
        .getPublicUrl(path);
      imageUrl = urlData.publicUrl;
    }

    const { error: insertError } = await supabase.from("books").insert({
      user_id: userId,
      title: title.trim(),
      author: author.trim() || null,
      image_url: imageUrl,
    });

    if (insertError) {
      setError("本の追加に失敗しました");
      setLoading(false);
      return;
    }

    onAdded();
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-amber-100">
          <h2 className="text-lg font-bold text-amber-900">本を追加する</h2>
          <button onClick={onClose} className="text-amber-400 hover:text-amber-600 text-xl">
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>
          )}

          {/* Image upload */}
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-2">
              表紙画像（スクリーンショット等）
            </label>
            <div className="flex gap-4 items-start">
              {preview ? (
                <img
                  src={preview}
                  alt="preview"
                  className="w-20 h-28 object-cover rounded-lg shadow-md flex-shrink-0"
                />
              ) : (
                <div className="w-20 h-28 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0 text-amber-300 text-3xl border-2 border-dashed border-amber-200">
                  📷
                </div>
              )}
              <div className="flex-1">
                <label className="cursor-pointer inline-block bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                  画像を選択
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-amber-400 mt-2">
                  本の表紙のスクリーンショットを登録できます
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">
              タイトル <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例: 星の王子さま"
              className="w-full border border-amber-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">著者</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="例: サン＝テグジュペリ"
              className="w-full border border-amber-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-amber-700 hover:bg-amber-50 rounded-xl transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white font-semibold px-6 py-2 rounded-xl transition-colors"
            >
              {loading ? "追加中..." : "追加する"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
