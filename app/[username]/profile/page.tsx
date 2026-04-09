"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";

interface CurrentUser {
  id: string;
  username: string;
  displayName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  headerUrl?: string | null;
}

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;

  const [form, setForm] = useState({ displayName: "", bio: "", avatarUrl: "", headerUrl: "" });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingHeader, setUploadingHeader] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const avatarFileRef = useRef<HTMLInputElement>(null);
  const headerFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        const user: CurrentUser = data.user;
        if (!user || user.username !== username) {
          router.push(`/${username}`);
          return;
        }
        setForm({
          displayName: user.displayName || "",
          bio: user.bio || "",
          avatarUrl: user.avatarUrl || "",
          headerUrl: user.headerUrl || "",
        });
        setLoading(false);
      });
  }, [username, router]);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "avatarUrl" | "headerUrl",
    setUploading: (v: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) setForm((f) => ({ ...f, [field]: data.url }));
    else setError(data.error || "アップロードに失敗しました");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) router.push(`/${username}`);
    else setError("保存に失敗しました");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "#F5F5F5" }}>
        <div className="w-8 h-8 rounded-full border-2 animate-spin"
          style={{ borderColor: "#E0D6D0", borderTopColor: "#C4897A" }} />
      </div>
    );
  }

  const initials = (form.displayName || username)[0].toUpperCase();

  return (
    <div className="min-h-screen" style={{ background: "#F5F5F5" }}>
      {/* Header nav */}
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
        <p className="text-xs tracking-[0.2em] uppercase" style={{ color: "#C4897A" }}>Profile</p>
        <div style={{ width: 60 }} />
      </header>

      <main style={{ maxWidth: "480px", margin: "0 auto", paddingBottom: "80px" }}>
        <form onSubmit={handleSubmit}>

          {/* ── Header image ── */}
          <div style={{ position: "relative", marginBottom: "56px" }}>
            {/* Banner */}
            <div
              onClick={() => headerFileRef.current?.click()}
              style={{
                width: "100%", height: "160px", cursor: "pointer",
                background: form.headerUrl ? "transparent" : "#E8DFDB",
                overflow: "hidden", position: "relative",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              {form.headerUrl ? (
                <img src={form.headerUrl} alt="header" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <p style={{ fontSize: "0.72rem", color: "#B0A8A3", letterSpacing: "0.1em" }}>
                  {uploadingHeader ? "アップロード中..." : "+ ヘッダー画像を追加"}
                </p>
              )}
              {/* hover overlay */}
              <div style={{
                position: "absolute", inset: 0,
                background: "rgba(28,20,16,0.18)",
                display: "flex", alignItems: "center", justifyContent: "center",
                opacity: 0, transition: "opacity 0.15s",
              }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
              >
                <span style={{ fontSize: "0.72rem", color: "#FAF8F6", letterSpacing: "0.1em" }}>
                  {uploadingHeader ? "アップロード中..." : "変更する"}
                </span>
              </div>
            </div>
            <input
              ref={headerFileRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => handleUpload(e, "headerUrl", setUploadingHeader)}
            />

            {/* Avatar — overlapping bottom-left of header */}
            <div style={{ position: "absolute", bottom: "-44px", left: "24px" }}>
              <div
                onClick={() => avatarFileRef.current?.click()}
                style={{
                  width: "88px", height: "88px", borderRadius: "50%",
                  overflow: "hidden", cursor: "pointer",
                  background: form.avatarUrl ? "transparent" : "#EDD5CB",
                  border: "3px solid #F5F5F5",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 10px rgba(28,20,16,0.14)",
                  position: "relative",
                }}
              >
                {form.avatarUrl ? (
                  <img src={form.avatarUrl} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontSize: "1.8rem", fontWeight: 600, color: "#C4897A" }}>{initials}</span>
                )}
                <div style={{
                  position: "absolute", inset: 0, borderRadius: "50%",
                  background: "rgba(28,20,16,0.28)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  opacity: 0, transition: "opacity 0.15s",
                }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
                >
                  <span style={{ fontSize: "0.65rem", color: "#FAF8F6", letterSpacing: "0.06em" }}>
                    {uploadingAvatar ? "..." : "変更"}
                  </span>
                </div>
              </div>
              <input
                ref={avatarFileRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => handleUpload(e, "avatarUrl", setUploadingAvatar)}
              />
            </div>
          </div>

          {/* Fields */}
          <div style={{ padding: "0 24px", display: "flex", flexDirection: "column", gap: "28px" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.65rem", color: "#7A6E69", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "8px" }}>
                表示名
              </label>
              <input
                type="text"
                value={form.displayName}
                onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                placeholder={username}
                style={{
                  width: "100%", fontSize: "0.95rem", color: "#1C1410",
                  background: "transparent", border: "none",
                  borderBottom: "1px solid #E8DFDB", outline: "none", paddingBottom: "6px",
                }}
                onFocus={(e) => (e.target.style.borderBottomColor = "#C4897A")}
                onBlur={(e) => (e.target.style.borderBottomColor = "#E8DFDB")}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.65rem", color: "#7A6E69", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "8px" }}>
                自己紹介
              </label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="好きな本や読書のスタイルについて..."
                rows={5}
                style={{
                  width: "100%", fontSize: "0.88rem", color: "#1C1410", lineHeight: 1.8,
                  background: "transparent", border: "none",
                  borderBottom: "1px solid #E8DFDB", outline: "none",
                  resize: "none", paddingBottom: "6px",
                }}
                onFocus={(e) => (e.target.style.borderBottomColor = "#C4897A")}
                onBlur={(e) => (e.target.style.borderBottomColor = "#E8DFDB")}
              />
            </div>

            {error && (
              <p style={{ fontSize: "0.75rem", color: "#B85C5C" }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={saving || uploadingAvatar || uploadingHeader}
              style={{
                marginTop: "12px", width: "100%",
                fontSize: "0.85rem", color: "#FAF8F6", background: "#1C1410",
                border: "none", borderRadius: "2px", padding: "14px",
                cursor: "pointer", letterSpacing: "0.08em",
                opacity: saving ? 0.5 : 1, transition: "opacity 0.15s",
              }}
            >
              {saving ? "保存中..." : "保存する"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
