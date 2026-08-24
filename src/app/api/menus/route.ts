import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { menuSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fecha = searchParams.get("fecha");
  const desde = searchParams.get("desde");
  const hasta = searchParams.get("hasta");

  const where: Record<string, unknown> = {};

  if (fecha) {
    const start = new Date(fecha);
    const end = new Date(fecha);
    end.setDate(end.getDate() + 1);
    where.fecha = { gte: start, lt: end };
  } else if (desde && hasta) {
    where.fecha = { gte: new Date(desde), lt: new Date(hasta) };
  }

  const menus = await prisma.menu.findMany({
    where,
    orderBy: [{ fecha: "asc" }, { createdAt: "asc" }],
    include: {
      _count: {
        select: { orders: { where: { estado: { not: "CANCELADO" } } } },
      },
    },
  });

  return NextResponse.json(menus);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = menuSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const menu = await prisma.menu.create({
    data: {
      fecha: new Date(parsed.data.fecha),
      nombre: parsed.data.nombre,
      descripcion: parsed.data.descripcion,
      precio: parsed.data.precio,
      disponible: parsed.data.disponible ?? true,
      imagenUrl: parsed.data.imagenUrl || undefined,
      cupoMaximo: parsed.data.cupoMaximo || undefined,
    },
  });

  return NextResponse.json(menu, { status: 201 });
}
