"use client";
import { useState } from "react";
import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import {
  Bars3Icon,
  BellIcon,
  CalendarIcon,
  BuildingLibraryIcon,
  DocumentDuplicateIcon,
  UserCircleIcon,
  ArchiveBoxIcon,
  ArrowLeftEndOnRectangleIcon,
  DocumentCheckIcon,
  EllipsisHorizontalIcon,
  SparklesIcon,
  CurrencyDollarIcon,
  TagIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "@/shared/providers";

import { usePathname } from "next/navigation";
import Link from "next/link";

const navigation = [
  { name: "Inicio", href: "/", icon: BuildingLibraryIcon },
  { name: "Órdenes", href: "/orders", icon: CalendarIcon },
  { name: "Ventas", href: "/sales", icon: CurrencyDollarIcon },
  { name: "Clientes", href: "/clients", icon: DocumentDuplicateIcon },
  { name: "Usuarios", href: "/users", icon: BellIcon },
  { name: "Productos", href: "/products", icon: Bars3Icon },
  { name: "Inventario", href: "/inventory", icon: ArchiveBoxIcon },
  { name: "Asistente de ventas", href: "/asistant", icon: SparklesIcon, beta: true },
  { name: "Finanzas", href: "/finance", icon: DocumentCheckIcon },
  { name: "Listas de precio", href: "/price-lists", icon: TagIcon },
];

const DOCK_HREFS = ["/", "/orders", "/products", "/inventory"];
const dockItems = navigation.filter((item) => DOCK_HREFS.includes(item.href));
const moreItems = navigation.filter((item) => !DOCK_HREFS.includes(item.href));

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

const isActivePath = (path: string, href: string) =>
  href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);

export interface LayoutProps {
  children?: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  const { logout } = useAuth();

  const [moreOpen, setMoreOpen] = useState(false);
  const { children } = props;
  const path = usePathname();
  const isMoreActive = moreItems.some((item) => isActivePath(path, item.href));

  return (
    <div>
      {/* Desktop: left sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:flex lg:flex-col lg:w-20 lg:bg-gray-900 lg:pb-4">
        <div className="text-white flex h-16 shrink-0 items-center justify-center text-white">
          Logo
        </div>
        <nav className="mt-8">
          <ul className="flex flex-col items-center space-y-1">
            {navigation.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  aria-label={item.beta ? `${item.name} (BETA)` : item.name}
                  aria-current={isActivePath(path, item.href) ? "page" : undefined}
                  className={classNames(
                    isActivePath(path, item.href)
                      ? "bg-gray-800 text-white"
                      : "text-gray-400 hover:text-white hover:bg-gray-800",
                    "group flex gap-x-3 rounded-md p-3 text-sm leading-6 font-semibold relative duration-300"
                  )}
                >
                  <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                  {item.beta && (
                    <span className="absolute -right-4 -top-2 rounded bg-violet-500 px-1 text-[9px] font-bold leading-4 text-white">
                      BETA
                    </span>
                  )}
                  <span className="absolute hidden group-hover:flex top-2 -right-3 translate-x-full w-auto px-2 py-1 bg-gray-700 rounded-lg text-center text-white text-sm before:content-[''] before:absolute before:top-1/2  before:right-[100%] before:-translate-y-1/2 before:border-8 before:border-y-transparent before:border-l-transparent before:border-r-gray-700">
                    {item.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="group mt-auto flex flex-col items-center gap-y-4">
          <div className="relative flex flex-col items-center">
            <div className="cursor-pointer text-gray-400 hover:text-white hover:bg-gray-800 rounded-md p-3 duration-300">
              <UserCircleIcon className="h-6 w-6 shrink-0" aria-hidden="true" />
            </div>
            <div className="absolute left-full top-0 ml-2 hidden group-hover:block w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50 overflow-hidden">
              <div className="flex flex-col">
                <a
                  href="/perfil"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Mi Perfil
                </a>
                <a
                  href="/configuracion"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Configuración
                </a>
                <button
                  onClick={logout}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center gap-y-4">
          <a
            href=""
            className="text-gray-400 hover:text-white hover:bg-gray-800 rounded-md p-3 duration-300"
          >
            <BellIcon className="h-6 w-6 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Mobile: top bar (logo only; navigation lives in the bottom dock) */}
      <div className="lg:pl-20">
        <div className="sticky top-0 z-40 flex items-center justify-center bg-gray-900 px-4 py-4 shadow-sm sm:px-6 lg:hidden">
          <div className="text-sm font-semibold leading-6 text-white">
            Logo
          </div>
        </div>
      </div>

      {/* Leaves room so the dock never covers the end of the page. */}
      <div className="pb-[var(--mobile-dock-height)]">{children}</div>

      {/* Mobile: bottom dock */}
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-gray-900 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-2">
          {dockItems.map((item) => {
            const active = isActivePath(path, item.href);
            return (
              <li key={item.name} className="flex flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={classNames(
                    active ? "text-white" : "text-gray-400 hover:text-white",
                    "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium duration-200"
                  )}
                >
                  <span
                    className={classNames(
                      active ? "bg-gray-800" : "",
                      "flex h-8 w-12 items-center justify-center rounded-full duration-200"
                    )}
                  >
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  {item.name}
                </Link>
              </li>
            );
          })}
          <li className="flex flex-1">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              className={classNames(
                isMoreActive ? "text-white" : "text-gray-400 hover:text-white",
                "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium duration-200 cursor-pointer"
              )}
            >
              <span
                className={classNames(
                  isMoreActive ? "bg-gray-800" : "",
                  "flex h-8 w-12 items-center justify-center rounded-full duration-200"
                )}
              >
                <EllipsisHorizontalIcon className="h-6 w-6" aria-hidden="true" />
              </span>
              Más
            </button>
          </li>
        </ul>
      </nav>

      {/* Mobile: "Más" sheet with the remaining sections and logout */}
      <Dialog
        open={moreOpen}
        onClose={setMoreOpen}
        className="relative z-50 lg:hidden"
      >
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-gray-900/60 duration-200 data-closed:opacity-0"
        />
        <div className="fixed inset-x-0 bottom-0 flex justify-center">
          <DialogPanel
            transition
            className="w-full max-w-lg rounded-t-2xl bg-gray-900 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] duration-200 ease-out data-closed:translate-y-full"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-700" />
            <ul className="space-y-1">
              {moreItems.map((item) => {
                const active = isActivePath(path, item.href);
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={classNames(
                        active
                          ? "bg-gray-800 text-white"
                          : "text-gray-300 hover:text-white hover:bg-gray-800",
                        "flex items-center gap-x-3 rounded-lg p-3 text-sm font-semibold"
                      )}
                    >
                      <item.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                      {item.name}
                      {item.beta && (
                        <span className="ml-auto rounded bg-violet-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          BETA
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-2 border-t border-white/10 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-x-3 rounded-lg p-3 text-sm font-semibold text-red-400 hover:bg-gray-800 cursor-pointer"
              >
                <ArrowLeftEndOnRectangleIcon
                  className="h-6 w-6 shrink-0"
                  aria-hidden="true"
                />
                Cerrar Sesión
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}
