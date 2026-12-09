export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-rose-900/30 bg-black/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <p>
          <span className="font-semibold text-zinc-300">PunkVault</span> — a
          community archive for punk music, scenes, and DIY culture.
        </p>
        <p>Built with Next.js. No piracy — support the artists.</p>
      </div>
    </footer>
  );
}
