import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrecio } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import AgendarForm from "./agendar-form";

export const dynamic = "force-dynamic";

export default async function AgendarPage({
  params,
}: {
  params: Promise<{ menuId: string }>;
}) {
  const { menuId } = await params;
  const menu = await prisma.menu.findUnique({
    where: { id: menuId },
    include: {
      _count: {
        select: { orders: { where: { estado: { not: "CANCELADO" } } } },
      },
    },
  });

  if (!menu || !menu.disponible) {
    notFound();
  }

  const diaCerrado = await prisma.diaCerrado.findUnique({
    where: { fecha: menu.fecha },
  });

  const agotado = menu.cupoMaximo != null && menu._count.orders >= menu.cupoMaximo;

  return (
    <>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-md px-4 py-10">
        <div className="mb-6 overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          {menu.imagenUrl && (
            <div className="relative h-40 w-full">
              <Image
                src={menu.imagenUrl}
                alt={menu.nombre}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 480px"
              />
            </div>
          )}
          <div className="p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Vas a agendar
            </p>
            <h1 className="mt-1 font-heading text-xl font-medium">{menu.nombre}</h1>
            {menu.descripcion && (
              <p className="mt-1 text-sm text-muted">{menu.descripcion}</p>
            )}
            <p className="mt-2 font-heading text-lg font-semibold text-brand">
              {formatPrecio(menu.precio.toString())}
            </p>
          </div>
        </div>

        {diaCerrado ? (
          <div className="rounded-xl border border-border bg-surface-muted p-5 text-center text-muted shadow-sm">
            🔒 No atendemos ese dia
            {diaCerrado.motivo ? ` (${diaCerrado.motivo})` : ""}.
          </div>
        ) : agotado ? (
          <div className="rounded-xl border border-border bg-surface-muted p-5 text-center text-muted shadow-sm">
            Este menu ya no tiene cupos disponibles por hoy.
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <AgendarForm menuId={menu.id} />
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
