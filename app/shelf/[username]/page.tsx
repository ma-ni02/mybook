import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import ShelfClient from "../ShelfClient";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `${username}の本棚 - MyBook`,
  };
}

export default async function PublicShelfPage({ params }: Props) {
  const { username } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  if (!profile) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isOwner = user?.id === profile.id;

  const { data: books } = await supabase
    .from("books")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: true });

  return (
    <ShelfClient
      initialBooks={books || []}
      profile={profile}
      isOwner={isOwner}
      userId={user?.id}
    />
  );
}
