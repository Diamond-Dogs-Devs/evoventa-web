import { useMemo } from "react";
import { fetcher, useCustomSWR } from "@/shared/api";

export interface PriceListI {
  id: string;
  name: string;
  isDefault: boolean;
  isActive: boolean;
}

export const PRICE_LISTS_KEY = "/price-lists";

/** Active price lists of the business (the default one comes first). */
export const usePriceLists = () => {
  const { data, loading, error } = useCustomSWR<PriceListI[]>(
    PRICE_LISTS_KEY,
    fetcher,
    { revalidateOnFocus: false, shouldRetryOnError: false },
  );

  return useMemo(() => {
    const priceLists = Array.isArray(data) ? data : [];
    return {
      priceLists,
      defaultList: priceLists.find((list) => list.isDefault) ?? null,
      /** Every list but the default one (its price is the product salePrice). */
      extraLists: priceLists.filter((list) => !list.isDefault),
      loading,
      error,
    };
  }, [data, loading, error]);
};
