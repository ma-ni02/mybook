"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  mode: "login" | "register";
  onClose: () => void;
  onSwitch: () => void;
}

export default function AuthModal({ mode, onClose, onSwitch }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "", displayName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body = mode === "login"
      ? { email: form.email, password: form.password }
      : form;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "エラーが発生しました");
      return;
    }

    if (mode === "register") {
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const loginData = await loginRes.json();
      if (loginRes.ok) { router.push(`/${loginData.username}`); return; }
    }

    router.push(`/${data.username}`);
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ background: "rgba(28, 20, 16, 0.55)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-sm mx-4 p-10 slide-up"
        style={{ background: "var(--white)", borderRadius: "4px" }}
      >
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs tracking-[0.25em] uppercase mb-3" style={{ color: "var(--accent)" }}>
            {mode === "login" ? "Sign In" : "Create Account"}
          </p>
          <h2 className="serif text-2xl font-normal" style={{ color: "var(--text)" }}>
            {mode === "login" ? "おかえりなさい" : "本棚をはじめよう"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>
                  ユーザー名
                </label>
                <input
                  type="text"
                  placeholder="例: kana_books"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  className="w-full px-4 py-3 text-sm outline-none border-b-2 transition-colors bg-transparent"
                  style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                  onBlur={(e) => e.target.style.borderColor = "var(--border)"}
                />
              </div>
              <div>
                <label className="block text-xs tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>
                  表示名
                </label>
                <input
                  type="text"
                  placeholder="例: Kana"
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  className="w-full px-4 py-3 text-sm outline-none border-b-2 transition-colors bg-transparent"
                  style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
                  onBlur={(e) => e.target.style.borderColor = "var(--border)"}
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>
              メールアドレス
            </label>
            <input
              type="email"
              placeholder="mail@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full px-4 py-3 text-sm outline-none border-b-2 transition-colors bg-transparent"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
              onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
              onBlur={(e) => e.target.style.borderColor = "var(--border)"}
            />
          </div>
          <div>
            <label className="block text-xs tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>
              パスワード
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className="w-full px-4 py-3 text-sm outline-none border-b-2 transition-colors bg-transparent"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
              onFocus={(e) => e.target.style.borderColor = "var(--accent)"}
              onBlur={(e) => e.target.style.borderColor = "var(--border)"}
            />
          </div>

          {error && (
            <p className="text-xs" style={{ color: "#B85C5C" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 py-3.5 text-sm tracking-wider transition-opacity hover:opacity-80 disabled:opacity-40"
            style={{
              background: "var(--text)",
              color: "var(--white)",
              borderRadius: "2px",
              letterSpacing: "0.1em",
            }}
          >
            {loading ? "..." : mode === "login" ? "ログイン" : "アカウントをつくる"}
          </button>
        </form>

        <p className="text-center mt-6 text-xs" style={{ color: "var(--text-muted)" }}>
          {mode === "login" ? "アカウントをお持ちでない方は" : "すでにアカウントをお持ちの方は"}
          {" "}
          <button
            onClick={onSwitch}
            className="underline transition-opacity hover:opacity-60"
            style={{ color: "var(--text)" }}
          >
            {mode === "login" ? "新規登録" : "ログイン"}
          </button>
        </p>

        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-lg leading-none transition-opacity hover:opacity-40"
          style={{ color: "var(--text-muted)", position: "absolute" }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
