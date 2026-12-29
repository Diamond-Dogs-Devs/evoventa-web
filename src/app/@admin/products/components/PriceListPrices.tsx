"use client";

import React from "react";
import { useFormikContext, FormikValues } from "formik";

import { InputAmount } from "@/shared/ui";
import { PriceListI } from "@/shared/hooks/usePriceLists";

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

// Tells the user what a list will charge: the base price when the field is
// empty, or how far the typed price is from it.
const getHint = (rawPrice: unknown, sale: number) => {
  const hasSale = Number.isFinite(sale) && sale > 0;
  const price = rawPrice === "" || rawPrice == null ? NaN : Number(rawPrice);

  if (Number.isNaN(price)) {
    return {
      text: hasSale
        ? `Sin precio propio: cobra ${money.format(sale)}`
        : "Sin precio propio: usa el precio de venta",
      tone: "text-gray-500",
    };
  }
  if (!hasSale) return { text: "Precio propio", tone: "text-gray-500" };

  const diff = ((price - sale) / sale) * 100;
  if (Math.abs(diff) < 0.05) {
    return { text: "Igual al precio de venta", tone: "text-gray-500" };
  }
  const rounded = Math.abs(diff).toFixed(diff % 1 === 0 ? 0 : 1);
  return diff < 0
    ? { text: `${rounded} % menos que el precio de venta`, tone: "text-green-700" }
    : { text: `${rounded} % más que el precio de venta`, tone: "text-amber-700" };
};

interface Props {
  lists: PriceListI[];
}

// One row per extra price list: name and hint on the left, price on the right.
export const PriceListPrices = ({ lists }: Props) => {
  const { values } = useFormikContext<FormikValues>();
  const sale = Number(values.salePrice);

  return (
    <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
      {lists.map((list) => {
        const hint = getHint(values.prices?.[list.id], sale);
        return (
          <li
            key={list.id}
            className="flex items-center justify-between gap-4 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-800">
                {list.name}
              </p>
              <p className={`truncate text-xs ${hint.tone}`}>{hint.text}</p>
            </div>
            <div className="w-40 shrink-0">
              <InputAmount
                hideLabel
                label={`Precio en ${list.name}`}
                name={`prices.${list.id}`}
                currency="MX"
                type="number"
                placeholder={sale > 0 ? sale.toFixed(2) : "0.00"}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
};
