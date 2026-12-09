import Link from "next/link";
import { getForumIndexData } from "@/lib/queries";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { categories, stats } = await getForumIndexData();

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-rose-700/40 bg-black/80 p-6 sm:p-10">
        <div className="relative z-10 text-center">
          <p className="mb-2 text-xs font-black uppercase tracking-[0.25em] text-rose-400">
            East · West · Midwest · Down South · Worldwide
          </p>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-white sm:text-6xl md:text-7xl">
            PUNK<span className="text-rose-500">VAULT</span>
          </h1>
          <p className="mt-3 text-lg font-bold uppercase tracking-wider text-yellow-300 sm:text-xl">
            We Be the Loudest in This Game
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base">
            The underground forum for punk music — scenes, shows, records, hardcore, DIY culture, and everything loud.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/search"
              className="rounded-md bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-500"
            >
              Search the Vault
            </Link>
            <a
              href="#forums"
              className="rounded-md border border-rose-800 bg-rose-950/50 px-5 py-2.5 text-sm font-bold text-zinc-200 transition hover:bg-rose-900/40"
            >
              Browse Forums
            </a>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(-45deg,transparent,transparent_10px,rgba(225,29,72,0.05)_10px,rgba(225,29,72,0.05)_20px)]" />
      </section>

      <section className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Threads" value={stats.threadCount.toLocaleString()} />
        <Stat label="Posts" value={stats.postCount.toLocaleString()} />
        <Stat label="Members" value={stats.memberCount.toLocaleString()} />
        <Stat label="Newest voice" value={stats.newestMember} />
      </section>

      <div id="forums" className="space-y-6">
        {categories.map((category) => (
          <section
            key={category.id}
            className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50"
          >
            <div className="border-b border-rose-900/50 bg-gradient-to-r from-rose-900/80 via-rose-800/70 to-rose-900/50 px-4 py-2.5 sm:px-5">
              <h2 className="text-sm font-black uppercase tracking-wider text-white">
                {category.name}
              </h2>
              {category.description && (
                <p className="mt-0.5 text-xs text-rose-100/70">{category.description}</p>
              )}
            </div>
            <div className="divide-y divide-zinc-800/80">
              <div className="hidden grid-cols-[1fr_90px_90px_minmax(180px,1.2fr)] gap-3 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 md:grid">
                <span>Forum</span>
                <span className="text-right">Threads</span>
                <span className="text-right">Posts</span>
                <span>Last Post</span>
              </div>
              {category.forums.map((forum) => (
                <div
                  key={forum.id}
                  className="grid gap-2 px-4 py-4 transition hover:bg-zinc-800/30 sm:px-5 md:grid-cols-[1fr_90px_90px_minmax(180px,1.2fr)] md:items-center md:gap-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/forums/${forum.slug}`}
                      className="text-base font-bold text-rose-300 hover:text-rose-200 hover:underline"
                    >
                      {forum.name}
                    </Link>
                    {forum.description && (
                      <p className="mt-0.5 text-sm text-zinc-400">{forum.description}</p>
                    )}
                    <div className="mt-2 flex gap-4 text-xs text-zinc-500 md:hidden">
                      <span>{forum.threadCount} threads</span>
                      <span>{forum.postCount} posts</span>
                    </div>
                  </div>
                  <div className="hidden text-right text-sm font-semibold text-zinc-200 md:block">
                    {forum.threadCount}
                  </div>
                  <div className="hidden text-right text-sm font-semibold text-zinc-200 md:block">
                    {forum.postCount}
                  </div>
                  <div className="min-w-0 text-sm text-zinc-400">
                    {forum.latestThread ? (
                      <div>
                        <Link
                          href={`/threads/${forum.latestThread.id}`}
                          className="block truncate font-medium text-zinc-200 hover:text-rose-300"
                          title={forum.latestThread.title}
                        >
                          {forum.latestThread.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          by <span className="text-zinc-300">{forum.latestThread.authorName}</span>{" "}
                          · {timeAgo(forum.latestThread.at)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-zinc-600">No posts yet</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-rose-300">
            What&apos;s Going On?
          </h3>
          <p className="mt-2 text-sm text-zinc-400">
            PunkVault is buzzing with discussion across {categories.reduce((n, c) => n + c.forums.length, 0)} forums.
            Jump into a scene report, argue about classic albums, or post your band in the DIY Zone.
          </p>
          <ul className="mt-3 space-y-1 text-sm text-zinc-300">
            <li>• Read the <Link href="/forums/rules-announcements" className="text-rose-300 hover:underline">Rules & Announcements</Link> before posting.</li>
            <li>• New here? Drop an intro in <Link href="/forums/introductions" className="text-rose-300 hover:underline">Introductions</Link>.</li>
            <li>• Support artists: share official releases and legal listening links.</li>
          </ul>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-yellow-300">
            Community Principles
          </h3>
          <ul className="mt-2 space-y-2 text-sm text-zinc-400">
            <li><span className="font-semibold text-zinc-200">Respect the pit:</span> challenge ideas, never attack people.</li>
            <li><span className="font-semibold text-zinc-200">Keep it legal:</span> no piracy links or requests — this is a discussion archive.</li>
            <li><span className="font-semibold text-zinc-200">DIY spirit:</span> promote your work thoughtfully and contribute back.</li>
            <li><span className="font-semibold text-zinc-200">All are welcome:</span> punk scenes thrive when everyone belongs.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{label}</p>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
    </div>
  );
}
