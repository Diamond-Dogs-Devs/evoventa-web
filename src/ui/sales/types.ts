export interface SaleProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  stock: number;
}

export interface SaleClient {
  id: string;
  name: string;
  phone: string;
}

export interface SaleRecord {
  id: string;
  number: string;
  client: string;
  date: string;
  items: number;
  total: number;
  status: string;
}

export interface SaleCartItem {
  product: SaleProduct;
  quantity: number;
}
