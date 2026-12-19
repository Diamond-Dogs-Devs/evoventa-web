import type { FormikValues } from "formik";
import type { ProductPriceI } from "@/shared/utils/prices";

/** Form value -> `prices` API payload. Empty fields mean "no price in that list". */
export const buildPricesPayload = (
  values: FormikValues,
  allowedListIds: string[],
): { priceListId: string; price: number }[] =>
  Object.entries((values.prices ?? {}) as Record<string, unknown>)
    .filter(
      ([priceListId, price]) =>
        allowedListIds.includes(priceListId) &&
        price !== "" &&
        price != null &&
        !Number.isNaN(Number(price)),
    )
    .map(([priceListId, price]) => ({ priceListId, price: Number(price) }));

/** API `prices` -> form value keyed by price list id. */
export const pricesToFormValue = (
  prices: ProductPriceI[] | undefined,
): Record<string, number> =>
  Object.fromEntries((prices ?? []).map((p) => [p.priceListId, p.price]));
