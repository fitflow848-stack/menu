import { prisma } from "@/lib/prisma";
import { formatFecha, formatPrecio } from "@/lib/format";

export const dynamic = "force-dynamic";

const DIAS_A_MOSTRAR = 7;

export default async function ReportesPage() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const desde = new Date(hoy);
  desde.setDate(desde.getDate() - (DIAS_A_MOSTRAR - 1));
  const hasta = new Date(hoy);
  hasta.setDate(hasta.getDate() + 1);

  const orders = await prisma.order.findMany({
    where: { horarioEntrega: { gte: desde, lt: hasta } },
    include: { menu: true },
  });

  const porDia = new Map<
    string,
    { total: number; confirmados: number; cancelados: number; ingreso: number }
  >();
  for (let i = 0; i < DIAS_A_MOSTRAR; i++) {
    const d = new Date(desde);
    d.setDate(d.getDate() + i);
    porDia.set(d.toISOString().slice(0, 10), {
      total: 0,
      confirmados: 0,
      cancelados: 0,
      ingreso: 0,
    });
  }

  const porMenu = new Map<string, number>();
  let ingresoTotal = 0;
  let pedidosActivos = 0;

  for (const order of orders) {
    const key = order.horarioEntrega.toISOString().slice(0, 10);
    const dia = porDia.get(key);
    if (dia) {
      dia.total += 1;
      if (order.estado === "CANCELADO") {
        dia.cancelados += 1;
      } else {
        dia.confirmados += 1;
        dia.ingreso += Number(order.menu.precio);
        ingresoTotal += Number(order.menu.precio);
        pedidosActivos += 1;
      }
    }
    porMenu.set(order.menu.nombre, (porMenu.get(order.menu.nombre) ?? 0) + 1);
  }

  const topMenus = [...porMenu.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <h1 className="font-heading text-2xl font-semibold">
        Reportes (ultimos {DIAS_A_MOSTRAR} dias)
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-sm text-muted">Pedidos activos</p>
          <p className="font-heading text-2xl font-semibold">{pedidosActivos}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-sm text-muted">Ingreso estimado</p>
          <p className="font-heading text-2xl font-semibold text-brand">
            {formatPrecio(ingresoTotal)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-sm text-muted">Pedidos totales (con cancelados)</p>
          <p className="font-heading text-2xl font-semibold">{orders.length}</p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 font-heading font-medium">Pedidos por dia</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="p-3">Dia</th>
                <th className="p-3">Confirmados</th>
                <th className="p-3">Cancelados</th>
                <th className="p-3">Ingreso estimado</th>
              </tr>
            </thead>
            <tbody>
              {[...porDia.entries()].map(([fecha, datos]) => (
                <tr key={fecha} className="border-b border-border last:border-0">
                  <td className="p-3 capitalize">{formatFecha(fecha)}</td>
                  <td className="p-3">{datos.confirmados}</td>
                  <td className="p-3">{datos.cancelados}</td>
                  <td className="p-3">{formatPrecio(datos.ingreso)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-heading font-medium">Menus mas pedidos</h2>
        {topMenus.length === 0 ? (
          <p className="text-sm text-muted">Aun no hay pedidos en este rango.</p>
        ) : (
          <ul className="space-y-2">
            {topMenus.map(([nombre, cantidad]) => (
              <li
                key={nombre}
                className="flex justify-between rounded-lg border border-border bg-surface p-3 text-sm shadow-sm"
              >
                <span>{nombre}</span>
                <span className="font-medium">{cantidad} pedidos</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
