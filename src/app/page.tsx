import { prisma } from "@/lib/prisma";
import { formatFecha } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MenuCard } from "@/components/menu-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const maniana = new Date(hoy);
  maniana.setDate(maniana.getDate() + 1);

  const [menus, diaCerrado] = await Promise.all([
    prisma.menu.findMany({
      where: { fecha: { gte: hoy, lt: maniana }, disponible: true },
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { orders: { where: { estado: { not: "CANCELADO" } } } },
        },
      },
    }),
    prisma.diaCerrado.findUnique({ where: { fecha: hoy } }),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-10">
        <header className="mb-8 text-center">
          <h1 className="font-heading text-3xl font-semibold">Menu del dia</h1>
          <p className="mt-1 capitalize text-muted">{formatFecha(hoy)}</p>
        </header>

        {diaCerrado ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-muted p-10 text-center text-muted">
            <p className="text-3xl">🔒</p>
            <p className="mt-2 font-medium">Hoy no atendemos</p>
            {diaCerrado.motivo && <p className="mt-1">{diaCerrado.motivo}</p>}
          </div>
        ) : menus.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-muted p-10 text-center text-muted">
            <p className="text-3xl">🍲</p>
            <p className="mt-2">
              Aun no hay menu publicado para hoy. Vuelve mas tarde.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {menus.map((menu) => (
              <MenuCard
                key={menu.id}
                id={menu.id}
                nombre={menu.nombre}
                descripcion={menu.descripcion}
                precio={menu.precio.toString()}
                imagenUrl={menu.imagenUrl}
                agotado={
                  menu.cupoMaximo != null &&
                  menu._count.orders >= menu.cupoMaximo
                }
              />
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
