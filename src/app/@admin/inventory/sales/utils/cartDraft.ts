import { CartItemI, ClientI, InventoryI } from "../types/sales.types";

/**
 * Draft of the sale in progress, kept in sessionStorage so leaving Ventas
 * (e.g. "Agregar producto" from the not-found modal, which goes to Productos)
 * doesn't lose the cart. It lives per tab, is cleared when the sale is
 * registered or the cart is emptied, and on logout.
 */
export interface CartDraftI {
  cartItems: CartItemI[];
  selectedClient: ClientI | null;
  selectedInventory: InventoryI | null;
}

const CART_DRAFT_KEY = "evoventa-sales-cart-draft";

export const loadCartDraft = (): CartDraftI | null => {
  try {
    const raw = sessionStorage.getItem(CART_DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Partial<CartDraftI>;
    if (!Array.isArray(draft.cartItems)) return null;
    return {
      cartItems: draft.cartItems,
      selectedClient: draft.selectedClient ?? null,
      selectedInventory: draft.selectedInventory ?? null,
    };
  } catch {
    return null;
  }
};

export const saveCartDraft = (draft: CartDraftI) => {
  try {
    if (draft.cartItems.length === 0 && !draft.selectedClient) {
      sessionStorage.removeItem(CART_DRAFT_KEY);
      return;
    }
    sessionStorage.setItem(CART_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage unavailable: nothing to save.
  }
};
