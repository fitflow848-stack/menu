import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const poll = await prisma.poll.findUnique({
    where: { id },
    include: {
      opciones: { include: { _count: { select: { votos: true } } } },
      _count: { select: { votos: true } },
    },
  });

  if (!poll) {
    return NextResponse.json({ error: "Encuesta no encontrada" }, { status: 404 });
  }

  return NextResponse.json(poll);
}

const patchSchema = z.object({
  estado: z.enum(["ABIERTA", "CERRADA"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const poll = await prisma.poll.update({
    where: { id },
    data: { estado: parsed.data.estado },
  });

  return NextResponse.json(poll);
}
