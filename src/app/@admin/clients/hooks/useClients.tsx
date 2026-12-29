import { useCustomSWR, fetcher, useCustomMutation } from "@/shared/api";
import { useToast } from "@/shared/overlay-manager";
import { ToastContent } from "@/shared/ui";
import { usePagination } from "@/shared/utils";
import { useListSearch } from "@/shared/hooks/useListSearch";
import { ClientFormValues, ClientI } from "../types/client.types";

export const useClients = () => {
  const { open } = useToast();
  const { currentPage, pageSize, onPaginationChange } = usePagination();

  const { search, onSearchChange, activeSearch, searchParam } =
    useListSearch(() => onPaginationChange(1));

  const clientsKey = `/clients?page=${currentPage}&limit=${pageSize}${searchParam}`;

  const { data, loading, error } = useCustomSWR<{
    data: ClientI[];
    meta: { lastPage: number };
  }>(clientsKey, fetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    onError: () => {
      open({
        type: "error",
        content: (
          <ToastContent
            title="Error"
            subtitle="Ha ocurrido un error cargando los clientes"
          />
        ),
      });
    },
  });

  const {
    post,
    patch,
    delete: remove,
    loading: mutationLoading,
  } = useCustomMutation({
    url: "/clients",
    mutateKey: clientsKey,
    onError: () => {
      open({
        type: "error",
        content: (
          <ToastContent
            title="Error"
            subtitle="No se pudo actualizar el cliente"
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

  const handleCreateClient = (values: ClientFormValues) =>
    post({
      name: values.name,
      telephone: values.phone,
      email: values.email,
      address: values.address,
      rfc: values.rfc,
      ...(values.priceListId && { priceListId: values.priceListId }),
    });

  const handleEditClient = (values: ClientFormValues) =>
    patch(`/clients/${values.id}`, {
      name: values.name,
      telephone: values.phone,
      email: values.email,
      address: values.address,
      rfc: values.rfc,
      // null clears the list; the client then uses the default one.
      priceListId: values.priceListId || null,
    });

  const handleDeleteClient = (id: number) => {
    remove(`/clients/${id}`);
  };

  return {
    clients: data?.data ?? [],
    totalPages: data?.meta?.lastPage ?? 0,
    loading,
    error,
    mutationLoading,
    handleCreateClient,
    handleEditClient,
    handleDeleteClient,
    currentPage,
    pageSize,
    onPaginationChange,
    search,
    onSearchChange,
    activeSearch,
  };
};
