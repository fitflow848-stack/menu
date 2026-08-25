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
  nombre: z.string().min(1),
  apellido: z.string().min(1),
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

export const pollSchema = z.object({
  titulo: z.string().min(1),
  descripcion: z.string().optional(),
  fechaCierre: z.string().optional().or(z.literal("")),
  opciones: z
    .array(
      z.object({
        nombre: z.string().min(1),
        emoji: z.string().optional(),
      })
    )
    .min(2, "Agrega al menos 2 opciones"),
});

export const pollVoteSchema = z.object({
  optionId: z.string().min(1),
  telefono: z.string().min(6),
});

export const reactionSchema = z.object({
  telefono: z.string().min(6),
  emoji: z.enum(["❤️", "👍", "😋"]),
});
