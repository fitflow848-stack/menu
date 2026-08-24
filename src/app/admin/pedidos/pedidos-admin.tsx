"use client";

import { useEffect, useState, useCallback } from "react";
import { formatFechaHora, formatPrecio, toDateInputValue } from "@/lib/format";

type Order = {
  id: string;
  nombreCliente: string;
  telefono: string;
  email: string | null;
  horarioEntrega: string;
  tipoEntrega: "RECOJO" | "DELIVERY";
  direccion: string | null;
  notas: string | null;
  estado: "PENDIENTE" | "CONFIRMADO" | "CANCELADO" | "COMPLETADO";
  menu: { nombre: string; precio: string };
};

const ESTADOS: Order["estado"][] = [
  "PENDIENTE",
  "CONFIRMADO",
  "CANCELADO",
  "COMPLETADO",
];

export default function PedidosAdmin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [estadoFiltro, setEstadoFiltro] = useState<string>("");
  const [fechaFiltro, setFechaFiltro] = useState<string>(() =>
    toDateInputValue(new Date())
  );
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (estadoFiltro) params.set("estado", estadoFiltro);
    if (fechaFiltro) params.set("fecha", fechaFiltro);
    const res = await fetch(`/api/orders?${params}`);
    const data = await res.json();
    setOrders(data);
    setLoading(false);
  }, [estadoFiltro, fechaFiltro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const onCambiarEstado = async (order: Order, estado: Order["estado"]) => {
    await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    cargar();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div className="flex items-center gap-2">
          <label className="font-medium">Dia:</label>
          <input
            type="date"
            value={fechaFiltro}
            onChange={(e) => setFechaFiltro(e.target.value)}
            className="rounded-lg border border-border bg-surface px-2 py-1"
          />
          <button
            onClick={() => setFechaFiltro("")}
            className="text-xs text-muted underline"
          >
            Ver todos los dias
          </button>
        </div>
        <div className="flex items-center gap-2">
          <label className="font-medium">Estado:</label>
          <select
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            className="rounded-lg border border-border bg-surface px-2 py-1"
          >
            <option value="">Todos</option>
            {ESTADOS.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </div>
        <a
          href={`/api/orders/export?${new URLSearchParams({
            ...(fechaFiltro ? { fecha: fechaFiltro } : {}),
            ...(estadoFiltro ? { estado: estadoFiltro } : {}),
          })}`}
          className="ml-auto rounded-lg border border-brand px-3 py-1.5 font-medium text-brand hover:bg-brand hover:text-brand-foreground"
        >
          Exportar CSV
        </a>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Cargando...</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-muted">No hay pedidos.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="rounded-xl border border-border bg-surface p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{order.nombreCliente}</p>
                  <p className="text-sm text-muted">
                    {order.telefono}
                    {order.email ? ` - ${order.email}` : ""}
                  </p>
                </div>
                <select
                  value={order.estado}
                  onChange={(e) =>
                    onCambiarEstado(order, e.target.value as Order["estado"])
                  }
                  className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
                >
                  {ESTADOS.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 text-sm text-muted">
                <p>
                  {order.menu.nombre} - {formatPrecio(order.menu.precio)}
                </p>
                <p>{formatFechaHora(order.horarioEntrega)}</p>
                <p>
                  {order.tipoEntrega === "RECOJO" ? "Recojo en tienda" : "Delivery"}
                  {order.direccion ? ` - ${order.direccion}` : ""}
                </p>
                {order.notas && (
                  <p className="italic text-muted">Notas: {order.notas}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
