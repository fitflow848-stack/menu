import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const telefono = searchParams.get("telefono")?.trim();

  if (!telefono || telefono.length < 6) {
    return NextResponse.json(null);
  }

  const ultimoPedido = await prisma.order.findFirst({
    where: { telefono },
    orderBy: { createdAt: "desc" },
    select: { nombreCliente: true, email: true, direccion: true },
  });

  return NextResponse.json(ultimoPedido);
}
