import { LoginForm } from "@/ui/login/forms/LoginForm";

export default function LoginScreen() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background-primaryAlt px-4 py-8 sm:px-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-light-gray-200 bg-(--background) shadow-xl shadow-primary-600/10 md:min-h-[35rem] md:grid-cols-[0.95fr_1.05fr]">
        <div className="relative isolate flex flex-col justify-between overflow-hidden bg-linear-to-br from-background-secondary to-primary-600 px-7 py-6 text-title-light sm:px-10 md:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-40 -z-10 size-112 rounded-full bg-[repeating-radial-gradient(circle_at_center,transparent_0_32px,color-mix(in_oklab,var(--color-blue-100)_24%,transparent)_33px_34px)]"
          />
          <p className="hidden max-w-xs text-4xl leading-[1.1] font-semibold tracking-tight md:block lg:text-5xl">
            Inteligencía financiera al alcance de un clic
          </p>
        </div>

        <section
          aria-labelledby="login-title"
          className="flex items-center justify-center px-7 py-10 sm:px-12 md:py-16"
        >
          <div className="w-full max-w-sm">
            <h1
              id="login-title"
              className="text-3xl font-bold tracking-tight text-title-primary sm:text-4xl"
            >
              Iniciar sesión
            </h1>
            <p className="mt-2 text-sm leading-6 text-title-secondary">
              Ingresa tus credenciales para acceder a Evoventa.
            </p>

            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}
