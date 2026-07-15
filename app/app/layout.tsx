import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { NavTabs } from "@/components/nav-tabs";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-line bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1080px] flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center gap-8">
            <Link href="/app" className="text-[14px] font-bold tracking-[0.12em] text-pen">
              TAXNOTE
            </Link>
            <NavTabs />
          </div>
          <div className="flex items-center gap-3 text-sm text-ink-2">
            <span>{session.user.name}</span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button className="text-[13px] text-ink-3 underline-offset-2 hover:text-redpen hover:underline">
                ออกจากระบบ
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
