"use client";

import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Button } from "@/shared/ui";
import { StatusBadge } from "@/shared/components/StatusBadge";
import type { PriceListI } from "@/shared/hooks/usePriceLists";

interface PriceListCardProps {
  priceList: PriceListI;
  /** Only admins can edit or deactivate lists (the API enforces it too). */
  canManage: boolean;
  onEdit: (priceList: PriceListI) => void;
  onDeactivate: (priceList: PriceListI) => void;
}

export function PriceListCard({
  priceList,
  canManage,
  onEdit,
  onDeactivate,
}: PriceListCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <p
          className="font-semibold text-gray-800 truncate"
          title={priceList.name}
        >
          {priceList.name}
        </p>
        {priceList.isDefault && <StatusBadge label="Por defecto" tone="blue" />}
      </div>

      <p className="text-xs text-gray-500">
        {priceList.isDefault
          ? "Usa el precio de venta del producto. Se aplica a los clientes sin lista asignada."
          : "Si un producto no tiene precio en esta lista se usa el de la lista por defecto."}
      </p>

      {canManage && (
        <div className="flex gap-2 mt-auto">
          <Button
            type="button"
            variant="fill"
            color="primary"
            size="xs"
            className="flex-1 justify-center"
            onClick={() => onEdit(priceList)}
            aria-label={`Editar ${priceList.name}`}
          >
            <PencilSquareIcon className="h-4 w-4" />
          </Button>
          {!priceList.isDefault && (
            <Button
              type="button"
              variant="fill"
              color="secondary"
              size="xs"
              className="flex-1 justify-center"
              onClick={() => onDeactivate(priceList)}
              aria-label={`Desactivar ${priceList.name}`}
            >
              <TrashIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
