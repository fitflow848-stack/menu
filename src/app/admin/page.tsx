import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatFechaHora, formatPrecio } from "@/lib/format";

export const dynamic = "force-dynamic";

const ESTADO_STYLES: Record<string, string> = {
  PENDIENTE: "bg-surface-muted text-muted",
  CONFIRMADO: "bg-success-surface text-success",
  CANCELADO: "bg-danger-surface text-danger",
  COMPLETADO: "bg-surface-muted text-foreground",
};

export default async function AdminDashboardPage() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const maniana = new Date(hoy);
  maniana.setDate(maniana.getDate() + 1);

  const [menusHoy, pedidosRecientes] = await Promise.all([
    prisma.menu.findMany({ where: { fecha: { gte: hoy, lt: maniana } } }),
    prisma.order.findMany({
      include: { menu: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Dashboard</h1>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading font-medium">Menu de hoy</h2>
          <Link href="/admin/menus" className="text-sm text-brand hover:underline">
            Gestionar menus
          </Link>
        </div>
        {menusHoy.length === 0 ? (
          <p className="text-sm text-muted">No hay menu publicado para hoy.</p>
        ) : (
          <ul className="space-y-2">
            {menusHoy.map((menu) => (
              <li
                key={menu.id}
                className="flex justify-between rounded-lg border border-border bg-surface p-3 text-sm shadow-sm"
              >
                <span>{menu.nombre}</span>
                <span className="font-medium">
                  {formatPrecio(menu.precio.toString())}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading font-medium">Pedidos recientes</h2>
          <Link href="/admin/pedidos" className="text-sm text-brand hover:underline">
            Ver todos
          </Link>
        </div>
        {pedidosRecientes.length === 0 ? (
          <p className="text-sm text-muted">Aun no hay pedidos.</p>
        ) : (
          <ul className="space-y-2">
            {pedidosRecientes.map((order) => (
              <li
                key={order.id}
                className="rounded-lg border border-border bg-surface p-3 text-sm shadow-sm"
              >
                <div className="flex justify-between">
                  <span className="font-medium">{order.nombreCliente}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium uppercase ${ESTADO_STYLES[order.estado]}`}
                  >
                    {order.estado}
                  </span>
                </div>
                <p className="mt-1 text-muted">
                  {order.menu.nombre} - {formatFechaHora(order.horarioEntrega)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
