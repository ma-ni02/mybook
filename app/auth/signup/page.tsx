"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();

    // Check if username is taken
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (existing) {
      setError("このユーザー名はすでに使われています");
      setLoading(false);
      return;
    }

    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, display_name: displayName || username },
      },
    });

    if (signupError) {
      setError(signupError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        username,
        display_name: displayName || username,
      });
      router.push("/shelf");
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-4xl">📚</Link>
          <h1 className="text-2xl font-bold text-amber-900 mt-3">新規登録</h1>
        </div>
        <form onSubmit={handleSignup} className="bg-white rounded-2xl shadow-md p-8 space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">
              ユーザー名 <span className="text-amber-500 text-xs">（公開URL に使われます）</span>
            </label>
            <input
              type="text"
              required
              pattern="[a-zA-Z0-9_-]+"
              title="英数字・アンダースコア・ハイフンのみ使用可"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-amber-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
              placeholder="例: booklover123"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">表示名</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full border border-amber-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
              placeholder="例: 読書好きのAさん"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">メールアドレス</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-amber-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">パスワード（6文字以上）</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-amber-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {loading ? "登録中..." : "アカウント作成"}
          </button>
          <p className="text-center text-sm text-amber-700">
            すでにアカウントをお持ちの方は{" "}
            <Link href="/auth/login" className="font-semibold underline">
              ログイン
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
