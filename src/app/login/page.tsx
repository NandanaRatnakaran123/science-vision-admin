import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/LoginForm";
import { SITE } from "@/config/site";
import { getSession } from "@/lib/session";

export default async function LoginPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden bg-brand-dark lg:block">
        <Image
          src="/login-hero.jpg"
          alt={`${SITE.name}: tuition centre for science and mathematics`}
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
      </section>
      <section className="grid place-items-center px-4 py-10">
        <div className="w-full max-w-sm rounded-2xl border border-brand/10 bg-white p-8 shadow-sm">
          <h2 className="mb-1 text-xl font-bold text-brand-dark">Welcome back</h2>
          <p className="mb-6 text-sm text-slate-500">Choose your login type to continue.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
