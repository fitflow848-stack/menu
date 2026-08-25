import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { orderSchema } from "@/lib/validation";
import { sendOrderConfirmationEmails } from "@/lib/email";
import { buildClienteWhatsappLink, buildAdminWhatsappLink } from "@/lib/whatsapp";
import { upsertCliente } from "@/lib/cliente";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const estado = searchParams.get("estado");
  const fecha = searchParams.get("fecha");

  const where: Record<string, unknown> = {};
  if (estado) where.estado = estado;
  if (fecha) {
    const start = new Date(fecha);
    const end = new Date(fecha);
    end.setDate(end.getDate() + 1);
    where.horarioEntrega = { gte: start, lt: end };
  }

  const orders = await prisma.order.findMany({
    where,
    include: { menu: true },
    orderBy: { horarioEntrega: "asc" },
  });

  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const menu = await prisma.menu.findUnique({ where: { id: parsed.data.menuId } });
  if (!menu || !menu.disponible) {
    return NextResponse.json({ error: "Menu no disponible" }, { status: 400 });
  }

  const diaCerrado = await prisma.diaCerrado.findUnique({
    where: { fecha: menu.fecha },
  });
  if (diaCerrado) {
    return NextResponse.json(
      { error: "No atendemos ese dia" },
      { status: 400 }
    );
  }

  if (menu.cupoMaximo != null) {
    const pedidosActivos = await prisma.order.count({
      where: { menuId: menu.id, estado: { not: "CANCELADO" } },
    });
    if (pedidosActivos >= menu.cupoMaximo) {
      return NextResponse.json(
        { error: "Este menu ya no tiene cupos disponibles" },
        { status: 400 }
      );
    }
  }

  const horarioEntrega = new Date(parsed.data.horarioEntrega);

  const cliente = await upsertCliente(
    parsed.data.nombre,
    parsed.data.apellido,
    parsed.data.telefono
  );

  const order = await prisma.order.create({
    data: {
      menuId: parsed.data.menuId,
      clienteId: cliente.id,
      nombreCliente: `${parsed.data.nombre} ${parsed.data.apellido}`.trim(),
      telefono: parsed.data.telefono,
      email: parsed.data.email || undefined,
      horarioEntrega,
      tipoEntrega: parsed.data.tipoEntrega,
      direccion: parsed.data.direccion,
      notas: parsed.data.notas,
    },
    include: { menu: true },
  });

  const clienteWhatsappLink = buildClienteWhatsappLink({
    telefono: order.telefono,
    menuNombre: order.menu.nombre,
    horarioEntrega: order.horarioEntrega,
    tipoEntrega: order.tipoEntrega,
  });

  const adminWhatsappLink = buildAdminWhatsappLink({
    clienteNombre: order.nombreCliente,
    menuNombre: order.menu.nombre,
    horarioEntrega: order.horarioEntrega,
    tipoEntrega: order.tipoEntrega,
  });

  try {
    await sendOrderConfirmationEmails({
      clienteEmail: order.email,
      clienteNombre: order.nombreCliente,
      menuNombre: order.menu.nombre,
      horarioEntrega: order.horarioEntrega,
      tipoEntrega: order.tipoEntrega,
    });
  } catch (err) {
    console.error("Error enviando emails de confirmacion", err);
  }

  return NextResponse.json(
    { order, clienteWhatsappLink, adminWhatsappLink },
    { status: 201 }
  );
}
