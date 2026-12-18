"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeftIcon, MinusIcon, PlusIcon, ShoppingBagIcon, TrashIcon, MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { PredictiveSelect } from "@/shared/ui/src/lib/atoms/PredictiveSelect";
import { formatMoney } from "@/shared/utils/format";
import { useNewSale } from "./hooks/useNewSale";

const fieldClass = "mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function NewSale() {
  const sale = useNewSale();

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/sales" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-700"><ArrowLeftIcon className="h-4 w-4" /> Volver a ventas</Link>
        <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">Vista de ejemplo · sin guardar</span>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.4fr)]">
        <div className="space-y-5 xl:sticky xl:top-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="client-heading">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Paso 1</p><h2 id="client-heading" className="mt-1 text-lg font-bold text-slate-900">Cliente</h2></div>
              <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700">
                <span>¿Cliente nuevo?</span>
                <input type="checkbox" role="switch" checked={sale.isNewClient} onChange={(event) => sale.toggleNewClient(event.target.checked)} className="peer sr-only" />
                <span className="relative h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-indigo-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-600 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition after:content-[''] peer-checked:after:translate-x-5" />
              </label>
            </div>
            {sale.isNewClient ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  ["name", "Nombre *", "Nombre completo"], ["phone", "Teléfono *", "Número de contacto"],
                  ["email", "Correo electrónico", "correo@ejemplo.com"], ["address", "Dirección", "Dirección del cliente"],
                ] as const).map(([name, label, placeholder]) => (
                  <label key={name} className="block text-sm font-medium text-slate-700">
                    {label}
                    <input name={name} type={name === "email" ? "email" : "text"} value={sale.clientForm.values[name]} onChange={sale.clientForm.handleChange} onBlur={sale.clientForm.handleBlur} placeholder={placeholder} className={fieldClass} aria-invalid={Boolean(sale.clientForm.touched[name] && sale.clientForm.errors[name])} />
                    {sale.clientForm.touched[name] && sale.clientForm.errors[name] && <span className="mt-1 block text-xs text-rose-600">{sale.clientForm.errors[name]}</span>}
                  </label>
                ))}
                <p className="sm:col-span-2 text-xs text-slate-500">La creación del cliente se conectará al servicio en una fase posterior.</p>
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Buscar cliente existente</label>
                <PredictiveSelect options={sale.clients.map((client) => ({ value: client.id, label: `${client.name} · ${client.phone}` }))} value={sale.clientId} onChange={(value) => sale.setClientId(String(value))} placeholder="Escribe el nombre o teléfono" emptyMessage="No encontramos clientes" />
                <p className="mt-2 text-xs text-slate-500">Selecciona una sugerencia para asociarla a la venta.</p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="cart-heading">
            <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Paso 2</p><h2 id="cart-heading" className="mt-1 text-lg font-bold text-slate-900">Productos seleccionados</h2></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{sale.count} pzas.</span></div>
            {sale.cart.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center"><ShoppingBagIcon className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-2 text-sm font-medium text-slate-600">Todavía no agregas productos</p><p className="mt-1 text-xs text-slate-400">Elige productos del catálogo para empezar.</p></div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {sale.cart.map(({ product, quantity }) => <li key={product.id} className="flex items-center gap-3 py-3"><Image src={product.image} alt="" width={48} height={48} className="h-12 w-12 rounded-lg bg-slate-50 object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{product.name}</p><p className="text-xs text-slate-500">{quantity} × {formatMoney(product.price)}</p></div><p className="text-sm font-semibold text-slate-900">{formatMoney(product.price * quantity)}</p><button type="button" onClick={() => sale.removeProduct(product)} aria-label={`Quitar ${product.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><TrashIcon className="h-4 w-4" /></button></li>)}
              </ul>
            )}
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-slate-900"><span className="font-semibold">Total estimado</span><strong className="text-xl">{formatMoney(sale.total)}</strong></div>
            <p className="mt-1 text-xs text-slate-500">El servidor calculará el total definitivo al guardar.</p>
            {sale.message && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{sale.message}</p>}
            <button type="button" onClick={sale.finishSale} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">Terminar venta</button>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="catalog-heading">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Catálogo</p><h2 id="catalog-heading" className="mt-1 text-xl font-bold text-slate-900">Productos de tu negocio</h2><p className="mt-1 text-sm text-slate-500">Productos de ejemplo; se filtrarán por businessId al conectar el servicio.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{sale.products.length} productos</span></div>
          <label className="relative mt-5 block"><span className="sr-only">Buscar producto</span><MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input value={sale.catalogSearch} onChange={(event) => sale.setCatalogSearch(event.target.value)} placeholder="Buscar por nombre o categoría" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" /></label>
          {sale.products.length === 0 ? <p className="mt-6 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">No hay productos para esta búsqueda.</p> : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {sale.products.map((product) => {
                const inCart = sale.cart.find((item) => item.product.id === product.id);
                const quantity = sale.draftQuantities[product.id] ?? inCart?.quantity ?? 1;
                return <article key={product.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-indigo-200 hover:shadow-md">
                  <div className="relative flex h-36 items-center justify-center bg-slate-50"><Image src={product.image} alt={product.name} width={150} height={140} className="h-32 w-36 object-contain" /><span className="absolute right-3 top-3 rounded-full bg-white/95 px-2 py-1 text-[11px] font-medium text-slate-600 shadow-sm">{product.stock} disponibles</span></div>
                  <div className="flex flex-1 flex-col p-4"><p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{product.category}</p><h3 className="mt-1 font-semibold text-slate-900">{product.name}</h3><p className="mt-1 text-lg font-bold text-slate-900">{formatMoney(product.price)}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-3 pt-4"><div className="flex items-center rounded-lg border border-slate-200"><button type="button" onClick={() => sale.changeQuantity(product, -1)} disabled={quantity <= 1} aria-label={`Restar ${product.name}`} className="rounded-l-lg p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><MinusIcon className="h-4 w-4" /></button><span className="min-w-8 text-center text-sm font-bold tabular-nums">{quantity}</span><button type="button" onClick={() => sale.changeQuantity(product, 1)} disabled={quantity >= product.stock} aria-label={`Sumar ${product.name}`} className="rounded-r-lg p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><PlusIcon className="h-4 w-4" /></button></div><button type="button" onClick={() => sale.addOrUpdate(product)} className="min-h-9 flex-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700">{inCart ? "Actualizar" : "Añadir"}</button></div>
                  </div>
                </article>;
              })}
            </div>
          )}
        </section>
      </div>

      {sale.showSummary && <div role="dialog" aria-modal="true" aria-labelledby="summary-heading" className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Vista previa</p><h2 id="summary-heading" className="mt-1 text-xl font-bold text-slate-900">Venta lista para registrar</h2></div><button type="button" onClick={() => sale.setShowSummary(false)} aria-label="Cerrar resumen" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"><XMarkIcon className="h-5 w-5" /></button></div><p className="mt-3 text-sm text-slate-600">{sale.isNewClient ? sale.clientForm.values.name : sale.clients.find((client) => client.id === sale.clientId)?.name} · {sale.count} piezas</p><div className="mt-5 flex justify-between border-t border-slate-100 pt-4"><span className="font-medium text-slate-600">Total estimado</span><strong className="text-lg text-slate-900">{formatMoney(sale.total)}</strong></div><p className="mt-4 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-800">Este es un prototipo de interfaz. La venta no se guardó.</p><button type="button" onClick={() => sale.setShowSummary(false)} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Seguir editando</button></div></div>}
    </div>
  );
}
