"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";

interface Book {
  id: string;
  title: string;
  author?: string | null;
  imageUrl?: string | null;
  rating?: number | null;
  readAt?: string | null;
  size?: string | null;
  user?: { username: string };
}

interface Note {
  id: string;
  review?: string | null;
  memo?: string | null;
  createdAt: string;
}

interface NoteCardProps {
  note: Note;
  isOwner: boolean;
  onSave: (id: string, review: string, memo: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const paperBg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E"), linear-gradient(135deg, #FDFAF7 0%, #F8F3EE 50%, #FAF6F1 100%)`;
const paperStyle = {
  background: paperBg,
  borderRadius: "3px" as const,
  boxShadow: "2px 3px 10px rgba(28,20,16,0.10), 0 1px 3px rgba(28,20,16,0.06), inset 0 0 0 0.5px rgba(28,20,16,0.05)",
  borderTop: "1px solid rgba(255,255,255,0.9)",
  borderLeft: "1px solid rgba(255,255,255,0.7)",
};

function NoteModal({ note, isOwner, onClose, onSave, onDelete }: {
  note: Note; isOwner: boolean; onClose: () => void;
  onSave: (id: string, review: string, memo: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [review, setReview] = useState(note.review || "");
  const [memo, setMemo] = useState(note.memo || "");
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  const date = new Date(note.createdAt).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" });

  const handleSave = async () => {
    setSaving(true);
    await onSave(note.id, review, memo);
    setSaving(false);
    setEditing(false);
  };

  const handleDelete = async () => {
    await onDelete(note.id);
    onClose();
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(28,20,16,0.55)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: "24px",
      }}
    >
      <div style={{ ...paperStyle, width: "100%", maxWidth: "480px", padding: "36px 32px", position: "relative", maxHeight: "85vh", overflowY: "auto" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "16px", right: "18px", background: "none", border: "none", cursor: "pointer", color: "#B0A8A3", fontSize: "1.1rem", lineHeight: 1 }}>✕</button>
        <p style={{ fontSize: "0.65rem", color: "#B0A8A3", letterSpacing: "0.12em", marginBottom: "28px" }}>{date}</p>

        {editing ? (
          /* ── Edit mode inside modal ── */
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div>
              <p style={{ fontSize: "0.65rem", color: "#C4897A", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "8px" }}>メモ・引用</p>
              <div style={{ borderLeft: "2px solid #EDD5CB", paddingLeft: "12px" }}>
                <textarea
                  value={memo} onChange={(e) => setMemo(e.target.value)}
                  placeholder="引用やメモ..." rows={6} autoFocus
                  style={{ width: "100%", fontSize: "0.9rem", color: "#1C1410", background: "transparent", border: "none", outline: "none", resize: "none", lineHeight: 1.8, fontStyle: "italic" }}
                />
              </div>
            </div>
            <div>
              <p style={{ fontSize: "0.65rem", color: "#C4897A", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "8px" }}>感想</p>
              <textarea
                value={review} onChange={(e) => setReview(e.target.value)}
                placeholder="感想を書く..." rows={4}
                style={{ width: "100%", fontSize: "0.85rem", color: "#1C1410", background: "transparent", border: "none", borderBottom: "1px solid #E8DFDB", outline: "none", resize: "none", lineHeight: 1.8 }}
                onFocus={(e) => (e.target.style.borderBottomColor = "#C4897A")}
                onBlur={(e) => (e.target.style.borderBottomColor = "#E8DFDB")}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "12px", borderTop: "1px solid #E8DFDB" }}>
              {confirmDel ? (
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <span style={{ fontSize: "0.72rem", color: "#7A6E69" }}>削除しますか？</span>
                  <button onClick={handleDelete} style={{ fontSize: "0.72rem", color: "#B85C5C", textDecoration: "underline", background: "none", border: "none", cursor: "pointer" }}>削除する</button>
                  <button onClick={() => setConfirmDel(false)} style={{ fontSize: "0.72rem", color: "#7A6E69", background: "none", border: "none", cursor: "pointer" }}>戻る</button>
                </div>
              ) : (
                <button onClick={() => setConfirmDel(true)} style={{ fontSize: "0.72rem", color: "#B0A8A3", background: "none", border: "none", cursor: "pointer" }}>削除</button>
              )}
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => { setEditing(false); setReview(note.review || ""); setMemo(note.memo || ""); }}
                  style={{ fontSize: "0.78rem", color: "#7A6E69", background: "none", border: "none", cursor: "pointer" }}>キャンセル</button>
                <button onClick={handleSave} disabled={saving}
                  style={{ fontSize: "0.78rem", color: "#FAF8F6", background: "#1C1410", border: "none", borderRadius: "2px", padding: "6px 20px", cursor: "pointer", opacity: saving ? 0.5 : 1 }}>
                  {saving ? "保存中..." : "保存する"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ── View mode ── */
          <>
            {memo && (
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "28px" }}>
                <p style={{
                  writingMode: "vertical-rl", textOrientation: "mixed",
                  fontSize: "1rem", color: "#1C1410", lineHeight: 2.2,
                  letterSpacing: "0.12em", whiteSpace: "pre-wrap",
                  maxHeight: "320px", overflow: "hidden",
                }}>
                  {memo}
                </p>
              </div>
            )}
            {memo && review && <div style={{ borderTop: "1px solid #E8DFDB", marginBottom: "16px" }} />}
            {review && (
              <p style={{ fontSize: "0.75rem", color: "#7A6E69", lineHeight: 1.8, whiteSpace: "pre-wrap", fontStyle: "italic" }}>
                {review}
              </p>
            )}
            {isOwner && (
              <button onClick={() => setEditing(true)}
                style={{ marginTop: "20px", fontSize: "0.72rem", color: "#C4897A", background: "none", border: "1px solid #EDD5CB", borderRadius: "20px", padding: "4px 14px", cursor: "pointer" }}>
                編集する
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function NoteCard({ note, isOwner, onSave, onDelete }: NoteCardProps) {
  const [showModal, setShowModal] = useState(false);
  const [review, setReview] = useState(note.review || "");
  const [memo, setMemo] = useState(note.memo || "");

  const date = new Date(note.createdAt).toLocaleDateString("ja-JP", {
    month: "short", day: "numeric",
  });

  return (
    <>
      {showModal && (
        <NoteModal
          note={{ ...note, review, memo }}
          isOwner={isOwner}
          onClose={() => setShowModal(false)}
          onSave={async (id, r, m) => { await onSave(id, r, m); setReview(r); setMemo(m); }}
          onDelete={onDelete}
        />
      )}
      <div
        style={{
          ...paperStyle,
          width: "200px",
          height: "260px",
          flexShrink: 0,
          padding: "18px 16px",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          cursor: "pointer",
          transition: "transform 0.15s ease, box-shadow 0.15s ease",
        }}
        onClick={() => setShowModal(true)}
        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "4px 8px 20px rgba(28,20,16,0.15), 0 1px 3px rgba(28,20,16,0.06)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.transform = "none"; (e.currentTarget as HTMLDivElement).style.boxShadow = paperStyle.boxShadow; }}
      >
      {/* Date */}
      <p style={{ fontSize: "0.6rem", color: "#B0A8A3", letterSpacing: "0.1em", marginBottom: "8px" }}>{date}</p>

      {/* Display mode: memo縦書き + 感想左下 */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0 }}>
        <div style={{ flex: 1, display: "flex", justifyContent: "center", overflow: "hidden", minHeight: 0 }}>
          {memo ? (
            <p style={{
              writingMode: "vertical-rl",
              textOrientation: "mixed",
              fontSize: "0.82rem",
              color: "#2C2018",
              lineHeight: 2,
              letterSpacing: "0.1em",
              whiteSpace: "pre-wrap",
              overflow: "hidden",
              maxHeight: "100%",
            }}>
              {memo}
            </p>
          ) : (
            <p style={{ fontSize: "0.75rem", color: "#C4B8B2", alignSelf: "center", margin: "auto" }}>（メモなし）</p>
          )}
        </div>
        {review && (
          <p style={{
            fontSize: "0.62rem",
            color: "#9A8E88",
            lineHeight: 1.6,
            fontStyle: "italic",
            marginTop: "10px",
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical" as const,
          }}>
            {review}
          </p>
        )}
      </div>
      </div>
    </>
  );
}

export default function BookPage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;
  const bookId = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "", author: "", imageUrl: "", rating: null as number | null, readAt: null as string | null,
  });
  const [notes, setNotes] = useState<Note[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [addingNote, setAddingNote] = useState(false);
  const [newNote, setNewNote] = useState({ review: "", memo: "" });
  const fileRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isOwner = currentUsername === username;

  useEffect(() => {
    const load = async () => {
      const [bookRes, meRes, notesRes] = await Promise.all([
        fetch(`/api/books/${bookId}`),
        fetch("/api/auth/me"),
        fetch(`/api/books/${bookId}/notes`),
      ]);
      if (!bookRes.ok) { router.push(`/${username}`); return; }
      const bookData: Book = await bookRes.json();
      const meData = await meRes.json();
      const notesData: Note[] = await notesRes.json();

      setBook(bookData);
      setForm({
        title: (bookData as any).title,
        author: (bookData as any).author || "",
        imageUrl: (bookData as any).imageUrl || "",
        rating: (bookData as any).rating ?? null,
        readAt: (bookData as any).readAt ? (bookData as any).readAt.split("T")[0] : null,
      });
      setNotes(notesData);
      setCurrentUsername(meData.user?.username || null);
      setLoading(false);
    };
    load();
  }, [bookId, username, router]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) setForm((f) => ({ ...f, imageUrl: data.url }));
    else setError(data.error || "アップロードに失敗しました");
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!form.title.trim()) { setError("タイトルを入力してください"); return; }
    setSaving(true);
    setError("");
    const res = await fetch(`/api/books/${bookId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, readAt: form.readAt || null }),
    });
    setSaving(false);
    if (res.ok) router.push(`/${username}`);
    else setError("保存に失敗しました");
  };

  const handleDelete = async () => {
    await fetch(`/api/books/${bookId}`, { method: "DELETE" });
    router.push(`/${username}`);
  };

  const handleSaveNote = async (id: string, review: string, memo: string) => {
    const res = await fetch(`/api/books/${bookId}/notes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ review, memo }),
    });
    if (res.ok) {
      const updated: Note = await res.json();
      setNotes((prev) => prev.map((n) => n.id === id ? updated : n));
    }
  };

  const handleDeleteNote = async (id: string) => {
    await fetch(`/api/books/${bookId}/notes/${id}`, { method: "DELETE" });
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAddNote = async () => {
    const res = await fetch(`/api/books/${bookId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newNote),
    });
    if (res.ok) {
      const created: Note = await res.json();
      setNotes((prev) => [...prev, created]);
      setNewNote({ review: "", memo: "" });
      setAddingNote(false);
      setTimeout(() => {
        scrollRef.current?.scrollTo({ left: scrollRef.current.scrollWidth, behavior: "smooth" });
      }, 100);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "#F5F5F5" }}>
        <div className="w-8 h-8 rounded-full border-2 animate-spin"
          style={{ borderColor: "#E0D6D0", borderTopColor: "#C4897A" }} />
      </div>
    );
  }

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
        <p className="text-xs tracking-[0.2em] uppercase" style={{ color: "#C4897A" }}>
          {isOwner ? "Edit" : "Review"}
        </p>
        <div style={{ width: 60 }} />
      </header>

      <main style={{ maxWidth: "600px", margin: "0 auto", padding: "32px 20px 80px" }}>
        {/* ── Book info form / display ── */}
        <form onSubmit={isOwner ? handleSubmit : undefined} style={{ marginBottom: "40px" }}>
          <div className="flex flex-col sm:flex-row" style={{ gap: "20px", marginBottom: "24px" }}>
            {/* Cover */}
            <div
              onClick={() => isOwner && fileRef.current?.click()}
              className="self-center sm:self-auto flex-shrink-0"
              style={{
                width: "200px", height: "284px",
                borderRadius: "6px", overflow: "hidden",
                background: form.imageUrl ? "transparent" : "#F7EFEC",
                border: form.imageUrl ? "none" : "1.5px dashed #EDD5CB",
                boxShadow: form.imageUrl ? "3px 3px 16px rgba(28,20,16,0.15)" : "none",
                cursor: isOwner ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="cover" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <p style={{ fontSize: "0.72rem", color: "#7A6E69", textAlign: "center", padding: "0 8px" }}>
                  {uploading ? "..." : isOwner ? "+ 画像" : ""}
                </p>
              )}
            </div>
            {isOwner && <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />}

            {/* Fields */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.65rem", color: "#7A6E69", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>タイトル</label>
                {isOwner ? (
                  <input type="text" value={form.title} required onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="本のタイトル"
                    style={{ width: "100%", fontSize: "0.9rem", color: "#1C1410", background: "transparent", border: "none", borderBottom: "1px solid #E8DFDB", outline: "none", paddingBottom: "4px" }}
                    onFocus={(e) => (e.target.style.borderBottomColor = "#C4897A")}
                    onBlur={(e) => (e.target.style.borderBottomColor = "#E8DFDB")}
                  />
                ) : (
                  <p style={{ fontSize: "0.95rem", color: "#1C1410", fontWeight: 500 }}>{form.title}</p>
                )}
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.65rem", color: "#7A6E69", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>著者</label>
                {isOwner ? (
                  <input type="text" value={form.author || ""} onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                    placeholder="著者名"
                    style={{ width: "100%", fontSize: "0.85rem", color: "#1C1410", background: "transparent", border: "none", borderBottom: "1px solid #E8DFDB", outline: "none", paddingBottom: "4px" }}
                    onFocus={(e) => (e.target.style.borderBottomColor = "#C4897A")}
                    onBlur={(e) => (e.target.style.borderBottomColor = "#E8DFDB")}
                  />
                ) : (
                  <p style={{ fontSize: "0.85rem", color: "#7A6E69" }}>{form.author}</p>
                )}
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.65rem", color: "#7A6E69", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>評価</label>
                <div style={{ display: "flex", gap: "6px" }}>
                  {[1,2,3,4,5].map((n) => (
                    <button key={n} type="button"
                      onClick={() => isOwner && setForm((f) => ({ ...f, rating: f.rating === n ? null : n }))}
                      style={{ width: "18px", height: "18px", borderRadius: "50%", border: "none", cursor: isOwner ? "pointer" : "default",
                        background: (form.rating || 0) >= n ? "#C4897A" : "#E8DFDB",
                        transform: "scale(1)", transition: "transform 0.1s" }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.65rem", color: "#7A6E69", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>読了日</label>
                {isOwner ? (
                  <input type="date" value={form.readAt || ""} onChange={(e) => setForm((f) => ({ ...f, readAt: e.target.value || null }))}
                    style={{ fontSize: "0.8rem", color: "#1C1410", background: "transparent", border: "none", borderBottom: "1px solid #E8DFDB", outline: "none", paddingBottom: "4px" }}
                    onFocus={(e) => (e.target.style.borderBottomColor = "#C4897A")}
                    onBlur={(e) => (e.target.style.borderBottomColor = "#E8DFDB")}
                  />
                ) : form.readAt ? (
                  <p style={{ fontSize: "0.8rem", color: "#7A6E69" }}>
                    {new Date(form.readAt).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })} 読了
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          {error && <p style={{ fontSize: "0.75rem", color: "#B85C5C", marginBottom: "12px" }}>{error}</p>}
        </form>

        {/* ── Notes section ── */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <p style={{ fontSize: "0.7rem", color: "#7A6E69", letterSpacing: "0.15em", textTransform: "uppercase" }}>
              ノート {notes.length > 0 && `· ${notes.length}`}
            </p>
            {isOwner && (
              <button
                onClick={() => setAddingNote(true)}
                style={{ fontSize: "0.72rem", color: "#C4897A", background: "none", border: "1px solid #EDD5CB", borderRadius: "20px", padding: "4px 14px", cursor: "pointer" }}
              >
                + 追加
              </button>
            )}
          </div>

          {/* Horizontal scroll */}
          <div
            ref={scrollRef}
            style={{
              display: "flex",
              gap: "12px",
              overflowX: "auto",
              paddingBottom: "12px",
              scrollbarWidth: "none",
            }}
          >
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                isOwner={isOwner}
                onSave={handleSaveNote}
                onDelete={handleDeleteNote}
              />
            ))}

            {notes.length === 0 && !addingNote && (
              <p style={{ fontSize: "0.82rem", color: "#C4B8B2", padding: "20px 0" }}>
                {isOwner ? "「+ 追加」からノートを書いてみましょう" : "まだノートはありません"}
              </p>
            )}
          </div>
        </div>

        {/* New note input form — below scroll area */}
        {addingNote && isOwner && (
          <div style={{
            marginTop: "16px",
            background: paperBg,
            ...paperStyle,
            padding: "22px 20px",
            display: "flex", flexDirection: "column", gap: "14px",
            border: "1px dashed #D4B8A8",
          }}>
            <p style={{ fontSize: "0.65rem", color: "#C4897A", letterSpacing: "0.15em", textTransform: "uppercase" }}>新しいノート</p>
            <div>
              <p style={{ fontSize: "0.65rem", color: "#C4897A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>感想</p>
              <textarea
                value={newNote.review}
                onChange={(e) => setNewNote((n) => ({ ...n, review: e.target.value }))}
                placeholder="感想を書く..."
                rows={4}
                autoFocus
                style={{ width: "100%", fontSize: "0.8rem", color: "#1C1410", background: "transparent", border: "none", borderBottom: "1px solid #E8DFDB", outline: "none", resize: "none", lineHeight: 1.7 }}
                onFocus={(e) => (e.target.style.borderBottomColor = "#C4897A")}
                onBlur={(e) => (e.target.style.borderBottomColor = "#E8DFDB")}
              />
            </div>
            <div>
              <p style={{ fontSize: "0.65rem", color: "#C4897A", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>メモ・引用</p>
              <div style={{ borderLeft: "2px solid #EDD5CB", paddingLeft: "10px" }}>
                <textarea
                  value={newNote.memo}
                  onChange={(e) => setNewNote((n) => ({ ...n, memo: e.target.value }))}
                  placeholder="引用やメモ..."
                  rows={3}
                  style={{ width: "100%", fontSize: "0.78rem", color: "#7A6E69", background: "transparent", border: "none", outline: "none", resize: "none", lineHeight: 1.7, fontStyle: "italic" }}
                />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button onClick={() => { setAddingNote(false); setNewNote({ review: "", memo: "" }); }}
                style={{ fontSize: "0.72rem", color: "#7A6E69", background: "none", border: "none", cursor: "pointer" }}>
                キャンセル
              </button>
              <button onClick={handleAddNote}
                style={{ fontSize: "0.72rem", color: "#FAF8F6", background: "#1C1410", border: "none", borderRadius: "2px", padding: "4px 14px", cursor: "pointer" }}>
                保存
              </button>
            </div>
          </div>
        )}

        {/* ── Save / Delete buttons ── */}
        {isOwner && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "24px", marginTop: "32px", borderTop: "1px solid #E8DFDB" }}>
            {confirmDelete ? (
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <span style={{ fontSize: "0.75rem", color: "#7A6E69" }}>削除しますか？</span>
                <button type="button" onClick={handleDelete} style={{ fontSize: "0.75rem", color: "#B85C5C", textDecoration: "underline", background: "none", border: "none", cursor: "pointer" }}>削除する</button>
                <button type="button" onClick={() => setConfirmDelete(false)} style={{ fontSize: "0.75rem", color: "#7A6E69", background: "none", border: "none", cursor: "pointer" }}>キャンセル</button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)}
                style={{ fontSize: "0.75rem", color: "#B0A8A3", background: "none", border: "none", cursor: "pointer" }}>
                この本を削除
              </button>
            )}
            <button type="button" onClick={() => handleSubmit()} disabled={saving || uploading}
              style={{ fontSize: "0.82rem", color: "#FAF8F6", background: "#1C1410", border: "none", borderRadius: "2px", padding: "8px 24px", cursor: "pointer", letterSpacing: "0.06em", opacity: saving ? 0.5 : 1 }}>
              {saving ? "保存中..." : "保存する"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
