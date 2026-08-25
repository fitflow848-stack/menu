"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PollResultsBar } from "@/components/poll-results-bar";
import { toDateInputValue } from "@/lib/format";

type Poll = {
  id: string;
  titulo: string;
  descripcion: string | null;
  estado: "ABIERTA" | "CERRADA";
  opciones: {
    id: string;
    nombre: string;
    emoji: string | null;
    _count: { votos: number };
  }[];
  _count: { votos: number };
};

export default function PollDetailAdmin({ pollId }: { pollId: string }) {
  const router = useRouter();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    const res = await fetch(`/api/polls/${pollId}`);
    if (res.ok) setPoll(await res.json());
    setLoading(false);
  }, [pollId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const onCerrar = async () => {
    if (!confirm("Cerrar esta encuesta? Ya no se podra votar.")) return;
    await fetch(`/api/polls/${pollId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "CERRADA" }),
    });
    cargar();
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-8 w-1/2 animate-pulse rounded bg-surface-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-surface-muted" />
      </div>
    );
  }

  if (!poll) {
    return <p className="text-sm text-muted">Encuesta no encontrada.</p>;
  }

  const opcionesOrdenadas = [...poll.opciones].sort(
    (a, b) => b._count.votos - a._count.votos
  );
  const ganador = opcionesOrdenadas[0];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/encuestas" className="text-sm text-brand hover:underline">
          ← Volver a encuestas
        </Link>
      </div>

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold">{poll.titulo}</h1>
          {poll.descripcion && <p className="mt-1 text-muted">{poll.descripcion}</p>}
        </div>
        <Badge variant={poll.estado === "ABIERTA" ? "default" : "secondary"}>
          {poll.estado === "ABIERTA" ? "Abierta" : "Cerrada"}
        </Badge>
      </div>

      <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
        <p className="mb-4 text-sm text-muted">{poll._count.votos} votos totales</p>
        <div className="space-y-4">
          {opcionesOrdenadas.map((opcion, i) => (
            <PollResultsBar
              key={opcion.id}
              nombre={opcion.nombre}
              emoji={opcion.emoji}
              votos={opcion._count.votos}
              total={poll._count.votos}
              posicion={i}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {poll.estado === "ABIERTA" ? (
          <Button variant="outline" onClick={onCerrar}>
            Cerrar encuesta
          </Button>
        ) : (
          ganador &&
          poll._count.votos > 0 && (
            <Button
              onClick={() =>
                router.push(
                  `/admin/menus?nombre=${encodeURIComponent(ganador.nombre)}&fecha=${toDateInputValue(new Date())}`
                )
              }
            >
              Usar &quot;{ganador.nombre}&quot; para crear menu
            </Button>
          )
        )}
      </div>
    </div>
  );
}
