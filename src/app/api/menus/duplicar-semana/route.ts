import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  semanaOrigenInicio: z.string().min(1),
  semanaDestinoInicio: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const origen = new Date(parsed.data.semanaOrigenInicio);
  const destino = new Date(parsed.data.semanaDestinoInicio);
  const origenFin = new Date(origen);
  origenFin.setDate(origenFin.getDate() + 7);

  const menusOrigen = await prisma.menu.findMany({
    where: { fecha: { gte: origen, lt: origenFin } },
  });

  const offsetMs = destino.getTime() - origen.getTime();

  const creados = await prisma.$transaction(
    menusOrigen.map((menu) =>
      prisma.menu.create({
        data: {
          fecha: new Date(menu.fecha.getTime() + offsetMs),
          nombre: menu.nombre,
          descripcion: menu.descripcion,
          precio: menu.precio,
          disponible: menu.disponible,
        },
      })
    )
  );

  return NextResponse.json(creados, { status: 201 });
}
