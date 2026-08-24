import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatFechaHora, formatPrecio } from "@/lib/format";
import { buildClienteWhatsappLink } from "@/lib/whatsapp";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

export default async function ConfirmacionPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { menu: true },
  });

  if (!order) {
    notFound();
  }

  const whatsappLink = buildClienteWhatsappLink({
    telefono: order.telefono,
    menuNombre: order.menu.nombre,
    horarioEntrega: order.horarioEntrega,
    tipoEntrega: order.tipoEntrega,
  });

  return (
    <>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-md px-4 py-10">
        <div className="rounded-xl border border-border bg-surface p-6 text-center shadow-sm">
          <p className="text-4xl">✅</p>
          <h1 className="mt-2 font-heading text-xl font-semibold text-success">
            Pedido agendado
          </h1>
          <p className="mt-1 text-sm text-muted">
            Te esperamos, {order.nombreCliente}.
          </p>

          <dl className="mt-5 space-y-2 rounded-lg bg-surface-muted p-4 text-left text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Menu</dt>
              <dd className="font-medium">{order.menu.nombre}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Precio</dt>
              <dd className="font-medium">
                {formatPrecio(order.menu.precio.toString())}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Horario</dt>
              <dd className="font-medium">
                {formatFechaHora(order.horarioEntrega)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Entrega</dt>
              <dd className="font-medium">
                {order.tipoEntrega === "RECOJO" ? "Recojo en tienda" : "Delivery"}
              </dd>
            </div>
          </dl>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 block rounded-lg bg-success px-4 py-2.5 text-center font-semibold text-success-foreground hover:opacity-90"
          >
            Confirmar por WhatsApp
          </a>

          <Link
            href="/"
            className="mt-4 block text-center text-sm text-brand underline"
          >
            Volver al menu
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
