import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { reactionSchema } from "@/lib/validation";
import { buscarClientePorTelefono } from "@/lib/cliente";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const reacciones = await prisma.menuReaction.groupBy({
    by: ["emoji"],
    where: { menuId: id },
    _count: { emoji: true },
  });

  const conteos = Object.fromEntries(
    reacciones.map((r) => [r.emoji, r._count.emoji])
  );

  return NextResponse.json(conteos);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const parsed = reactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const menu = await prisma.menu.findUnique({ where: { id } });
  if (!menu) {
    return NextResponse.json({ error: "Menu no encontrado" }, { status: 404 });
  }

  const cliente = await buscarClientePorTelefono(parsed.data.telefono);

  try {
    await prisma.menuReaction.create({
      data: {
        menuId: id,
        telefono: parsed.data.telefono,
        emoji: parsed.data.emoji,
        clienteId: cliente?.id,
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Ya reaccionaste con este emoji" },
        { status: 409 }
      );
    }
    throw err;
  }
}
