import { prisma } from "@/lib/prisma";
import { formatFecha } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MenuCard } from "@/components/menu-card";

export const dynamic = "force-dynamic";

export default async function SemanaPage() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fin = new Date(hoy);
  fin.setDate(fin.getDate() + 7);

  const [menus, diasCerrados] = await Promise.all([
    prisma.menu.findMany({
      where: { fecha: { gte: hoy, lt: fin }, disponible: true },
      orderBy: [{ fecha: "asc" }, { createdAt: "asc" }],
      include: {
        _count: {
          select: { orders: { where: { estado: { not: "CANCELADO" } } } },
        },
      },
    }),
    prisma.diaCerrado.findMany({ where: { fecha: { gte: hoy, lt: fin } } }),
  ]);

  const menusPorDia = new Map<string, typeof menus>();
  for (const menu of menus) {
    const key = menu.fecha.toISOString().slice(0, 10);
    const lista = menusPorDia.get(key) ?? [];
    lista.push(menu);
    menusPorDia.set(key, lista);
  }

  const cerradoPorDia = new Map(
    diasCerrados.map((d) => [d.fecha.toISOString().slice(0, 10), d.motivo])
  );

  const diasAMostrar = [
    ...new Set([...menusPorDia.keys(), ...cerradoPorDia.keys()]),
  ].sort();

  return (
    <>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-10">
        <header className="mb-8 text-center">
          <h1 className="font-heading text-3xl font-semibold">
            Menu de la semana
          </h1>
        </header>

        {diasAMostrar.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-muted p-10 text-center text-muted">
            <p className="text-3xl">🗓️</p>
            <p className="mt-2">
              Aun no hay menus publicados para esta semana.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {diasAMostrar.map((fecha) => {
              const motivoCierre = cerradoPorDia.get(fecha);
              const esCerrado = cerradoPorDia.has(fecha);
              const menusDelDia = menusPorDia.get(fecha) ?? [];
              return (
                <section key={fecha}>
                  <h2 className="mb-3 font-heading text-lg font-medium capitalize">
                    {formatFecha(fecha)}
                  </h2>
                  {esCerrado ? (
                    <div className="rounded-lg border border-dashed border-border bg-surface-muted p-4 text-sm text-muted">
                      🔒 Cerrado{motivoCierre ? ` - ${motivoCierre}` : ""}
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {menusDelDia.map((menu) => (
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
                </section>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
