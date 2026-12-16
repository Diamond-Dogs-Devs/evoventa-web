import { useCustomMutation } from "@/shared/api";
import { useToast } from "@/shared/overlay-manager";
import { ToastContent } from "@/shared/ui";
import { PRICE_LISTS_KEY, usePriceLists } from "@/shared/hooks/usePriceLists";

export interface PriceListFormValues {
  id?: string | null;
  name: string;
}

export const usePriceListsPage = () => {
  const { open } = useToast();
  const { priceLists, loading } = usePriceLists();

  const {
    post,
    patch,
    delete: remove,
    loading: mutationLoading,
  } = useCustomMutation({
    url: PRICE_LISTS_KEY,
    mutateKey: PRICE_LISTS_KEY,
    onError: () => {
      open({
        type: "error",
        content: (
          <ToastContent
            title="Error"
            subtitle="No se pudo realizar la operación. Solo un administrador puede modificar las listas."
          />
        ),
      });
    },
    onSuccess: () => {
      open({
        type: "success",
        content: (
          <ToastContent
            title="Éxito"
            subtitle="Operación realizada correctamente"
          />
        ),
      });
    },
  });

  const handleCreate = (values: PriceListFormValues) =>
    post({ name: values.name.trim() });

  const handleUpdate = (values: PriceListFormValues) =>
    patch(`${PRICE_LISTS_KEY}/${values.id}`, { name: values.name.trim() });

  const handleDeactivate = (id: string) => remove(`${PRICE_LISTS_KEY}/${id}`);

  return {
    priceLists,
    loading,
    mutationLoading,
    handleCreate,
    handleUpdate,
    handleDeactivate,
  };
};
