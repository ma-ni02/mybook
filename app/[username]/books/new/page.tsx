"use client";
import { useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";

export default function NewBookPage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;

  const [form, setForm] = useState({
    title: "", author: "", imageUrl: "", review: "", memo: "",
    rating: null as number | null, readAt: null as string | null,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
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
    if (res.ok) setForm((f) => ({ ...f, imageUrl: data.url }));
    else setError(data.error || "アップロードに失敗しました");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("タイトルを入力してください"); return; }
    setSaving(true);
    setError("");
    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, readAt: form.readAt || null }),
    });
    setSaving(false);
    if (res.ok) router.push(`/${username}`);
    else { const d = await res.json(); setError(d.error || "保存に失敗しました"); }
  };

  return (
    <div className="min-h-screen" style={{ background: "#F5F5F5" }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 flex items-center justify-between px-5 py-4 border-b"
        style={{ background: "#F5F5F5", borderColor: "#E8DFDB" }}
      >
        <button
          onClick={() => router.push(`/${username}`)}
          className="flex items-center gap-2 text-sm transition-opacity hover:opacity-60"
          style={{ color: "#7A6E69" }}
        >
          <span style={{ fontSize: "1.1rem", lineHeight: 1 }}>←</span>
          <span className="tracking-wide">Library</span>
        </button>
        <p className="text-xs tracking-[0.2em] uppercase" style={{ color: "#C4897A" }}>Add Book</p>
        <div style={{ width: 60 }} />
      </header>

      <main className="max-w-xl mx-auto px-5 py-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-7">
          {/* Cover + basic fields */}
          <div className="flex gap-6">
            <div
              className="flex-shrink-0 cursor-pointer overflow-hidden flex items-center justify-center transition-opacity hover:opacity-80"
              style={{
                width: "110px", height: "156px",
                background: form.imageUrl ? "transparent" : "#F7EFEC",
                borderRadius: "6px",
                border: form.imageUrl ? "none" : "1.5px dashed #EDD5CB",
                boxShadow: form.imageUrl ? "3px 3px 16px rgba(28,20,16,0.15)" : "none",
              }}
              onClick={() => fileRef.current?.click()}
            >
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="cover" className="w-full h-full object-cover" />
              ) : (
                <p className="text-xs text-center px-3" style={{ color: "#7A6E69" }}>
                  {uploading ? "uploading..." : "+ 画像"}
                </p>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

            <div className="flex-1 flex flex-col gap-4">
              <div>
                <label className="block text-xs tracking-wider mb-1.5" style={{ color: "#7A6E69" }}>タイトル</label>
                <input
                  type="text" placeholder="本のタイトル" value={form.title} required
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full pb-2 text-sm outline-none border-b bg-transparent"
                  style={{ borderColor: "#E8DFDB", color: "#1C1410" }}
                  onFocus={(e) => (e.target.style.borderColor = "#C4897A")}
                  onBlur={(e) => (e.target.style.borderColor = "#E8DFDB")}
                />
              </div>
              <div>
                <label className="block text-xs tracking-wider mb-1.5" style={{ color: "#7A6E69" }}>著者</label>
                <input
                  type="text" placeholder="著者名" value={form.author}
                  onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                  className="w-full pb-2 text-sm outline-none border-b bg-transparent"
                  style={{ borderColor: "#E8DFDB", color: "#1C1410" }}
                  onFocus={(e) => (e.target.style.borderColor = "#C4897A")}
                  onBlur={(e) => (e.target.style.borderColor = "#E8DFDB")}
                />
              </div>
              <div>
                <label className="block text-xs tracking-wider mb-2" style={{ color: "#7A6E69" }}>評価</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map((n) => (
                    <button
                      key={n} type="button"
                      onClick={() => setForm((f) => ({ ...f, rating: f.rating === n ? null : n }))}
                      className="transition-transform hover:scale-110"
                      style={{ width: "22px", height: "22px", borderRadius: "50%",
                        background: (form.rating || 0) >= n ? "#C4897A" : "#E8DFDB" }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs tracking-wider mb-1.5" style={{ color: "#7A6E69" }}>読了日</label>
                <input
                  type="date" value={form.readAt || ""}
                  onChange={(e) => setForm((f) => ({ ...f, readAt: e.target.value || null }))}
                  className="w-full pb-2 text-sm outline-none border-b bg-transparent"
                  style={{ borderColor: "#E8DFDB", color: "#1C1410" }}
                  onFocus={(e) => (e.target.style.borderColor = "#C4897A")}
                  onBlur={(e) => (e.target.style.borderColor = "#E8DFDB")}
                />
              </div>
            </div>
          </div>

          {/* Review */}
          <div>
            <label className="block text-xs tracking-wider mb-2" style={{ color: "#7A6E69" }}>感想 · Review</label>
            <textarea
              placeholder="この本についての感想を書きましょう..." value={form.review}
              onChange={(e) => setForm((f) => ({ ...f, review: e.target.value }))}
              rows={5}
              className="w-full text-sm outline-none bg-transparent resize-none leading-relaxed border-b"
              style={{ borderColor: "#E8DFDB", color: "#1C1410" }}
              onFocus={(e) => (e.target.style.borderColor = "#C4897A")}
              onBlur={(e) => (e.target.style.borderColor = "#E8DFDB")}
            />
          </div>

          {/* Memo */}
          <div>
            <label className="block text-xs tracking-wider mb-2" style={{ color: "#7A6E69" }}>メモ · 引用</label>
            <div className="border-l-2 pl-4" style={{ borderColor: "#EDD5CB" }}>
              <textarea
                placeholder="気になったフレーズや個人的なメモ..." value={form.memo}
                onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
                rows={3}
                className="w-full text-sm outline-none bg-transparent resize-none leading-relaxed italic"
                style={{ color: "#7A6E69" }}
              />
            </div>
          </div>

          {error && <p className="text-xs" style={{ color: "#B85C5C" }}>{error}</p>}

          <div className="flex justify-end pt-4 border-t" style={{ borderColor: "#E8DFDB" }}>
            <button
              type="submit" disabled={saving || uploading}
              className="px-8 py-2.5 text-sm tracking-wider transition-opacity hover:opacity-80 disabled:opacity-40"
              style={{ background: "#1C1410", color: "#FAF8F6", borderRadius: "2px", letterSpacing: "0.08em", border: "none", cursor: "pointer" }}
            >
              {saving ? "保存中..." : "保存する"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
