import { z } from "zod";

export const menuSchema = z.object({
  fecha: z.string().min(1),
  nombre: z.string().min(1),
  descripcion: z.string().optional(),
  precio: z.coerce.number().positive(),
  disponible: z.boolean().optional(),
  imagenUrl: z.string().url().optional().or(z.literal("")),
  cupoMaximo: z.coerce.number().int().positive().optional().or(z.literal("")),
});

export const orderSchema = z.object({
  menuId: z.string().min(1),
  nombreCliente: z.string().min(1),
  telefono: z.string().min(6),
  email: z.string().email().optional().or(z.literal("")),
  horarioEntrega: z.string().min(1),
  tipoEntrega: z.enum(["RECOJO", "DELIVERY"]),
  direccion: z.string().optional(),
  notas: z.string().optional(),
});

export const orderStatusSchema = z.object({
  estado: z.enum(["PENDIENTE", "CONFIRMADO", "CANCELADO", "COMPLETADO"]),
});
