"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "@/components/AuthModal";

export default function Home() {
  const router = useRouter();
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.user) router.push(`/${data.user.username}`);
      });
  }, [router]);

  return (
    <main
      className="min-h-screen flex flex-col"
      style={{ background: "var(--bg)" }}
    >
      {/* Top nav */}
      <nav className="flex justify-between items-center px-8 py-6">
        <span className="serif text-xl tracking-widest" style={{ color: "var(--text)", letterSpacing: "0.15em" }}>
          MYBOOK
        </span>
        <div className="flex gap-6 items-center">
          <button
            onClick={() => { setAuthMode("login"); setShowAuth(true); }}
            className="text-sm tracking-wider hover:opacity-60 transition-opacity"
            style={{ color: "var(--text-muted)" }}
          >
            ログイン
          </button>
          <button
            onClick={() => { setAuthMode("register"); setShowAuth(true); }}
            className="text-sm tracking-wider px-5 py-2.5 transition-all hover:opacity-80"
            style={{
              background: "var(--text)",
              color: "var(--bg)",
              borderRadius: "2px",
            }}
          >
            はじめる
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center fade-in" style={{ paddingBottom: "8vh" }}>
        <p className="text-xs tracking-[0.3em] uppercase mb-8" style={{ color: "var(--accent)" }}>
          Your Personal Library
        </p>
        <h1
          className="serif mb-6 leading-tight"
          style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)", color: "var(--text)", fontWeight: 400 }}
        >
          読んだ本が、
          <br />
          あなたを物語る。
        </h1>
        <p
          className="mb-12 leading-relaxed max-w-md"
          style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}
        >
          読了した本を記録して、感想を書き留めて。
          <br />
          あなただけの本棚を、世界とシェアしよう。
        </p>
        <button
          onClick={() => { setAuthMode("register"); setShowAuth(true); }}
          className="group flex items-center gap-3 px-10 py-4 transition-all hover:gap-5"
          style={{
            background: "var(--accent)",
            color: "var(--white)",
            borderRadius: "2px",
            fontSize: "0.9rem",
            letterSpacing: "0.1em",
          }}
        >
          本棚をつくる
          <span className="transition-all group-hover:translate-x-1">→</span>
        </button>
      </div>

      {/* Features */}
      <div
        className="border-t px-8 py-12 grid grid-cols-3 gap-8 max-w-3xl mx-auto w-full"
        style={{ borderColor: "var(--border)" }}
      >
        {[
          { label: "Record", desc: "本の画像を\nアップロード" },
          { label: "Write", desc: "感想・メモを\n書き留める" },
          { label: "Share", desc: "本棚URLを\nシェアする" },
        ].map(({ label, desc }) => (
          <div key={label} className="text-center">
            <p className="serif text-sm tracking-widest mb-2" style={{ color: "var(--accent)", letterSpacing: "0.2em" }}>
              {label}
            </p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {desc.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}
            </p>
          </div>
        ))}
      </div>

      {showAuth && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuth(false)}
          onSwitch={() => setAuthMode(authMode === "login" ? "register" : "login")}
        />
      )}
    </main>
  );
}
