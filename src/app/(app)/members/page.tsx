import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MembersView } from "@/components/members-view";

// Admin-only. Non-admins are redirected home (defence in depth — the API
// guards independently, and the nav link is hidden for non-admins).
export default async function MembersPage() {
  const session = await auth();
  if (session?.user?.role !== "admin") redirect("/");
  return <MembersView selfId={session.user.id} />;
}
