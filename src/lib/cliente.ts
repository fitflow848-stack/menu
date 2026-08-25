import { prisma } from "@/lib/prisma";

export async function upsertCliente(
  nombre: string,
  apellido: string,
  telefono: string
) {
  return prisma.cliente.upsert({
    where: { telefono },
    update: { nombre, apellido },
    create: { nombre, apellido, telefono },
  });
}

export async function buscarClientePorTelefono(telefono: string) {
  return prisma.cliente.findUnique({ where: { telefono } });
}
