export interface ProductPriceI {
  priceListId: string;
  price: number;
}

interface PricedProduct {
  salePrice: number;
  prices?: ProductPriceI[];
}

/**
 * Unit price of a product for a price list. Mirrors the API: when the product
 * has no price in that list (or no list is given) `salePrice` — the default
 * list price — is used.
 */
export const getUnitPrice = (
  product: PricedProduct | null | undefined,
  priceListId?: string | null,
): number => {
  if (!product) return 0;
  const listPrice = priceListId
    ? product.prices?.find((p) => p.priceListId === priceListId)?.price
    : undefined;
  return Number(listPrice ?? product.salePrice ?? 0);
};
