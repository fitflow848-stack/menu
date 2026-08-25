"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PollResultsBar } from "@/components/poll-results-bar";
import { getTelefonoRecordado, guardarTelefono } from "@/lib/client-identity";

type Opcion = {
  id: string;
  nombre: string;
  emoji: string | null;
  _count: { votos: number };
};

type PollDetalle = {
  id: string;
  opciones: Opcion[];
  _count: { votos: number };
};

export default function PollVote({
  pollId,
  abierta,
}: {
  pollId: string;
  abierta: boolean;
}) {
  const [fase, setFase] = useState<"cargando" | "votar" | "resultados">(
    "cargando"
  );
  const [poll, setPoll] = useState<PollDetalle | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [recienVotado, setRecienVotado] = useState(false);

  const cargarResultados = useCallback(async () => {
    const res = await fetch(`/api/polls/${pollId}`);
    if (res.ok) setPoll(await res.json());
  }, [pollId]);

  useEffect(() => {
    async function init() {
      const tel = getTelefonoRecordado();
      setTelefono(tel);

      if (tel) {
        const res = await fetch(
          `/api/polls/${pollId}/mi-voto?telefono=${encodeURIComponent(tel)}`
        );
        const voto = await res.json();
        if (voto) {
          await cargarResultados();
          setFase("resultados");
          return;
        }
      }

      await cargarResultados();
      setFase(abierta ? "votar" : "resultados");
    }
    init();
  }, [pollId, abierta, cargarResultados]);

  const onVotar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) {
      setError("Elige una opcion");
      return;
    }
    setError(null);
    setEnviando(true);

    const res = await fetch(`/api/polls/${pollId}/votar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId: selected, telefono }),
    });

    setEnviando(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "No se pudo registrar tu voto");
      return;
    }

    guardarTelefono(telefono);
    setRecienVotado(true);
    await cargarResultados();
    setFase("resultados");
  };

  if (fase === "cargando" || !poll) {
    return (
      <div className="space-y-3">
        <div className="h-16 animate-pulse rounded-xl bg-surface-muted" />
        <div className="h-16 animate-pulse rounded-xl bg-surface-muted" />
      </div>
    );
  }

  if (fase === "resultados") {
    const ordenadas = [...poll.opciones].sort(
      (a, b) => b._count.votos - a._count.votos
    );
    return (
      <div className="space-y-4">
        {recienVotado && (
          <p className="rounded-lg bg-success-surface p-3 text-center text-sm font-medium text-success">
            ✅ Tu voto quedo registrado
          </p>
        )}
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <p className="mb-4 text-sm text-muted">
            {poll._count.votos} votos totales
          </p>
          <div className="space-y-4">
            {ordenadas.map((o, i) => (
              <PollResultsBar
                key={o.id}
                nombre={o.nombre}
                emoji={o.emoji}
                votos={o._count.votos}
                total={poll._count.votos}
                posicion={i}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onVotar} className="space-y-4">
      <div className="space-y-2">
        {poll.opciones.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setSelected(o.id)}
            className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
              selected === o.id
                ? "border-brand bg-surface-muted"
                : "border-border bg-surface hover:bg-surface-muted"
            }`}
          >
            {o.emoji && <span className="text-2xl">{o.emoji}</span>}
            <span className="font-medium">{o.nombre}</span>
          </button>
        ))}
      </div>

      <div>
        <Label htmlFor="voto-telefono">Tu telefono (para votar una vez)</Label>
        <Input
          id="voto-telefono"
          required
          placeholder="51999999999"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          className="mt-1.5"
        />
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <Button type="submit" size="lg" className="w-full" disabled={enviando}>
        {enviando ? "Enviando..." : "Votar"}
      </Button>
    </form>
  );
}
