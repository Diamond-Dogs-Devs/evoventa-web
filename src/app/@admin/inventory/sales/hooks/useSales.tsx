"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useCustomSWR, fetcher, useCustomMutation } from "@/shared/api";
import { useToast } from "@/shared/overlay-manager";
import { ToastContent } from "@/shared/ui";
import { useModal } from "@/shared/providers";
import { usePriceLists } from "@/shared/hooks/usePriceLists";
import { getUnitPrice } from "@/shared/utils/prices";

import { useGlobalBarcodeScan } from "@/shared/hooks/useGlobalBarcodeScan";
import { ProductNotFoundModal } from "../../components/productNotFoundModal";
import { ProductNotInInventoryModal } from "../components/ProductNotInInventoryModal";
import {
  InventoryI,
  ProductI,
  InventoryProductI,
  ClientI,
  CartItemI,
} from "../types/sales.types";
import { loadCartDraft, saveCartDraft } from "../utils/cartDraft";
import { PredictiveSelectOption } from "@/shared/ui/src/lib/atoms/PredictiveSelect";

export const useSales = (
  initialInventoryId?: string | null,
  onOrderSuccess?: () => void
) => {
  const { open: openToast } = useToast();
  const { open: openModal, close: closeModal } = useModal();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [cartItems, setCartItems] = useState<CartItemI[]>([]);
  const [selectedClient, setSelectedClient] = useState<ClientI | null>(null);
  const [selectedInventory, setSelectedInventory] = useState<InventoryI | null>(
    null
  );

  // Restore the sale in progress after leaving Ventas (see utils/cartDraft).
  // Done after mount, not in the useState initializers, so the server render
  // and the first client render match.
  const [draftReady, setDraftReady] = useState(false);
  const needsReconcile = useRef(false);

  useEffect(() => {
    const draft = loadCartDraft();
    if (draft) {
      // One-time read of external storage on mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCartItems(draft.cartItems);
      setSelectedClient(draft.selectedClient);
      if (draft.selectedInventory)
        setSelectedInventory(draft.selectedInventory);
      needsReconcile.current = draft.cartItems.length > 0;
    }
    setDraftReady(true);
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    saveCartDraft({ cartItems, selectedClient, selectedInventory });
  }, [draftReady, cartItems, selectedClient, selectedInventory]);

  useEffect(() => {
    const draft = loadCartDraft();
    if (draft) {
      // One-time read of external storage on mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCartItems(draft.cartItems);
      setSelectedClient(draft.selectedClient);
      if (draft.selectedInventory)
        setSelectedInventory(draft.selectedInventory);
      needsReconcile.current = draft.cartItems.length > 0;
    }
    setDraftReady(true);
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    saveCartDraft({ cartItems, selectedClient, selectedInventory });
  }, [draftReady, cartItems, selectedClient, selectedInventory]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  const changeInventory = useCallback((inv: InventoryI) => {
    setSelectedInventory(inv);
    setCartItems([]);
    setSearch("");
    setDebouncedSearch("");
  }, []);

  const { data: inventoriesData, loading: inventoriesLoading } = useCustomSWR<{
    data: InventoryI[];
  }>("/inventory", fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  const inventories = useMemo<InventoryI[]>(
    () => inventoriesData?.data ?? [],
    [inventoriesData]
  );

  const activeInventory =
    selectedInventory ??
    inventories.find((inv) => String(inv.id) === initialInventoryId) ??
    inventories[0] ??
    null;

  const inventoryProductsKey = activeInventory
    ? `/inventory/${activeInventory.id}`
    : null;

  const searchKey = debouncedSearch
    ? `/products?${new URLSearchParams({
        search: debouncedSearch,
        limit: "15",
      })}`
    : null;

  const { data: searchData, loading: searchLoading } = useCustomSWR<{
    data: ProductI[];
  }>(searchKey, fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  const { data: inventoryProductsData, loading: inventoryProductsLoading } =
    useCustomSWR<{ InventoryItem: InventoryProductI[] }>(
      inventoryProductsKey,
      fetcher,
      {
        revalidateOnFocus: false,
        shouldRetryOnError: false,
        onError: () => {
          openToast({
            type: "error",
            content: (
              <ToastContent
                title="Error"
                subtitle="Error al cargar los productos del inventario"
              />
            ),
          });
        },
      }
    );

  const { data: allProductsData } = useCustomSWR<{ data: ProductI[] }>(
    "/products?limit=100",
    fetcher,
    { revalidateOnFocus: false, shouldRetryOnError: false }
  );

  const { data: clientsData } = useCustomSWR<{ data: ClientI[] }>(
    "/clients?page=1&limit=100",
    fetcher,
    { revalidateOnFocus: false, shouldRetryOnError: false }
  );

  const clients: ClientI[] = clientsData?.data ?? [];

  const { post, loading: orderLoading } = useCustomMutation({
    url: "/orders",
    mutateKey: "/orders",
    onError: () => {
      openToast({
        type: "error",
        content: (
          <ToastContent
            title="Error"
            subtitle="No se pudo registrar la venta"
          />
        ),
      });
    },
    onSuccess: () => {
      openToast({
        type: "success",
        content: (
          <ToastContent
            title="Éxito"
            subtitle="Venta registrada correctamente"
          />
        ),
      });
      setCartItems([]);
      setSelectedClient(null);
      onOrderSuccess?.();
    },
  });

  const allProductsOptions: PredictiveSelectOption[] = useMemo(() => {
    const productsM: ProductI[] = allProductsData?.data ?? [];
    return productsM.map((inv) => ({
      value: String(inv.id),
      label: inv.name,
    }));
  }, [allProductsData]);

  const productMap = useMemo<Record<string, ProductI>>(() => {
    // Search results too, so products beyond the first 100 keep their prices.
    const products: ProductI[] = [
      ...(searchData?.data ?? []),
      ...(allProductsData?.data ?? []),
    ];
    return Object.fromEntries(products.map((p) => [String(p.id), p]));
  }, [allProductsData, searchData]);

  const rawInventoryProducts: InventoryProductI[] = useMemo(() => {
    return inventoryProductsData?.InventoryItem ?? [];
  }, [inventoryProductsData]);

  const enrichedInventoryProducts: InventoryProductI[] = useMemo(
    () =>
      rawInventoryProducts.map((item) => ({
        ...item,
        product: productMap[String(item.productId)] ?? item.product,
      })),
    [rawInventoryProducts, productMap]
  );

  const filteredInventoryProducts: InventoryProductI[] = useMemo(() => {
    if (!debouncedSearch) return enrichedInventoryProducts;
    const matchingIds = new Set((searchData?.data ?? []).map((p) => p.id));
    return enrichedInventoryProducts.filter((ip) =>
      matchingIds.has(ip.productId)
    );
  }, [enrichedInventoryProducts, debouncedSearch, searchData]);

  // Prices follow the price list of the selected client. The cart state keeps
  // the raw products; the views below swap `salePrice` for the list price (the
  // API charges the same price: list price, or salePrice when the list has none).
  const { priceLists, defaultList } = usePriceLists();
  const priceListId = selectedClient?.priceListId ?? null;
  const activePriceList =
    priceLists.find((list) => list.id === priceListId) ?? defaultList;

  const withListPrice = useCallback(
    (ip: InventoryProductI): InventoryProductI =>
      ip.product
        ? {
            ...ip,
            product: {
              ...ip.product,
              salePrice: getUnitPrice(ip.product, priceListId),
            },
          }
        : ip,
    [priceListId]
  );

  const inventoryProducts: InventoryProductI[] = useMemo(
    () => filteredInventoryProducts.map(withListPrice),
    [filteredInventoryProducts, withListPrice]
  );

  const pricedCartItems: CartItemI[] = useMemo(
    () =>
      cartItems.map((item) => ({
        ...item,
        inventoryProduct: withListPrice(item.inventoryProduct),
      })),
    [cartItems, withListPrice]
  );

  // A restored cart holds the stock/price snapshot from when it was saved.
  // Once the inventory loads, refresh each item, cap quantities to the
  // current stock and drop products that are no longer available.
  useEffect(() => {
    if (!needsReconcile.current || inventoryProductsLoading) return;
    if (!inventoryProductsData) return;
    needsReconcile.current = false;
    const fresh = new Map(
      enrichedInventoryProducts.map((ip) => [ip.productId, ip])
    );
    // One-time sync of the restored draft with fresh server data.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCartItems((prev) =>
      prev.flatMap((item) => {
        const ip = fresh.get(item.inventoryProduct.productId);
        if (!ip || ip.quantity <= 0) return [];
        return [
          {
            inventoryProduct: ip,
            quantity: Math.min(item.quantity, ip.quantity),
          },
        ];
      })
    );
  }, [
    enrichedInventoryProducts,
    inventoryProductsData,
    inventoryProductsLoading,
  ]);

  const addToCart = useCallback(
    (priced: InventoryProductI) => {
      // The grid hands over list-priced copies; the cart keeps the raw ones.
      const ip =
        enrichedInventoryProducts.find((p) => p.productId === priced.productId) ??
        priced;
      setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.inventoryProduct.productId === ip.productId
      );
      if (existing) {
        if (existing.quantity >= ip.quantity) return prev;
        return prev.map((item) =>
          item.inventoryProduct.productId === ip.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { inventoryProduct: ip, quantity: 1 }];
      });
    },
    [enrichedInventoryProducts]
  );

  const removeFromCart = useCallback((productId: number) => {
    setCartItems((prev) =>
      prev.filter((item) => item.inventoryProduct.productId !== productId)
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: number, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId);
        return;
      }
      setCartItems((prev) =>
        prev.map((item) =>
          item.inventoryProduct.productId === productId
            ? { ...item, quantity }
            : item
        )
      );
    },
    [removeFromCart]
  );

  const cartQuantityMap = useMemo(
    () =>
      Object.fromEntries(
        cartItems.map((item) => [
          item.inventoryProduct.productId,
          item.quantity,
        ])
      ),
    [cartItems]
  );

  const total = useMemo(
    () =>
      pricedCartItems.reduce(
        (sum, item) =>
          sum + (item.inventoryProduct.product?.salePrice ?? 0) * item.quantity,
        0
      ),
    [pricedCartItems]
  );

  const [barcodeSearch, setBarcodeSearch] = useState<string | null>(null);
  const barcodeKey = barcodeSearch
    ? `/products?${new URLSearchParams({ search: barcodeSearch })}`
    : null;

  const { data: barcodeData, loading: barcodeLoading } = useCustomSWR<{
    data: ProductI[];
  }>(barcodeKey, fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });

  const barcodeProduct: ProductI | null = useMemo(() => {
    if (!barcodeSearch) return null;
    return barcodeData?.data?.find((p) => p.barcode === barcodeSearch) ?? null;
  }, [barcodeData, barcodeSearch]);

  useEffect(() => {
    if (!barcodeSearch || barcodeLoading) return;

    if (!barcodeProduct) {
      openModal(
        <ProductNotFoundModal term={barcodeSearch} close={closeModal} />,
        { title: "Producto no encontrado", size: "xsmall", fullHeight: false }
      );
      // Consumes the one-shot barcode scan event; not synchronizing derived state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBarcodeSearch(null);
      return;
    }

    const inventoryItem = enrichedInventoryProducts.find(
      (ip) => ip.productId === barcodeProduct.id
    );

    if (!inventoryItem) {
      if (activeInventory) {
        openModal(
          <ProductNotInInventoryModal
            product={barcodeProduct}
            inventory={activeInventory}
            close={closeModal}
          />,
          {
            title: "Producto no disponible",
            size: "xsmall",
            fullHeight: false,
          }
        );
      }
      setBarcodeSearch(null);
      return;
    }

    addToCart(inventoryItem);
    setBarcodeSearch(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barcodeProduct, barcodeLoading, barcodeSearch]);

  useGlobalBarcodeScan((barcode) => setBarcodeSearch(barcode));

  const buildOrderPayload = (prefix: "ORD" | "COT") => ({
    orderNumber: `${prefix}-${Date.now()}`,
    clientId: selectedClient!.id,
    items: pricedCartItems.map((item) => ({
      productId: String(item.inventoryProduct.productId),
      quantity: Number(item.quantity),
      price: Number(item.inventoryProduct.product?.salePrice ?? 0),
    })),
  });

  const handleCreateOrder = () => {
    if (!selectedClient || cartItems.length === 0) return;
    post(buildOrderPayload("ORD"));
  };

  const {
    post: postQuotation,
    patch: patchQuotation,
    loading: quotationLoading,
  } = useCustomMutation<{ id: string; orderNumber: string }>({
    url: "/orders",
    mutateKey: "/orders",
  });

  const showToast = (
    type: "success" | "error",
    title: string,
    subtitle: string
  ) =>
    openToast({
      type,
      content: <ToastContent title={title} subtitle={subtitle} />,
    });

  const resetSale = () => {
    setCartItems([]);
    setSelectedClient(null);
    onOrderSuccess?.();
  };

  /**
   * The API can't create an order with a type, so a quotation is created as
   * an order and then switched with PATCH /orders/type/:id. If the second
   * step fails the order stays as a sale, and the toast says which one.
   */
  const handleCreateQuotation = async () => {
    if (!selectedClient || cartItems.length === 0) return;

    let order: { id: string; orderNumber: string };
    try {
      order = await postQuotation(buildOrderPayload("COT"));
    } catch {
      showToast("error", "Error", "No se pudo guardar la cotización");
      return;
    }

    try {
      await patchQuotation(`/orders/type/${order.id}`, { type: "QUOTATION" });
    } catch {
      showToast(
        "error",
        "Cotización incompleta",
        `Se creó la orden ${order.orderNumber}, pero quedó como venta. Revísala en Órdenes.`
      );
      // The order exists: clear the cart so it isn't submitted twice.
      resetSale();
      return;
    }

    showToast("success", "Éxito", `Cotización ${order.orderNumber} guardada`);
    resetSale();
  };

  return {
    inventories,
    inventoriesLoading,
    activeInventory,
    changeInventory,
    inventoryProducts,
    inventoryProductsLoading: inventoryProductsLoading || searchLoading,
    search,
    setSearch,
    clients,
    selectedClient,
    setSelectedClient,
    priceListName: activePriceList?.name ?? null,
    cartItems: pricedCartItems,
    cartQuantityMap,
    total,
    addToCart,
    removeFromCart,
    updateQuantity,
    barcodeLoading,
    orderLoading,
    handleCreateOrder,
    quotationLoading,
    handleCreateQuotation,
    allProductsOptions,
  };
};
