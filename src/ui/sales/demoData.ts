import type { SaleClient, SaleProduct, SaleRecord } from "./types";

// Datos visuales para esta fase. El catálogo y las ventas se conectarán al businessId al integrar servicios.
export const demoProducts: SaleProduct[] = [
  { id: "prod-1", name: "Café molido 500 g", category: "Abarrotes", price: 119, image: "/sales-demo/coffee.svg", stock: 24 },
  { id: "prod-2", name: "Leche entera 1 L", category: "Lácteos", price: 29.5, image: "/sales-demo/milk.svg", stock: 42 },
  { id: "prod-3", name: "Pan integral", category: "Panadería", price: 54, image: "/sales-demo/bread.svg", stock: 18 },
  { id: "prod-4", name: "Jugo de naranja 1 L", category: "Bebidas", price: 39, image: "/sales-demo/juice.svg", stock: 31 },
];

export const demoClients: SaleClient[] = [
  { id: "client-1", name: "María López", phone: "55 2345 6789" },
  { id: "client-2", name: "Carlos Hernández", phone: "55 3456 7890" },
  { id: "client-3", name: "Comercial Ramírez", phone: "55 4567 8901" },
];

export const demoSales: SaleRecord[] = [
  { id: "sale-1", number: "VTA-00124", client: "María López", date: "2026-12-09T11:30:00-06:00", items: 3, total: 202.5, status: "Completada" },
  { id: "sale-2", number: "VTA-00123", client: "Carlos Hernández", date: "2026-12-08T16:10:00-06:00", items: 2, total: 148.5, status: "Completada" },
  { id: "sale-3", number: "VTA-00122", client: "Comercial Ramírez", date: "2026-12-07T09:45:00-06:00", items: 5, total: 312, status: "Completada" },
];
