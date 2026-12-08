import { redirect } from "next/navigation";
import { getSession } from "@/shared/auth/session";
import { CompleteRegisterForm } from "@/ui/business/forms/CompleteRegisterForm";

export const metadata = {
  title: "Completa tu registro | Evoventa",
};

export default async function CompleteRegisterPage() {
  if (!(await getSession())?.requiresBusinessRegistration) {
    redirect("/");
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background-primaryAlt px-4 py-8">
      <section
        aria-labelledby="complete-register-title"
        className="w-full max-w-lg rounded-3xl border border-light-gray-200 bg-(--background) p-7 shadow-xl shadow-primary-600/10 sm:p-10"
      >
        <h1 id="complete-register-title" className="text-3xl font-bold tracking-tight text-title-primary">
          Completa tu registro
        </h1>
        <p className="mt-2 text-sm leading-6 text-title-secondary">
          Agrega la información de tu negocio para acceder a Evoventa.
        </p>
        <CompleteRegisterForm />
      </section>
    </main>
  );
}
