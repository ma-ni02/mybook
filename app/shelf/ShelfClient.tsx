"use client";

import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import Bookshelf from "@/components/Bookshelf";
import type { Book, Profile } from "@/lib/types";
import { useRouter } from "next/navigation";

interface Props {
  initialBooks: Book[];
  profile: Profile;
  isOwner: boolean;
  userId?: string;
}

export default function ShelfClient({ initialBooks, profile, isOwner, userId }: Props) {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const router = useRouter();

  const refresh = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("books")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: true });
    setBooks(data || []);
  }, [profile.id]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div>
      {isOwner && (
        <div className="fixed bottom-4 right-4 z-40">
          <button
            onClick={handleLogout}
            className="bg-white border border-amber-200 text-amber-700 hover:bg-amber-50 text-sm px-4 py-2 rounded-lg shadow transition-colors"
          >
            ログアウト
          </button>
        </div>
      )}
      <Bookshelf
        books={books}
        isOwner={isOwner}
        userId={userId}
        username={profile.username}
        displayName={profile.display_name || profile.username}
        onRefresh={refresh}
      />
    </div>
  );
}
