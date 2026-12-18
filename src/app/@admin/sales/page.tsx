import Page from "@/shared/components/Page";
import { SalesOverview } from "@/ui/sales/SalesOverview";

export default function SalesPage() {
  return <Page title="Ventas" subtitle="Consulta tus ventas y prepara una nueva"><SalesOverview /></Page>;
}
