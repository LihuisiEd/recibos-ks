import { z } from "zod";

export const Categoria = z.enum(["ALIMENTACION","HOSPEDAJE","PASAJES","MOVILIDAD","COMBUSTIBLE","OTROS"]);
export const TipoRecibo = z.enum(["VIAJE","CAJA_CHICA"]);

export const ItemSchema = z.object({
  fecha: z.coerce.date(),                 // convierte "YYYY-MM-DD" a Date
  ruc: z.string().trim().min(8),
  razonSocial: z.string().trim().min(1),
  descripcion: z.string().trim().min(1),
  categoria: Categoria,
  egreso: z.coerce.number().nonnegative() // convierte string a number
});

export const ReciboCreateSchema = z.object({
  tipo: TipoRecibo,
  moneda: z.string().default("PEN"),
  items: z.array(ItemSchema).min(1)
});

export const ReciboUpdateSchema = ReciboCreateSchema; // mismo shape