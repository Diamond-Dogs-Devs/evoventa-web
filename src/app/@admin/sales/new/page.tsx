import Page from "@/shared/components/Page";
import { NewSale } from "@/ui/sales/NewSale";

export default function NewSalePage() {
  return <Page title="Nueva venta" subtitle="Selecciona un cliente y agrega productos"><NewSale /></Page>;
}
