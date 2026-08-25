"use client";

import { useEffect, useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { formatFecha } from "@/lib/format";

type Cliente = {
  id: string;
  nombre: string;
  apellido: string;
  telefono: string;
  createdAt: string;
  _count: { orders: number; pollVotes: number; reactions: number };
};

export default function ClientesAdmin() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async (busqueda: string) => {
    setLoading(true);
    const params = busqueda ? `?q=${encodeURIComponent(busqueda)}` : "";
    const res = await fetch(`/api/clientes${params}`);
    setClientes(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => cargar(q), 300);
    return () => clearTimeout(timeout);
  }, [q, cargar]);

  return (
    <div className="space-y-4">
      <Input
        placeholder="Buscar por nombre o telefono..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="max-w-sm"
      />

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-surface-muted" />
          ))}
        </div>
      ) : clientes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface-muted p-10 text-center text-muted">
          <p className="text-3xl">👥</p>
          <p className="mt-2">
            {q
              ? "No se encontraron clientes con esa busqueda."
              : "Aun no hay clientes registrados. Se crean automaticamente cuando alguien agenda un pedido."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="p-3">Cliente</th>
                <th className="p-3">Telefono</th>
                <th className="p-3">Pedidos</th>
                <th className="p-3">Votos</th>
                <th className="p-3">Reacciones</th>
                <th className="p-3">Desde</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id} className="border-b border-border last:border-0">
                  <td className="p-3 font-medium">
                    {cliente.nombre} {cliente.apellido}
                  </td>
                  <td className="p-3 text-muted">{cliente.telefono}</td>
                  <td className="p-3 tabular-nums">{cliente._count.orders}</td>
                  <td className="p-3 tabular-nums">{cliente._count.pollVotes}</td>
                  <td className="p-3 tabular-nums">{cliente._count.reactions}</td>
                  <td className="p-3 text-muted">{formatFecha(cliente.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
