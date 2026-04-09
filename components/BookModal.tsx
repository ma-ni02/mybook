"use client";
import { useState, useRef } from "react";

interface Book {
  id?: string;
  title: string;
  author?: string | null;
  imageUrl?: string | null;
  review?: string | null;
  memo?: string | null;
  rating?: number | null;
  readAt?: string | null;
}

interface Props {
  book: Book | null;
  isOwner: boolean;
  onClose: () => void;
  onSave: (book: Book) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export default function BookModal({ book, isOwner, onClose, onSave, onDelete }: Props) {
  const isNew = !book?.id;
  const [form, setForm] = useState<Book>(
    book || { title: "", author: "", imageUrl: "", review: "", memo: "", rating: null, readAt: null }
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (res.ok) setForm({ ...form, imageUrl: data.url });
    else setError(data.error || "アップロードに失敗しました");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("タイトルを入力してください"); return; }
    setSaving(true);
    setError("");
    try { await onSave(form); }
    catch { setError("保存に失敗しました"); }
    finally { setSaving(false); }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ background: "rgba(28,20,16,0.6)", backdropFilter: "blur(6px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto slide-up"
        style={{ background: "var(--white)", borderRadius: "4px" }}
      >
        {/* Modal header */}
        <div
          className="sticky top-0 flex justify-between items-center px-8 py-5 border-b z-10"
          style={{ borderColor: "var(--border)", background: "var(--white)" }}
        >
          <div>
            <p className="text-xs tracking-[0.2em] uppercase" style={{ color: "var(--accent)" }}>
              {isNew ? "Add Book" : isOwner ? "Edit" : "Review"}
            </p>
            <h2 className="serif text-lg font-normal mt-0.5" style={{ color: "var(--text)" }}>
              {isNew ? "本を追加する" : book?.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="transition-opacity hover:opacity-40"
            style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}
          >
            ✕
          </button>
        </div>

        <div className="px-8 py-6">
          {!isOwner ? (
            /* ── Read-only view ── */
            <div className="flex gap-7">
              {form.imageUrl ? (
                <img
                  src={form.imageUrl}
                  alt={form.title}
                  className="flex-shrink-0 object-cover"
                  style={{ width: "120px", height: "180px", borderRadius: "2px", boxShadow: "3px 3px 12px rgba(28,20,16,0.15)" }}
                />
              ) : (
                <div
                  className="flex-shrink-0 flex items-center justify-center"
                  style={{
                    width: "120px", height: "180px",
                    background: "var(--accent-ultra)", borderRadius: "2px",
                    color: "var(--text-muted)", fontSize: "0.7rem",
                  }}
                >
                  No Image
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="serif text-xl font-normal mb-1" style={{ color: "var(--text)" }}>{form.title}</h3>
                {form.author && (
                  <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>{form.author}</p>
                )}
                {form.rating && (
                  <div className="flex gap-1 mb-4">
                    {[1,2,3,4,5].map((n) => (
                      <div
                        key={n}
                        style={{
                          width: "6px", height: "6px", borderRadius: "50%",
                          background: form.rating! >= n ? "var(--accent)" : "var(--border)",
                        }}
                      />
                    ))}
                  </div>
                )}
                {form.readAt && (
                  <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
                    {new Date(form.readAt).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })} 読了
                  </p>
                )}
                {form.review && (
                  <div className="mb-4">
                    <p className="text-xs tracking-wider uppercase mb-2" style={{ color: "var(--accent)" }}>Review</p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text)" }}>{form.review}</p>
                  </div>
                )}
                {form.memo && (
                  <div
                    className="mt-4 px-4 py-3 border-l-2"
                    style={{ borderColor: "var(--accent-light)", background: "var(--accent-ultra)" }}
                  >
                    <p className="text-xs tracking-wider uppercase mb-2" style={{ color: "var(--accent)" }}>Memo</p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap italic" style={{ color: "var(--text-muted)" }}>
                      {form.memo}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ── Edit form ── */
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {/* Top: image + basic info */}
              <div className="flex gap-6">
                {/* Image upload */}
                <div
                  className="flex-shrink-0 cursor-pointer overflow-hidden flex items-center justify-center transition-opacity hover:opacity-80"
                  style={{
                    width: "110px", height: "165px",
                    background: form.imageUrl ? "transparent" : "var(--accent-ultra)",
                    borderRadius: "2px",
                    border: form.imageUrl ? "none" : `1.5px dashed var(--accent-light)`,
                    boxShadow: form.imageUrl ? "3px 3px 12px rgba(28,20,16,0.15)" : "none",
                  }}
                  onClick={() => fileRef.current?.click()}
                >
                  {form.imageUrl ? (
                    <img src={form.imageUrl} alt="cover" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center px-3">
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {uploading ? "uploading..." : "+ 画像"}
                      </p>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

                {/* Fields */}
                <div className="flex-1 flex flex-col gap-4">
                  <div>
                    <label className="block text-xs tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>タイトル</label>
                    <input
                      type="text"
                      placeholder="本のタイトル"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                      className="w-full pb-2 text-sm outline-none border-b bg-transparent"
                      style={{ borderColor: "var(--border)", color: "var(--text)" }}
                      onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                      onBlur={(e) => e.target.style.borderColor = "var(--border)"}
                    />
                  </div>
                  <div>
                    <label className="block text-xs tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>著者</label>
                    <input
                      type="text"
                      placeholder="著者名"
                      value={form.author || ""}
                      onChange={(e) => setForm({ ...form, author: e.target.value })}
                      className="w-full pb-2 text-sm outline-none border-b bg-transparent"
                      style={{ borderColor: "var(--border)", color: "var(--text)" }}
                      onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                      onBlur={(e) => e.target.style.borderColor = "var(--border)"}
                    />
                  </div>
                  <div>
                    <label className="block text-xs tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>評価</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setForm({ ...form, rating: form.rating === n ? null : n })}
                          className="transition-transform hover:scale-110"
                          style={{
                            width: "22px", height: "22px", borderRadius: "50%",
                            background: (form.rating || 0) >= n ? "var(--accent)" : "var(--border)",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>読了日</label>
                    <input
                      type="date"
                      value={form.readAt ? form.readAt.split("T")[0] : ""}
                      onChange={(e) => setForm({ ...form, readAt: e.target.value || null })}
                      className="w-full pb-2 text-sm outline-none border-b bg-transparent"
                      style={{ borderColor: "var(--border)", color: "var(--text)" }}
                      onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                      onBlur={(e) => e.target.style.borderColor = "var(--border)"}
                    />
                  </div>
                </div>
              </div>

              {/* Review */}
              <div>
                <label className="block text-xs tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>感想 · Review</label>
                <textarea
                  placeholder="この本についての感想を書きましょう..."
                  value={form.review || ""}
                  onChange={(e) => setForm({ ...form, review: e.target.value })}
                  rows={4}
                  className="w-full text-sm outline-none bg-transparent resize-none leading-relaxed border-b"
                  style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                  onBlur={(e) => e.target.style.borderColor = "var(--border)"}
                />
              </div>

              {/* Memo */}
              <div>
                <label className="block text-xs tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>メモ · 引用</label>
                <div
                  className="border-l-2 pl-4"
                  style={{ borderColor: "var(--accent-light)" }}
                >
                  <textarea
                    placeholder="気になったフレーズや個人的なメモ..."
                    value={form.memo || ""}
                    onChange={(e) => setForm({ ...form, memo: e.target.value })}
                    rows={3}
                    className="w-full text-sm outline-none bg-transparent resize-none leading-relaxed italic"
                    style={{ color: "var(--text-muted)" }}
                  />
                </div>
              </div>

              {error && <p className="text-xs" style={{ color: "#B85C5C" }}>{error}</p>}

              {/* Actions */}
              <div className="flex justify-between items-center pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                {!isNew && onDelete ? (
                  confirmDelete ? (
                    <div className="flex gap-3 items-center">
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>削除しますか？</span>
                      <button type="button" onClick={onDelete} className="text-xs underline" style={{ color: "#B85C5C" }}>削除する</button>
                      <button type="button" onClick={() => setConfirmDelete(false)} className="text-xs" style={{ color: "var(--text-muted)" }}>キャンセル</button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="text-xs tracking-wider transition-opacity hover:opacity-60"
                      style={{ color: "var(--text-muted)" }}
                    >
                      削除
                    </button>
                  )
                ) : <div />}

                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-8 py-2.5 text-sm tracking-wider transition-opacity hover:opacity-80 disabled:opacity-40"
                  style={{
                    background: "var(--text)",
                    color: "var(--white)",
                    borderRadius: "2px",
                    letterSpacing: "0.08em",
                  }}
                >
                  {saving ? "保存中..." : "保存する"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
