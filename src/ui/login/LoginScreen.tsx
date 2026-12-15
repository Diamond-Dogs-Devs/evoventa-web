import Image from "next/image";
import { Harbor } from "./Harbor";
import { SalesTrend } from "./SalesTrend";
import { LoginForm } from "@/ui/login/forms/LoginForm";

export default function LoginScreen() {
  return (
    <main className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-linear-to-b from-primary-600 via-background-secondary to-primary-600 px-4 py-8 md:justify-center md:px-[7%]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-[url('/business-skyline.svg?v=3')] bg-size-[190%_100%] bg-no-repeat md:top-auto md:bottom-0 md:h-[60%] md:bg-size-[100%_100%]"
      >
        <Harbor />
        <SalesTrend />
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 240 40"
        className="pointer-events-none absolute top-0 left-full -z-10 hidden w-[clamp(8rem,18vw,18rem)] motion-safe:block motion-safe:animate-[comet_24s_linear_infinite]"
      >
        <defs>
          <linearGradient id="comet-tail">
            <stop stopColor="white" />
            <stop offset=".22" stopColor="#65f7df" stopOpacity=".85" />
            <stop offset="1" stopColor="#7f94ff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="comet-glow">
            <stop stopColor="white" />
            <stop offset=".32" stopColor="#65f7df" stopOpacity=".6" />
            <stop offset="1" stopColor="#65f7df" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="20" cy="20" r="20" fill="url(#comet-glow)" />
        <g fill="url(#comet-tail)">
          <path d="M20 20Q87 14 236 19Q100 23 20 25Z" opacity=".32" />
          <path d="M20 18Q120 21 240 34Q115 25 20 22Z" />
          <path d="M20 21Q70 25 156 38Q66 29 20 23Z" opacity=".55" />
        </g>
        <circle cx="20" cy="20" r="4" fill="white" />
      </svg>
      <div className="flex flex-1 flex-col items-center md:flex-none md:flex-row md:items-start md:justify-between md:gap-8">
        <div className="flex h-52 w-full flex-col items-start text-white md:h-auto md:w-1/2">
          <div className="absolute top-4 left-[7%] grid size-20 place-items-center rounded-full bg-[#f5fbff] shadow-[inset_-4px_-5px_11px_#8ccfff80] md:top-[5%] md:size-[clamp(6rem,14dvh,10rem)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full opacity-50 shadow-[0_0_38px_#9effffbf,0_0_100px_#7f94ff99] motion-safe:animate-[moonlight_4.8s_ease-in-out_infinite_alternate]"
            />
            <span aria-hidden="true" className="absolute top-[28%] left-[9%] size-[10%] rounded-full bg-sky-100/80 shadow-[inset_1px_2px_3px_#86bdeb66,0_1px_1px_white]" />
            <span aria-hidden="true" className="absolute top-[45%] right-[10%] size-[7%] rounded-full bg-sky-100/80 shadow-[inset_1px_1px_2px_#86bdeb66,0_1px_1px_white]" />
            <Image
              src="/evoventa.svg"
              alt="Evoventa, punto de venta"
              width={1060}
              height={1000}
              unoptimized
              className="w-[76%]"
            />
          </div>
          <p className="absolute top-[max(8.5rem,22%)] hidden w-[40%] max-w-[12em] text-[clamp(1.75rem,min(3.6vw,6dvh),4.5rem)] leading-[1.08] font-semibold tracking-tight text-balance md:block">
            Inteligencia financiera al alcance de un clic
          </p>
        </div>

        <section
          aria-labelledby="login-title"
          className="w-full max-w-md rounded-3xl bg-(--background) px-7 py-10 shadow-2xl shadow-primary-600/40 sm:p-12 md:w-[46%] md:shrink-0 lg:max-w-lg lg:p-14"
        >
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
        </section>
      </div>
    </main>
  );
}
