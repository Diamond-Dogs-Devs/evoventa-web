import type { SaleCartItem, SaleProduct } from "../types";

export function updateCart(items: SaleCartItem[], product: SaleProduct, quantity: number): SaleCartItem[] {
  const withoutProduct = items.filter((item) => item.product.id !== product.id);
  if (!Number.isInteger(quantity) || quantity < 1) return withoutProduct;
  return [...withoutProduct, { product, quantity: Math.min(quantity, product.stock) }];
}

export function cartTotal(items: SaleCartItem[]): number {
  return items.reduce((total, item) => total + item.product.price * item.quantity, 0);
}

export function cartCount(items: SaleCartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}
