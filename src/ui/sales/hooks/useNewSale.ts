"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { demoClients, demoProducts } from "../demoData";
import { cartCount, cartTotal, updateCart } from "../utils/cart";
import { newClientSchema, type NewClientValues } from "../schemas/newClientSchema";
import type { SaleCartItem, SaleProduct } from "../types";

export function useNewSale() {
  const [isNewClient, setIsNewClient] = useState(false);
  const [clientId, setClientId] = useState<string>();
  const [cart, setCart] = useState<SaleCartItem[]>([]);
  const [draftQuantities, setDraftQuantities] = useState<Record<string, number>>({});
  const [catalogSearch, setCatalogSearch] = useState("");
  const [message, setMessage] = useState("");
  const [showSummary, setShowSummary] = useState(false);

  const clientForm = useFormik<NewClientValues>({
    initialValues: { name: "", phone: "", email: "", address: "" },
    validationSchema: newClientSchema,
    onSubmit: () => setShowSummary(true),
  });

  const products = demoProducts.filter((product) =>
    `${product.name} ${product.category}`.toLocaleLowerCase("es-MX").includes(catalogSearch.toLocaleLowerCase("es-MX")),
  );

  function changeQuantity(product: SaleProduct, change: number) {
    setDraftQuantities((current) => ({
      ...current,
      [product.id]: Math.max(1, Math.min(product.stock, (current[product.id] ?? cart.find((item) => item.product.id === product.id)?.quantity ?? 1) + change)),
    }));
  }

  function addOrUpdate(product: SaleProduct) {
    const quantity = draftQuantities[product.id] ?? cart.find((item) => item.product.id === product.id)?.quantity ?? 1;
    setCart((current) => updateCart(current, product, quantity));
    setMessage("");
  }

  function removeProduct(product: SaleProduct) {
    setCart((current) => updateCart(current, product, 0));
    setDraftQuantities((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
    setShowSummary(false);
  }

  function toggleNewClient(value: boolean) {
    setIsNewClient(value);
    setMessage("");
    setShowSummary(false);
  }

  function finishSale() {
    setMessage("");
    setShowSummary(false);
    if (cart.length === 0) {
      setMessage("Agrega al menos un producto para continuar.");
      return;
    }
    if (isNewClient) {
      void clientForm.submitForm();
      return;
    }
    if (!clientId) {
      setMessage("Selecciona un cliente de la lista.");
      return;
    }
    setShowSummary(true);
  }

  return {
    products, clients: demoClients, cart, clientForm, isNewClient, clientId,
    draftQuantities, catalogSearch, message, showSummary,
    count: cartCount(cart), total: cartTotal(cart),
    setClientId, setCatalogSearch, setShowSummary, toggleNewClient,
    changeQuantity, addOrUpdate, removeProduct, finishSale,
  };
}
