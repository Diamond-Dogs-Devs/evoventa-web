"use client";

import { Form, Formik } from "formik";

import { Button, InputFormik } from "@/shared/ui";
import {
  FormSection,
  SidePanelBody,
  SidePanelFooter,
  SidePanelHeader,
} from "@/shared/components/SidePanelForm";

import { priceListSchema } from "../schemas/priceList";
import type { PriceListFormValues } from "../hooks/usePriceListsPage";

interface PriceListFormProps {
  mode: "create" | "edit";
  initialValues?: PriceListFormValues;
  onSubmit: (values: PriceListFormValues) => Promise<unknown>;
  close: () => void;
}

const COPY = {
  create: {
    title: "Nueva lista de precios",
    subtitle: "Por ejemplo: Mayoreo, Distribuidor, Empleados.",
    submit: "Crear lista",
  },
  edit: {
    title: "Editar lista de precios",
    subtitle: "Cambia el nombre de la lista.",
    submit: "Guardar cambios",
  },
};

// Create/edit form for price lists, rendered in the right-side panel
// (Modal position="right").
export const PriceListForm = ({
  mode,
  initialValues = { name: "" },
  onSubmit,
  close,
}: PriceListFormProps) => {
  const copy = COPY[mode];

  return (
    <Formik<PriceListFormValues>
      initialValues={initialValues}
      validationSchema={priceListSchema}
      onSubmit={async (values) => {
        try {
          await onSubmit(values);
          close();
        } catch {
          // Keep the form open so the user can fix it and retry.
        }
      }}
    >
      {({ isValid, dirty, isSubmitting }) => (
        <Form className="flex h-full flex-col">
          <SidePanelHeader
            title={copy.title}
            subtitle={
              mode === "edit" && initialValues.name
                ? initialValues.name
                : copy.subtitle
            }
            onClose={close}
          />

          <SidePanelBody>
            <FormSection title="Datos de la lista">
              <InputFormik label="Nombre de la lista" name="name" type="text" />
            </FormSection>
          </SidePanelBody>

          <SidePanelFooter>
            <Button
              type="button"
              variant="border"
              color="primary"
              onClick={close}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              color="primary"
              variant="fill"
              disabled={isSubmitting || !dirty || !isValid}
              loading={isSubmitting}
            >
              {copy.submit}
            </Button>
          </SidePanelFooter>
        </Form>
      )}
    </Formik>
  );
};
