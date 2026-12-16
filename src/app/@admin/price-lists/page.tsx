"use client";

import { Button } from "@/shared/ui";
import { useAuth, useModal } from "@/shared/providers";
import Page from "@/shared/components/Page";
import { CardGrid } from "@/shared/components/CardGrid";
import { ConfirmDeleteModal } from "@/shared/components/ConfirmDeleteModal";
import type { PriceListI } from "@/shared/hooks/usePriceLists";

import { usePriceListsPage } from "./hooks/usePriceListsPage";
import { PriceListForm } from "./components/PriceListForm";
import { PriceListCard } from "./components/PriceListCard";

const appConfig = {
  title: "Listas de precio",
  currentPath: "/price-lists",
};

export default function PriceListsPage() {
  const { open, close } = useModal();
  const { role } = useAuth();
  const canManage = role === "ADMIN";

  const {
    priceLists,
    loading,
    mutationLoading,
    handleCreate,
    handleUpdate,
    handleDeactivate,
  } = usePriceListsPage();

  const handleOpenCreate = () => {
    open(
      <PriceListForm mode="create" onSubmit={handleCreate} close={close} />,
      { position: "right" },
    );
  };

  const handleOpenEdit = (priceList: PriceListI) => {
    open(
      <PriceListForm
        mode="edit"
        initialValues={{ id: priceList.id, name: priceList.name }}
        onSubmit={handleUpdate}
        close={close}
      />,
      { position: "right" },
    );
  };

  const handleOpenDeactivate = (priceList: PriceListI) => {
    open(
      <ConfirmDeleteModal
        title="¿Desactivar lista?"
        itemName={priceList.name}
        message={
          <>
            Los clientes con la lista <strong>{priceList.name}</strong> pasarán
            a la lista por defecto. Los precios guardados no se pierden.
          </>
        }
        confirmLabel="Desactivar lista"
        onConfirm={() => handleDeactivate(priceList.id)}
        close={close}
      />,
      { size: "xsmall", fullHeight: false },
    );
  };

  return (
    <Page
      title={appConfig.title}
      subtitle="Define cuántas listas manejas y asígnalas a tus clientes."
    >
      <div className="flex flex-col gap-4 min-h-[calc(100vh-10rem)]">
        {canManage && (
          <div className="flex sm:justify-end mt-2">
            <Button
              type="button"
              variant="border"
              size="md"
              color="primary"
              onClick={handleOpenCreate}
              disabled={mutationLoading || loading}
            >
              Agregar lista
            </Button>
          </div>
        )}

        <CardGrid
          items={priceLists}
          loading={loading}
          pageSize={3}
          emptyTitle="No hay listas de precio"
          emptySubtitle='Crea tu primera lista con el botón "Agregar lista"'
          renderItem={(priceList) => (
            <PriceListCard
              key={priceList.id}
              priceList={priceList}
              canManage={canManage}
              onEdit={handleOpenEdit}
              onDeactivate={handleOpenDeactivate}
            />
          )}
        />
      </div>
    </Page>
  );
}
