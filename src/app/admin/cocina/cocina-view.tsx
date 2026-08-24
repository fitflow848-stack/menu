"use client";

import { useEffect, useState, useCallback } from "react";
import { toDateInputValue } from "@/lib/format";

type Order = {
  id: string;
  nombreCliente: string;
  telefono: string;
  horarioEntrega: string;
  tipoEntrega: "RECOJO" | "DELIVERY";
  direccion: string | null;
  notas: string | null;
  estado: "PENDIENTE" | "CONFIRMADO" | "CANCELADO" | "COMPLETADO";
  menu: { nombre: string };
};

const ESTADO_STYLES: Record<Order["estado"], string> = {
  PENDIENTE: "border-border bg-surface",
  CONFIRMADO: "border-success bg-success-surface",
  CANCELADO: "border-border bg-surface-muted opacity-60",
  COMPLETADO: "border-border bg-surface-muted opacity-60",
};

const SIGUIENTE_ESTADO: Partial<Record<Order["estado"], Order["estado"]>> = {
  PENDIENTE: "CONFIRMADO",
  CONFIRMADO: "COMPLETADO",
};

export default function CocinaView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    const hoy = toDateInputValue(new Date());
    const res = await fetch(`/api/orders?fecha=${hoy}`);
    const data = await res.json();
    setOrders(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    cargar();
    const interval = setInterval(cargar, 20000);
    return () => clearInterval(interval);
  }, [cargar]);

  const onCambiarEstado = async (order: Order, estado: Order["estado"]) => {
    await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    cargar();
  };

  if (loading) return <p className="text-sm text-muted">Cargando...</p>;

  if (orders.length === 0) {
    return <p className="text-sm text-muted">No hay pedidos para hoy.</p>;
  }

  return (
    <div className="space-y-3">
      <button
        onClick={cargar}
        className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface-muted"
      >
        Actualizar ahora
      </button>
      <ul className="grid gap-3 sm:grid-cols-2">
        {orders.map((order) => {
          const siguiente = SIGUIENTE_ESTADO[order.estado];
          return (
            <li
              key={order.id}
              className={`rounded-xl border-2 p-4 shadow-sm ${ESTADO_STYLES[order.estado]}`}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-heading text-2xl font-bold">
                  {new Date(order.horarioEntrega).toLocaleTimeString("es-PE", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium uppercase">
                  {order.estado}
                </span>
              </div>
              <p className="mt-1 text-lg font-semibold">{order.nombreCliente}</p>
              <p className="text-muted">{order.menu.nombre}</p>
              <p className="text-sm text-muted">
                {order.tipoEntrega === "RECOJO" ? "Recojo" : "Delivery"}
                {order.direccion ? ` - ${order.direccion}` : ""}
              </p>
              {order.notas && (
                <p className="mt-1 text-sm italic text-muted">
                  Notas: {order.notas}
                </p>
              )}
              <div className="mt-3 flex gap-2">
                {siguiente && (
                  <button
                    onClick={() => onCambiarEstado(order, siguiente)}
                    className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-brand-foreground hover:bg-brand-hover"
                  >
                    Marcar {siguiente === "CONFIRMADO" ? "confirmado" : "completado"}
                  </button>
                )}
                {order.estado !== "CANCELADO" && order.estado !== "COMPLETADO" && (
                  <button
                    onClick={() => onCambiarEstado(order, "CANCELADO")}
                    className="rounded-lg border border-danger px-3 py-1.5 text-sm text-danger hover:bg-danger-surface"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
