"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import BookCard, { Book } from "@/components/BookCard";

const PAGE_SIZE = 12;

interface ProfileData {
  id: string;
  username: string;
  displayName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  headerUrl?: string | null;
  total: number;
}

interface CurrentUser {
  id: string;
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
}

function AvatarMenu({
  username, displayName, avatarUrl, isOwner, currentUser, copied, onShare, onLogout, onProfile,
}: {
  username: string; displayName?: string | null; avatarUrl: string | null;
  isOwner: boolean; currentUser: boolean; copied: boolean;
  onShare: () => void; onLogout: () => void; onProfile: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = (displayName || username)[0].toUpperCase();

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <div
        className="rounded-full overflow-hidden flex items-center justify-center font-semibold"
        style={{
          width: "72px", height: "72px", fontSize: "1.5rem",
          background: "#EDD5CB", color: "#C4897A",
          border: "3px solid #F5F5F5",
          cursor: "pointer",
          boxShadow: "0 2px 8px rgba(28,20,16,0.12)",
        }}
        onClick={() => setOpen((v) => !v)}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : initials}
      </div>

      {open && (
        <div style={{
          position: "absolute", top: "80px", left: 0, zIndex: 50,
          background: "#FAF8F6", borderRadius: "6px", minWidth: "140px",
          boxShadow: "0 4px 20px rgba(28,20,16,0.14)",
          border: "1px solid #E8DFDB",
          overflow: "hidden",
        }}>
          {isOwner && (
            <button
              onClick={() => { setOpen(false); onProfile(); }}
              style={{ display: "block", width: "100%", textAlign: "left", padding: "12px 16px", fontSize: "0.82rem", color: "#1C1410", background: "none", border: "none", cursor: "pointer", borderBottom: "1px solid #E8DFDB" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#F5F0ED")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
            >
              プロフィール編集
            </button>
          )}
          <button
            onClick={() => { setOpen(false); onShare(); }}
            style={{ display: "block", width: "100%", textAlign: "left", padding: "12px 16px", fontSize: "0.82rem", color: "#1C1410", background: "none", border: "none", cursor: "pointer", borderBottom: isOwner ? "1px solid #E8DFDB" : "none" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#F5F0ED")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
          >
            {copied ? "Copied ✓" : "URLをコピー"}
          </button>
          {isOwner && (
            <button
              onClick={() => { setOpen(false); onLogout(); }}
              style={{ display: "block", width: "100%", textAlign: "left", padding: "12px 16px", fontSize: "0.82rem", color: "#B0A8A3", background: "none", border: "none", cursor: "pointer" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#F5F0ED")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
            >
              ログアウト
            </button>
          )}
          {!currentUser && (
            <a
              href="/"
              style={{ display: "block", padding: "12px 16px", fontSize: "0.82rem", color: "#1C1410", textDecoration: "none" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#F5F0ED")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
            >
              ログイン
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function SortableBook({
  book,
  isOwner,
  onClick,
  onSizeChange,
}: {
  book: Book;
  isOwner: boolean;
  onClick: () => void;
  onSizeChange: (id: string, size: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: book.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 999 : "auto",
        breakInside: "avoid",
        marginBottom: "24px",
      }}
      {...attributes}
    >
      <BookCard
        book={book}
        listeners={listeners}
        isDragging={isDragging}
        isOwner={isOwner}
        onClick={onClick}
        onSizeChange={(size) => onSizeChange(book.id, size)}
      />
    </div>
  );
}

export default function BookshelfPage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const isOwner = currentUser?.username === username;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Initial load
  const loadInitial = useCallback(async () => {
    const [profileData, meData] = await Promise.all([
      fetch(`/api/books?username=${username}&offset=0&limit=${PAGE_SIZE}`).then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ]);
    if (profileData.error) { router.push("/"); return; }
    const { books: fetchedBooks, hasMore: more, total, ...rest } = profileData;
    setProfile({ ...rest, total });
    setBooks(fetchedBooks || []);
    setHasMore(more);
    setCurrentUser(meData.user || null);
    setLoading(false);
  }, [username, router]);

  useEffect(() => { loadInitial(); }, [loadInitial]);

  // Load next page
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const res = await fetch(
      `/api/books?username=${username}&offset=${books.length}&limit=${PAGE_SIZE}`
    );
    const data = await res.json();
    setBooks((prev) => [...prev, ...data.books]);
    setHasMore(data.hasMore);
    setLoadingMore(false);
  }, [loadingMore, hasMore, username, books.length]);

  // IntersectionObserver for infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMore();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loadMore]);

  // Drag handlers
  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string);

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = books.findIndex((b) => b.id === active.id);
    const newIndex = books.findIndex((b) => b.id === over.id);
    const newBooks = arrayMove(books, oldIndex, newIndex);
    setBooks(newBooks);

    await fetch("/api/books/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: newBooks.map((b) => b.id) }),
    });
  };

  const handleSizeChange = async (bookId: string, size: string) => {
    const book = books.find((b) => b.id === bookId);
    if (!book) return;
    setBooks((prev) => prev.map((b) => b.id === bookId ? { ...b, size } : b));
    await fetch(`/api/books/${bookId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...book, size }),
    });
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement("textarea");
      el.value = url;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeBook = activeId ? books.find((b) => b.id === activeId) : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "#F5F5F5" }}>
        <div
          className="w-8 h-8 rounded-full border-2 animate-spin"
          style={{ borderColor: "#E0D6D0", borderTopColor: "#C4897A" }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#F5F5F5" }}>
      {/* Profile hero section */}
      <div style={{ maxWidth: "672px", margin: "0 auto", position: "relative" }}>
        {/* Header banner */}
        <div
          onClick={() => isOwner && router.push(`/${username}/profile`)}
          style={{
            width: "100%", height: "180px", overflow: "hidden",
            background: "#E8DFDB",
            cursor: isOwner ? "pointer" : "default",
          }}
        >
          {profile?.headerUrl && (
            <img src={profile.headerUrl} alt="header" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
        </div>

        {/* Avatar — overlaps banner bottom, with dropdown menu */}
        <div style={{ position: "absolute", bottom: "-24px", left: "20px" }}>
          <AvatarMenu
            username={username}
            displayName={profile?.displayName}
            avatarUrl={profile?.avatarUrl || currentUser?.avatarUrl || null}
            isOwner={isOwner}
            currentUser={!!currentUser}
            copied={copied}
            onShare={handleShare}
            onLogout={handleLogout}
            onProfile={() => router.push(`/${username}/profile`)}
          />
        </div>
      </div>

      {/* Library title + bio */}
      <div style={{ maxWidth: "672px", margin: "0 auto", padding: "40px 20px 0" }}>
        <h1 className="text-3xl font-bold" style={{ color: "#1C1410", letterSpacing: "-0.02em" }}>
          Library
        </h1>
        <p className="text-sm mt-0.5" style={{ color: "#9A8E88" }}>
          {profile?.displayName || username} · {profile?.total ?? books.length} books
        </p>
        {profile?.bio && (
          <p style={{ fontSize: "0.82rem", color: "#7A6E69", lineHeight: 1.7, marginTop: "10px" }}>{profile.bio}</p>
        )}
      </div>

      {/* Book grid */}
      <main className="px-4 pt-4 pb-24 max-w-2xl mx-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={books.map((b) => b.id)} strategy={rectSortingStrategy}>
            {/* columns layout でマソンリー（隙間詰め）配置 */}
            <div style={{ columns: 2, columnGap: "12px" }}>
              {books.map((book) => (
                <SortableBook
                  key={book.id}
                  book={book}
                  isOwner={isOwner}
                  onClick={() => router.push(`/${username}/books/${book.id}`)}
                  onSizeChange={handleSizeChange}
                />
              ))}

            </div>
          </SortableContext>

          <DragOverlay>
            {activeBook && (
              <div style={{ transform: "rotate(2deg)" }}>
                <BookCard book={activeBook} isOwner={false} onClick={() => {}} />
              </div>
            )}
          </DragOverlay>
        </DndContext>

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} style={{ height: "1px" }} />

        {/* Loading more indicator */}
        {loadingMore && (
          <div className="flex justify-center py-8">
            <div
              className="w-6 h-6 rounded-full border-2 animate-spin"
              style={{ borderColor: "#E0D6D0", borderTopColor: "#C4897A" }}
            />
          </div>
        )}

        {/* End of list */}
        {!hasMore && books.length > 0 && (
          <p
            className="text-center py-8 text-xs tracking-widest"
            style={{ color: "#C4B8B2" }}
          >
            · · ·
          </p>
        )}

        {/* Empty state */}
        {books.length === 0 && !isOwner && (
          <div className="text-center py-24">
            <p className="text-4xl mb-3">📚</p>
            <p className="text-sm" style={{ color: "#9A8E88" }}>まだ本が登録されていません</p>
          </div>
        )}
      </main>


      {/* FAB — 右下固定、オーナーのみ */}
      {isOwner && (
        <button
          onClick={() => router.push(`/${username}/books/new`)}
          aria-label="本を追加"
          className="transition-all active:scale-90"
          style={{
            position: "fixed",
            bottom: "32px",
            right: "24px",
            zIndex: 50,
            width: "58px",
            height: "58px",
            borderRadius: "50%",
            background: "#1C1410",
            color: "#FAF8F6",
            fontSize: "1.6rem",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 20px rgba(28,20,16,0.28)",
            border: "none",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#C4897A")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#1C1410")}
        >
          +
        </button>
      )}
    </div>
  );
}
