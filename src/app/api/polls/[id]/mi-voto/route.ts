import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const telefono = searchParams.get("telefono")?.trim();

  if (!telefono || telefono.length < 6) {
    return NextResponse.json(null);
  }

  const voto = await prisma.pollVote.findUnique({
    where: { pollId_telefono: { pollId: id, telefono } },
  });

  return NextResponse.json(voto);
}
