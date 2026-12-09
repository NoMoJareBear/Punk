import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/auth-actions";

const nav = [
  { href: "/", label: "Forums" },
  { href: "/search", label: "Search" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-rose-900/40 bg-black/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded border border-rose-700/60 bg-rose-900/40 text-sm font-black text-rose-300">
            PV
          </span>
          <span className="leading-none">
            <span className="block text-base font-black uppercase tracking-[0.15em] text-white">
              PunkVault
            </span>
            <span className="block text-[9px] uppercase tracking-[0.2em] text-zinc-500">
              Loud. Fast. Archived.
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <nav className="flex items-center gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:bg-rose-950/60 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {user ? (
            <div className="ml-3 flex items-center gap-2 text-sm">
              <span className="text-zinc-300">{user.username}</span>
              <form action={logout}>
                <button type="submit" className="text-rose-400 hover:underline">
                  Log out
                </button>
              </form>
            </div>
          ) : (
            <div className="ml-3 flex items-center gap-2 text-sm">
              <Link href="/login" className="text-zinc-300 hover:text-white">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-500"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
