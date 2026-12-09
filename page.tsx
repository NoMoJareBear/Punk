import Link from "next/link";
import { searchThreads } from "@/lib/queries";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const results = query ? await searchThreads(query) : [];

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-6">
        <h1 className="text-3xl font-black uppercase tracking-tight text-white">Search the Vault</h1>
        <p className="mt-2 text-sm text-zinc-400">Find threads by title across all forums.</p>
        <form action="/search" className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            name="q"
            defaultValue={query}
            placeholder="Search for bands, albums, scenes, gear..."
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
          />
          <button type="submit" className="rounded-md bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 sm:shrink-0">
            Search
          </button>
        </form>
      </header>

      {query ? (
        <section className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50">
          <div className="border-b border-zinc-800 px-4 py-3 sm:px-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-200">
              Results for &quot;{query}&quot; <span className="font-medium text-zinc-500">({results.length})</span>
            </h2>
          </div>
          {results.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-zinc-500">No threads matched your search. Try different keywords.</p>
          ) : (
            <ul className="divide-y divide-zinc-800/80">
              {results.map((r) => (
                <li key={r.id} className="px-4 py-4 hover:bg-zinc-800/30 sm:px-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link href={`/threads/${r.id}`} className="font-bold text-rose-300 hover:text-rose-200 hover:underline">
                        {r.title}
                      </Link>
                      <p className="mt-1 text-xs text-zinc-500">
                        in <Link href={`/forums/${r.forumSlug}`} className="text-zinc-300 hover:text-rose-300 hover:underline">{r.forumName}</Link> · by <span className="text-zinc-300">{r.authorName}</span> · {timeAgo(r.updatedAt)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-zinc-400">{r.replyCount} replies</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 px-5 py-12 text-center">
          <p className="text-zinc-400">Enter a term above to search thread titles — try <span className="text-zinc-200">hardcore</span>, <span className="text-zinc-200">vinyl</span>, or <span className="text-zinc-200">tour</span>.</p>
        </section>
      )}
    </div>
  );
}