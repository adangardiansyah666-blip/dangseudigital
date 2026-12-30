import { redirect } from "next/navigation";
import { connection } from "next/server";
import LoginForm from "@/components/LoginForm";
import { getAdminSession } from "@/lib/supabase/session";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const user = await getAdminSession();
  const { next } = await searchParams;
  if (user) redirect("/admin");

  return <LoginForm next={next ?? "/admin"} />;
}
