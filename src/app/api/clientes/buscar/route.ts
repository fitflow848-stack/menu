import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buscarClientePorTelefono } from "@/lib/cliente";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const telefono = searchParams.get("telefono")?.trim();

  if (!telefono || telefono.length < 6) {
    return NextResponse.json(null);
  }

  const cliente = await buscarClientePorTelefono(telefono);
  if (!cliente) {
    return NextResponse.json(null);
  }

  const ultimoPedido = await prisma.order.findFirst({
    where: { telefono },
    orderBy: { createdAt: "desc" },
    select: { email: true, direccion: true },
  });

  return NextResponse.json({
    nombre: cliente.nombre,
    apellido: cliente.apellido,
    email: ultimoPedido?.email ?? null,
    direccion: ultimoPedido?.direccion ?? null,
  });
}
