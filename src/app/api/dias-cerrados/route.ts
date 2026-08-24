import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const desde = searchParams.get("desde");
  const hasta = searchParams.get("hasta");

  const where: Record<string, unknown> = {};
  if (desde && hasta) {
    where.fecha = { gte: new Date(desde), lt: new Date(hasta) };
  }

  const dias = await prisma.diaCerrado.findMany({ where, orderBy: { fecha: "asc" } });
  return NextResponse.json(dias);
}

const schema = z.object({
  fecha: z.string().min(1),
  motivo: z.string().optional(),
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

  const fecha = new Date(parsed.data.fecha);
  const dia = await prisma.diaCerrado.upsert({
    where: { fecha },
    update: { motivo: parsed.data.motivo },
    create: { fecha, motivo: parsed.data.motivo },
  });

  return NextResponse.json(dia, { status: 201 });
}
