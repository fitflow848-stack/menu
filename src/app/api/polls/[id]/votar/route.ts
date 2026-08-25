import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { pollVoteSchema } from "@/lib/validation";
import { buscarClientePorTelefono } from "@/lib/cliente";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const parsed = pollVoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const poll = await prisma.poll.findUnique({ where: { id } });
  if (!poll || poll.estado !== "ABIERTA") {
    return NextResponse.json(
      { error: "Esta encuesta no esta disponible para votar" },
      { status: 400 }
    );
  }

  const option = await prisma.pollOption.findUnique({
    where: { id: parsed.data.optionId },
  });
  if (!option || option.pollId !== id) {
    return NextResponse.json({ error: "Opcion invalida" }, { status: 400 });
  }

  const cliente = await buscarClientePorTelefono(parsed.data.telefono);

  try {
    const vote = await prisma.pollVote.create({
      data: {
        pollId: id,
        optionId: parsed.data.optionId,
        telefono: parsed.data.telefono,
        clienteId: cliente?.id,
      },
    });
    return NextResponse.json(vote, { status: 201 });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Ya votaste en esta encuesta" },
        { status: 409 }
      );
    }
    throw err;
  }
}
