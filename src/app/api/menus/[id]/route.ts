import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { menuSchema } from "@/lib/validation";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = menuSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const menu = await prisma.menu.update({
    where: { id },
    data: {
      ...parsed.data,
      fecha: parsed.data.fecha ? new Date(parsed.data.fecha) : undefined,
      cupoMaximo:
        parsed.data.cupoMaximo === "" ? null : parsed.data.cupoMaximo,
    },
  });

  return NextResponse.json(menu);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;

  const pedidosAsociados = await prisma.order.count({ where: { menuId: id } });
  if (pedidosAsociados > 0) {
    return NextResponse.json(
      { error: "No se puede eliminar: el menu tiene pedidos asociados. Ocultalo en su lugar." },
      { status: 400 }
    );
  }

  await prisma.menu.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
