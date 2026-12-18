import * as yup from "yup";

export const captureDraftSchema = yup.object({
  clientName: yup.string().nullable().defined(),
  items: yup.array().of(yup.object({
    description: yup.string().trim().required(),
    quantity: yup.number().integer().positive().nullable().defined(),
  }).required()).required(),
  questions: yup.array().of(yup.string().required()).required(),
}).required();
