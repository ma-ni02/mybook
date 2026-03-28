import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ShelfClient from "./ShelfClient";

export default async function MyShelfPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/auth/login");
  }

  const { data: books } = await supabase
    .from("books")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  return (
    <ShelfClient
      initialBooks={books || []}
      profile={profile}
      isOwner={true}
      userId={user.id}
    />
  );
}
