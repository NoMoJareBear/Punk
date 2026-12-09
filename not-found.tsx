import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-rose-400">404</p>
      <h1 className="mt-2 text-3xl font-black uppercase text-white">Nothing in this crate</h1>
      <p className="mt-3 text-zinc-400">The page you&apos;re looking for doesn&apos;t exist or got pulled from the lineup.</p>
      <Link href="/" className="mt-6 inline-flex rounded-md bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500">
        Back to PunkVault
      </Link>
    </div>
  );
}