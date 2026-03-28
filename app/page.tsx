import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/shelf");
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <div className="text-7xl mb-6">📚</div>
        <h1 className="text-5xl font-bold text-amber-900 mb-4">MyBook</h1>
        <p className="text-xl text-amber-700 mb-3">あなただけのデジタル本棚</p>
        <p className="text-amber-600 mb-10 leading-relaxed">
          読んだ本を登録して、感想やメモを記録。
          <br />
          本棚をシェアして、みんなの読書記録を覗いてみよう。
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/auth/signup"
            className="bg-amber-700 hover:bg-amber-800 text-white font-semibold px-8 py-3 rounded-xl transition-colors"
          >
            無料で始める
          </Link>
          <Link
            href="/auth/login"
            className="border-2 border-amber-700 text-amber-700 hover:bg-amber-100 font-semibold px-8 py-3 rounded-xl transition-colors"
          >
            ログイン
          </Link>
        </div>
      </div>
    </main>
  );
}
