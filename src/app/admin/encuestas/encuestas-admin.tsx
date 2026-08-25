"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatFechaHora } from "@/lib/format";

type Poll = {
  id: string;
  titulo: string;
  descripcion: string | null;
  estado: "ABIERTA" | "CERRADA";
  createdAt: string;
  opciones: { id: string; nombre: string; emoji: string | null }[];
  _count: { votos: number };
};

type OpcionForm = { nombre: string; emoji: string };

const OPCION_VACIA: OpcionForm = { nombre: "", emoji: "" };

export default function EncuestasAdmin() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [opciones, setOpciones] = useState<OpcionForm[]>([
    { ...OPCION_VACIA },
    { ...OPCION_VACIA },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/polls");
    setPolls(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const resetForm = () => {
    setTitulo("");
    setDescripcion("");
    setOpciones([{ ...OPCION_VACIA }, { ...OPCION_VACIA }]);
    setError(null);
  };

  const onCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    const res = await fetch("/api/polls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo,
        descripcion: descripcion || undefined,
        opciones: opciones.filter((o) => o.nombre.trim().length > 0),
      }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError("No se pudo crear la encuesta. Revisa que haya al menos 2 opciones.");
      return;
    }

    resetForm();
    setOpen(false);
    cargar();
  };

  return (
    <div className="space-y-6">
      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) resetForm();
        }}
      >
        <DialogTrigger render={<Button size="lg" />}>Nueva encuesta</DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={onCrear} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Nueva encuesta</DialogTitle>
              <DialogDescription>
                Los clientes votaran una sola vez, identificados por telefono.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label htmlFor="poll-titulo">Titulo</Label>
              <Input
                id="poll-titulo"
                required
                placeholder="Que quieres para el viernes?"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="poll-descripcion">Descripcion (opcional)</Label>
              <Input
                id="poll-descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Opciones</Label>
              {opciones.map((opcion, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    placeholder="Emoji"
                    className="w-16 text-center"
                    value={opcion.emoji}
                    onChange={(e) =>
                      setOpciones((prev) =>
                        prev.map((o, idx) =>
                          idx === i ? { ...o, emoji: e.target.value } : o
                        )
                      )
                    }
                  />
                  <Input
                    placeholder={`Opcion ${i + 1}`}
                    value={opcion.nombre}
                    onChange={(e) =>
                      setOpciones((prev) =>
                        prev.map((o, idx) =>
                          idx === i ? { ...o, nombre: e.target.value } : o
                        )
                      )
                    }
                  />
                  {opciones.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setOpciones((prev) => prev.filter((_, idx) => idx !== i))
                      }
                    >
                      ✕
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOpciones((prev) => [...prev, { ...OPCION_VACIA }])}
              >
                + Agregar opcion
              </Button>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}

            <DialogFooter>
              <Button type="submit" disabled={enviando}>
                {enviando ? "Creando..." : "Crear encuesta"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-surface-muted" />
          ))}
        </div>
      ) : polls.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface-muted p-10 text-center text-muted">
          <p className="text-3xl">🗳️</p>
          <p className="mt-2">Aun no has creado ninguna encuesta.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {polls.map((poll) => (
            <li key={poll.id}>
              <Link
                href={`/admin/encuestas/${poll.id}`}
                className="block rounded-xl border border-border bg-surface p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-heading font-medium">{poll.titulo}</p>
                    {poll.descripcion && (
                      <p className="text-sm text-muted">{poll.descripcion}</p>
                    )}
                    <p className="mt-1 text-xs text-muted">
                      {poll.opciones.length} opciones · {poll._count.votos} votos ·{" "}
                      {formatFechaHora(poll.createdAt)}
                    </p>
                  </div>
                  <Badge variant={poll.estado === "ABIERTA" ? "default" : "secondary"}>
                    {poll.estado === "ABIERTA" ? "Abierta" : "Cerrada"}
                  </Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
