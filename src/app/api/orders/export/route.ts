import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { formatFechaHora } from "@/lib/format";

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const fecha = searchParams.get("fecha");
  const estado = searchParams.get("estado");

  const where: Record<string, unknown> = {};
  if (estado) where.estado = estado;
  if (fecha) {
    const start = new Date(fecha);
    const end = new Date(fecha);
    end.setDate(end.getDate() + 1);
    where.horarioEntrega = { gte: start, lt: end };
  }

  const orders = await prisma.order.findMany({
    where,
    include: { menu: true },
    orderBy: { horarioEntrega: "asc" },
  });

  const columnas = [
    "Hora",
    "Cliente",
    "Telefono",
    "Menu",
    "Precio",
    "Entrega",
    "Direccion",
    "Estado",
    "Notas",
  ];

  const filas = orders.map((order) =>
    [
      formatFechaHora(order.horarioEntrega),
      order.nombreCliente,
      order.telefono,
      order.menu.nombre,
      order.menu.precio.toString(),
      order.tipoEntrega === "RECOJO" ? "Recojo" : "Delivery",
      order.direccion ?? "",
      order.estado,
      order.notas ?? "",
    ]
      .map((v) => csvEscape(String(v)))
      .join(",")
  );

  const csv = [columnas.join(","), ...filas].join("\n");
  const nombreArchivo = `pedidos-${fecha ?? "todos"}.csv`;

  return new NextResponse(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombreArchivo}"`,
    },
  });
}
