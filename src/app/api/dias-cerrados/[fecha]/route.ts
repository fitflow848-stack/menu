import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ fecha: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { fecha } = await params;

  await prisma.diaCerrado
    .delete({ where: { fecha: new Date(fecha) } })
    .catch(() => null);

  return NextResponse.json({ ok: true });
}
