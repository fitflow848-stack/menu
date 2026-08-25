import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { pollSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const estado = searchParams.get("estado");

  const polls = await prisma.poll.findMany({
    where: estado ? { estado: estado as "ABIERTA" | "CERRADA" } : undefined,
    include: {
      opciones: { include: { _count: { select: { votos: true } } } },
      _count: { select: { votos: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(polls);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = pollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const poll = await prisma.poll.create({
    data: {
      titulo: parsed.data.titulo,
      descripcion: parsed.data.descripcion,
      fechaCierre: parsed.data.fechaCierre
        ? new Date(parsed.data.fechaCierre)
        : undefined,
      opciones: {
        create: parsed.data.opciones.map((o) => ({
          nombre: o.nombre,
          emoji: o.emoji || undefined,
        })),
      },
    },
    include: { opciones: true },
  });

  return NextResponse.json(poll, { status: 201 });
}
