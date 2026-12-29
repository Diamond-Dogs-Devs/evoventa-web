import type { FormikValues } from "formik";
import type { ProductPriceI } from "@/shared/utils/prices";

export interface ProductI {
  id: number;
  name: string;
  salePrice: number;
  purchasePrice: number;
  available: boolean;
  createdAt: string;
  updatedAt: string;
  barcode: string;
  sku?: string | null;
  brand: string;
  category: string;
  status: string;
  imageUrl: string;
  /** Price per price list; the default list price is `salePrice`. */
  prices?: ProductPriceI[];
}

export type ProductFormMode = "create" | "edit";

export interface ProductFormProps {
  mode: ProductFormMode;
  initialValues?: FormikValues | null;
  onSubmit: (values: FormikValues) => void | Promise<void>;
  close: () => void;
}

export interface ProfitHintProps {
  sale: number;
  purchase: number;
}
