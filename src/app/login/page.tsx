import { redirect } from "next/navigation";

/** Login lives on `/` — keep /login as a stable alias. */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  if (next) redirect(`/?next=${encodeURIComponent(next)}`);
  redirect("/");
}
