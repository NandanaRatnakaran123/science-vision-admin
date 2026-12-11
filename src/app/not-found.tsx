import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-brand-dark">404</h1>
        <p className="mt-2 text-slate-500">Page not found.</p>
        <Link href="/dashboard" className="mt-4 inline-block font-semibold text-brand">Back to dashboard</Link>
      </div>
    </main>
  );
}
