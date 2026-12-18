import Link from "next/link";
import { PlusIcon, ShoppingBagIcon } from "@heroicons/react/24/outline";
import { demoSales } from "./demoData";
import { formatDateTime, formatMoney } from "@/shared/utils/format";

export function SalesOverview() {
  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">Resumen de ventas</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">Ventas realizadas</h2>
          <p className="mt-1 text-sm text-slate-500">Datos de ejemplo para revisar esta pantalla.</p>
        </div>
        <Link href="/sales/new" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          <PlusIcon className="h-5 w-5" aria-hidden="true" /> Nueva venta
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <h3 className="font-semibold text-slate-900">Historial</h3>
          <p className="text-sm text-slate-500">{demoSales.length} ventas de ejemplo</p>
        </div>
        <ul className="divide-y divide-slate-100">
          {demoSales.map((sale) => (
            <li key={sale.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><ShoppingBagIcon className="h-6 w-6" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">{sale.number}</p>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{sale.status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{sale.client} · {sale.items} productos</p>
                <p className="text-xs text-slate-400">{formatDateTime(sale.date)}</p>
              </div>
              <p className="text-lg font-bold text-slate-900">{formatMoney(sale.total)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
