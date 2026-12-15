import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cartCount, cartTotal, updateCart } from "../../../../../src/ui/sales/utils/cart";
import type { SaleProduct } from "../../../../../src/ui/sales/types";

const product: SaleProduct = { id: "one", name: "Café", category: "Abarrotes", price: 12.5, image: "/cafe.svg", stock: 3 };

describe("carrito de la vista de ventas", () => {
  it("[OK] agrega y actualiza una cantidad sin duplicar el producto", () => {
    const initial = updateCart([], product, 1);
    const updated = updateCart(initial, product, 2);
    assert.equal(updated.length, 1);
    assert.equal(updated[0].quantity, 2);
    assert.equal(cartCount(updated), 2);
    assert.equal(cartTotal(updated), 25);
  });

  it("[OK] limita la cantidad al stock visible", () => {
    assert.equal(updateCart([], product, 10)[0].quantity, 3);
  });

  it("[ERROR] elimina productos cuando la cantidad no es válida", () => {
    const initial = updateCart([], product, 1);
    assert.deepEqual(updateCart(initial, product, 0), []);
    assert.deepEqual(updateCart(initial, product, 1.5), []);
    assert.equal(cartTotal([]), 0);
  });
});
